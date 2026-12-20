import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify, SignJWT } from "jose";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { COOKIE_CONTEXTO, COOKIE_TOKEN, RUTAS } from "../../comun/constantes";
import type {
  ContextoSesion,
  RolSesion,
  SesionServidor,
  UsuarioSesion,
} from "../tipos";
import type { ModuloNavegacion } from "../../modulos/tipos";

/**
 * Módulo: Seguridad / Autenticación
 * Archivo: sesion.ts
 *
 * Persistencia de la sesión en cookies httpOnly.
 *
 * Estrategia:
 * - `recaudacion_session` guarda el JWT del backend comprimido y nunca legible por JS.
 * - `recaudacion_session_contexto` guarda un JWT con el contexto comprimido
 *   y firmado con el JWT como clave HMAC. Así se reduce el tamaño de la cookie
 *   y el contexto sigue atado al token, sin requerir otro secreto.
 *
 * Escribir cookies solo es posible en Server Actions y Route Handlers;
 * por eso las funciones de escritura no se usan desde layouts o páginas.
 */

/** Opciones homogéneas para ambas cookies. */
function opcionesCookie(expira: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires: expira,
  };
}

/** Clave HMAC derivada del JWT del backend. */
function claveDesdeToken(token: string): Uint8Array {
  return new TextEncoder().encode(token);
}

const PREFIJO_TOKEN_COMPRIMIDO = "z1.";

/** Comprime el JWT antes de escribirlo para respetar el límite de tamaño de cookies. */
function comprimirTokenParaCookie(token: string): string {
  const comprimido = deflateRawSync(Buffer.from(token, "utf8")).toString("base64url");
  return `${PREFIJO_TOKEN_COMPRIMIDO}${comprimido}`;
}

/** Recupera JWTs comprimidos nuevos y acepta cookies JWT sin comprimir de sesiones previas. */
function leerTokenDeCookie(valor: string): string | null {
  if (!valor.startsWith(PREFIJO_TOKEN_COMPRIMIDO)) return valor;
  try {
    return inflateRawSync(
      Buffer.from(valor.slice(PREFIJO_TOKEN_COMPRIMIDO.length), "base64url"),
    ).toString("utf8");
  } catch {
    return null;
  }
}

/** Verifica que el payload firmado tenga la forma esperada. */
function esContextoValido(valor: unknown): valor is ContextoSesion {
  if (!valor || typeof valor !== "object") return false;
  const datos = valor as Record<string, unknown>;
  if (datos.v !== 1) return false;

  const usuario = datos.usuario as Record<string, unknown> | undefined;
  if (
    !usuario ||
    typeof usuario.id !== "string" ||
    typeof usuario.username !== "string" ||
    typeof usuario.estado !== "string"
  ) {
    return false;
  }

  const rolesValidos =
    Array.isArray(datos.roles) &&
    datos.roles.every((rol) => {
      if (!rol || typeof rol !== "object") return false;
      const item = rol as Record<string, unknown>;
      return (
        typeof item.id === "string" &&
        typeof item.codigo === "string" &&
        typeof item.descripcion === "string"
      );
    });

  const rolActivoValido =
    datos.rol_activo_id === undefined ||
    datos.rol_activo_id === null ||
    (typeof datos.rol_activo_id === "string" &&
      Array.isArray(datos.roles) &&
      datos.roles.some(
        (rol) =>
          typeof rol === "object" &&
          rol !== null &&
          (rol as Record<string, unknown>).id === datos.rol_activo_id,
      ));

  const permisosValidos =
    Array.isArray(datos.permisos) &&
    datos.permisos.every((permiso) => typeof permiso === "string");

  const modulosValidos =
    Array.isArray(datos.modulos) &&
    datos.modulos.every((modulo) => {
      if (!modulo || typeof modulo !== "object") return false;
      const item = modulo as Record<string, unknown>;
      return (
        typeof item.id === "string" &&
        typeof item.codigo === "string" &&
        typeof item.nombre === "string" &&
        typeof item.ruta === "string"
      );
    });

  return (
    rolesValidos &&
    rolActivoValido &&
    permisosValidos &&
    modulosValidos &&
    (datos.sesion_id === null || typeof datos.sesion_id === "string") &&
    typeof datos.expira_en === "string" &&
    typeof datos.actualizado_en === "string"
  );
}

/** Firma el contexto con el JWT como clave y le fija la misma expiración. */
async function firmarContexto(
  contexto: ContextoSesion,
  token: string,
): Promise<string> {
  const segundosExpulsion = Math.floor(
    new Date(contexto.expira_en).getTime() / 1000,
  );

  const contextoComprimido = deflateRawSync(
    Buffer.from(JSON.stringify(contexto), "utf8"),
  ).toString("base64url");

  return new SignJWT({ contexto_comprimido: contextoComprimido })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime(segundosExpulsion)
    .sign(claveDesdeToken(token));
}

/** Verifica la firma y la expiración del contexto. */
async function verificarContexto(
  firmado: string,
  token: string,
): Promise<ContextoSesion | null> {
  try {
    const { payload } = await jwtVerify(firmado, claveDesdeToken(token));
    let valorContexto: unknown = payload.contexto;

    // Las cookies anteriores guardaban el objeto sin comprimir.
    if (typeof payload.contexto_comprimido === "string") {
      try {
        const json = inflateRawSync(
          Buffer.from(payload.contexto_comprimido, "base64url"),
        ).toString("utf8");
        valorContexto = JSON.parse(json) as unknown;
      } catch {
        return null;
      }
    }

    const contexto = valorContexto;
    if (!esContextoValido(contexto)) return null;
    if (new Date(contexto.expira_en).getTime() <= Date.now()) return null;
    return {
      ...contexto,
      usuario: {
        ...contexto.usuario,
        sucursal: contexto.usuario.sucursal ?? null,
        ventanilla: contexto.usuario.ventanilla ?? null,
      },
      rol_activo_id:
        contexto.rol_activo_id ?? contexto.roles[0]?.id ?? null,
    };
  } catch {
    return null;
  }
}

/**
 * Lee la sesión actual sin redirigir.
 *
 * @returns El token y el contexto, o `null` si no hay sesión válida.
 */
export async function leerSesion(): Promise<SesionServidor | null> {
  const store = await cookies();
  const tokenGuardado = store.get(COOKIE_TOKEN)?.value;
  const token = tokenGuardado ? leerTokenDeCookie(tokenGuardado) : null;
  const firmado = store.get(COOKIE_CONTEXTO)?.value;
  if (!token || !firmado) return null;

  const contexto = await verificarContexto(firmado, token);
  if (!contexto) return null;

  return { token, contexto };
}

/**
 * Exige una sesión válida o redirige al login.
 *
 * Se usa al inicio de layouts, páginas y Server Actions protegidas.
 */
export async function exigirSesion(): Promise<SesionServidor> {
  const sesion = await leerSesion();
  if (!sesion) redirect(`${RUTAS.login}?motivo=sesion`);
  return sesion;
}

/** Devuelve el token de la sesión o `null`. */
export async function leerTokenSesion(): Promise<string | null> {
  return (await leerSesion())?.token ?? null;
}

/**
 * Escribe ambas cookies con el contexto recién calculado.
 *
 * @param token JWT emitido por el backend.
 * @param contexto Contexto de autorización ya resuelto.
 */
export async function guardarSesion(
  token: string,
  contexto: ContextoSesion,
): Promise<void> {
  const expira = new Date(contexto.expira_en);
  if (expira.getTime() <= Date.now()) {
    throw new Error("No se puede guardar una sesión ya expirada.");
  }

  // La cookie vive exactamente lo que el JWT emitido por el backend.
  const opciones = opcionesCookie(expira);
  const firmado = await firmarContexto(contexto, token);

  const store = await cookies();
  store.set(COOKIE_TOKEN, comprimirTokenParaCookie(token), opciones);
  store.set(COOKIE_CONTEXTO, firmado, opciones);
}

/** Firma y guarda solo el contexto, conservando el token actual. */
export async function actualizarContexto(
  contexto: ContextoSesion,
): Promise<void> {
  const store = await cookies();
  const tokenGuardado = store.get(COOKIE_TOKEN)?.value;
  const token = tokenGuardado ? leerTokenDeCookie(tokenGuardado) : null;
  if (!token) return;

  const expira = new Date(contexto.expira_en);
  if (expira.getTime() <= Date.now()) return;

  store.set(COOKIE_CONTEXTO, await firmarContexto(contexto, token), {
    ...opcionesCookie(expira),
  });
}

/** Elimina ambas cookies de sesión. */
export async function borrarSesion(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_TOKEN);
  store.delete(COOKIE_CONTEXTO);
}

/** Construye un contexto de sesión a partir de la autorización resuelta. */
export function construirContexto(datos: {
  usuario: UsuarioSesion;
  roles: RolSesion[];
  rolActivoId: string | null;
  permisos: string[];
  modulos: ModuloNavegacion[];
  sesionId: string | null;
  expiraEn: Date;
}): ContextoSesion {
  return {
    v: 1,
    usuario: datos.usuario,
    roles: datos.roles,
    rol_activo_id: datos.rolActivoId,
    permisos: datos.permisos,
    modulos: datos.modulos,
    sesion_id: datos.sesionId,
    expira_en: datos.expiraEn.toISOString(),
    actualizado_en: new Date().toISOString(),
  };
}

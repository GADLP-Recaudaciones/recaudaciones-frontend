import "server-only";

import { normalizarRespuesta } from "./normalizar-texto";

/**
 * Módulo: Seguridad / Infraestructura HTTP
 * Archivo: cliente-seguridad.ts
 *
 * Cliente HTTP exclusivo del servidor (Server Components, Server Actions y
 * Route Handlers). Centraliza la URL del backend, el envelope de respuesta,
 * los tiempos de espera y la traducción de errores.
 *
 * El JWT nunca se envía al navegador: viaja en una cookie httpOnly y este
 * cliente es el único punto que lo adjunta a las peticiones.
 */

/** Envelope estándar del backend (`ResponseInterceptor`). */
interface RespuestaApi<T> {
  success: boolean;
  status: number;
  data: T;
}

/** Cuerpo de error estándar de NestJS. */
interface CuerpoError {
  statusCode?: number;
  message?: string | string[];
  error?: string;
}

type ValorConsulta = string | number | boolean | null | undefined;

/** Opciones aceptadas por {@link solicitar}. */
export interface OpcionesSolicitud {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  token?: string;
  body?: unknown;
  query?: Record<string, ValorConsulta>;
  /** Timeout configurable para cargas de archivos o solicitudes lentas. */
  timeoutMs?: number;
  /**
   * En el login un 401 significa "credenciales inválidas", no "sesión
   * expirada"; esta bandera cambia esa interpretación.
   */
  credencialesInvalidasEn401?: boolean;
}

/**
 * Error tipado de una respuesta HTTP no exitosa del backend.
 *
 * `mensajeUsuario` es el único texto que debe mostrarse en la interfaz:
 * evita exponer rutas, SQL o detalles internos.
 */
export class ErrorApiSeguridad extends Error {
  constructor(
    readonly estado: number,
    readonly detalle: string,
    readonly cuerpo?: unknown,
  ) {
    super(detalle);
    this.name = "ErrorApiSeguridad";
  }

  /** Mensaje apto para la interfaz, alineado con el código HTTP. */
  get mensajeUsuario(): string {
    switch (this.estado) {
      case 400:
        return this.detalle || "Los datos enviados no son válidos.";
      // ── CAMBIO ── usa el detalle del backend si existe, en lugar de
      // forzar siempre "Tu sesión expiró". Así un 401 con mensaje de
      // permiso/validación muestra la causa real.
      case 401:
        return this.detalle || "Tu sesión expiró. Vuelve a iniciar sesión.";
      case 403:
        return (
          this.detalle || "No tienes permisos para realizar esta operación."
        );
      case 404:
        return "El registro solicitado no existe.";
      case 409:
        return this.detalle || "Ya existe un registro con esos datos.";
      default:
        return "No se pudo completar la operación. Intenta nuevamente.";
    }
  }
}

/** El backend no respondió o devolvió un cuerpo inesperado. */
export class ErrorServicioSeguridad extends Error {
  constructor(mensaje = "No se pudo conectar con el servicio de seguridad.") {
    super(mensaje);
    this.name = "ErrorServicioSeguridad";
  }
}

/** La sesión ya no es válida (401 en una ruta autenticada). */
export class ErrorSesionExpirada extends Error {
  constructor() {
    super("La sesión expiró.");
    this.name = "ErrorSesionExpirada";
  }
}

/** URL base del backend, sin barra final. */
function urlBase(): string {
  const configurada =
    process.env.SECURITY_API_URL ??
    process.env.NEXT_PUBLIC_RECAUDACIONES_API_URL;

  if (!configurada) {
    throw new ErrorServicioSeguridad(
      "Falta configurar SECURITY_API_URL o NEXT_PUBLIC_RECAUDACIONES_API_URL.",
    );
  }

  return configurada.replace(/\/+$/, "");
}

/** Construye el querystring omitiendo valores vacíos. */
function construirConsulta(
  query: Record<string, ValorConsulta> | undefined,
): string {
  if (!query) return "";
  const parametros = new URLSearchParams();
  for (const [clave, valor] of Object.entries(query)) {
    if (valor === undefined || valor === null || valor === "") continue;
    parametros.set(clave, String(valor));
  }
  const cadena = parametros.toString();
  return cadena ? `?${cadena}` : "";
}

/** Lee el cuerpo sin fallar si el backend responde 204 o texto plano. */
async function leerCuerpo(response: Response): Promise<unknown> {
  if (response.status === 204) return null;
  const tipo = response.headers.get("content-type") ?? "";
  if (!tipo.includes("application/json")) {
    const texto = await response.text();
    return texto ? { message: texto } : null;
  }
  return response.json().catch(() => null);
}

/** Extrae un mensaje legible de un cuerpo de error de NestJS. */
function mensajeDeError(cuerpo: unknown): string {
  if (!cuerpo || typeof cuerpo !== "object") return "";
  const datos = cuerpo as CuerpoError;
  if (Array.isArray(datos.message)) return datos.message.join(" ");
  return typeof datos.message === "string" ? datos.message : "";
}

/** Comprueba que el cuerpo sea el envelope esperado. */
function esEnvelope(valor: unknown): valor is RespuestaApi<unknown> {
  if (!valor || typeof valor !== "object") return false;
  const datos = valor as Record<string, unknown>;
  return datos.success === true && "data" in datos;
}

/**
 * ── CAMBIO ──
 * Decide si un 401 debe tratarse como "sesión expirada" (token inválido,
 * vacío, caducado) o como un 401 con causa de negocio/permiso que el
 * backend devolvió mal etiquetado.
 *
 * Heurística:
 * - Sin detalle → sesión expirada.
 * - Detalle que hable de token/sesión/jwt/expiración → sesión expirada.
 * - Cualquier otro detalle (permiso, validación, etc.) → NO es sesión
 *   expirada; se propaga como ErrorApiSeguridad(401, detalle).
 */
function esSesionExpiradaReal(detalle: string): boolean {
  if (!detalle) return true;
  return /token|sesi[oó]n|jwt|expir|unauthorized|no autorizado/i.test(detalle);
}

/**
 * Ejecuta una petición al backend y devuelve el contenido de `data`.
 *
 * @typeParam T Forma esperada de `data`.
 * @throws {ErrorSesionExpirada} Cuando la ruta autenticada responde 401
 *   y la causa es realmente de sesión/token.
 * @throws {ErrorApiSeguridad} Para el resto de respuestas no exitosas.
 * @throws {ErrorServicioSeguridad} Si no hay red o el cuerpo no es válido.
 */
export async function solicitar<T>(
  ruta: string,
  opciones: OpcionesSolicitud = {},
): Promise<T> {
  const {
    method = "GET",
    token,
    body,
    query,
    credencialesInvalidasEn401 = false,
    timeoutMs = 8_000,
  } = opciones;

  const url = `${urlBase()}${ruta.startsWith("/") ? ruta : `/${ruta}`}${construirConsulta(query)}`;

  const headers: Record<string, string> = { Accept: "application/json" };
  const esFormData =
    typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !esFormData)
    headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : esFormData
            ? body
            : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    throw new ErrorServicioSeguridad();
  }

  const contenido = normalizarRespuesta(await leerCuerpo(response));

  if (!response.ok) {
    const detalle = mensajeDeError(contenido);
    // Una respuesta 4xx/5xx es un rechazo HTTP manejado, no necesariamente
    // una excepción sin controlar. Registra datos útiles en una sola línea,
    // evitando imprimir el body completo o parámetros que puedan ser sensibles.
    const diagnostico = {
      status: response.status,
      estado: response.statusText,
      method,
      ruta: new URL(url).pathname,
      detalle: detalle || "El backend no devolvió un mensaje de error.",
    };
    console.warn(`[http] respuesta no exitosa ${JSON.stringify(diagnostico)}`);

    // ── CAMBIO ── solo lanzamos ErrorSesionExpirada si el 401 es
    // realmente de sesión/token. Un 401 con detalle de permiso o de
    // validación se propaga como ErrorApiSeguridad para que el usuario
    // vea la causa real en lugar de "Tu sesión expiró".
    if (response.status === 401 && token && !credencialesInvalidasEn401) {
      if (esSesionExpiradaReal(detalle)) {
        throw new ErrorSesionExpirada();
      }
      throw new ErrorApiSeguridad(401, detalle, contenido);
    }

    throw new ErrorApiSeguridad(response.status, detalle, contenido);
  }

  if (!esEnvelope(contenido)) {
    throw new ErrorServicioSeguridad(
      "El servicio de seguridad devolvió una respuesta inesperada.",
    );
  }

  return contenido.data as T;
}

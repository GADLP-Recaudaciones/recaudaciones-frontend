"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { datosConexionDesde } from "@/lib/http/conexion";
import { validarFormulario } from "@/features/shared/schemas/zod";
import { MENSAJES, RUTAS } from "../comun/constantes";
import type { ResultadoLogin } from "./tipos";
import {
  loginSchema,
  loginSoloUsuarioSchema,
  permitirLoginDesarrolloSoloUsuario,
} from "./schemas/login.schema";
import { mensajeSeguro } from "./services/errores";
import {
  cerrarSesionEnBackend,
  iniciarSesionEnBackend,
  registrarSesionEnBackend,
  validarTokenEnBackend,
} from "./services/servicio-autenticacion";
import {
  ErrorUsuarioSinAcceso,
  resolverAutorizacion,
} from "./services/servicio-autorizacion";
import {
  borrarSesion,
  construirContexto,
  guardarSesion,
  leerSesion,
  actualizarContexto,
} from "./services/sesion";

/**
 * Módulo: Seguridad / Autenticación
 * Archivo: acciones.ts
 *
 * Server Actions del ciclo de sesión. Son el único punto donde el
 * navegador puede iniciar o cerrar sesión; el JWT y las cookies httpOnly
 * nunca salen del servidor.
 */

/** Valida que el destino sea una ruta interna y segura para redirigir. */
function destinoSeguro(destino: string | undefined): string {
  if (!destino) return RUTAS.inicio;
  if (!destino.startsWith("/") || destino.startsWith("//")) return RUTAS.inicio;
  if (destino.startsWith("/login") || destino.startsWith("/api")) {
    return RUTAS.inicio;
  }
  return destino;
}

/**
 * Inicia sesión contra el backend y persiste la cookie httpOnly.
 *
 * Pasos:
 * 1. Autentica credenciales (LDAP vía NestJS).
 * 2. Resuelve usuario, roles, permisos y módulos desde el esquema `seguridad`.
 * 3. Registra la fila en `seguridad.sesion` con IP y user-agent (best-effort).
 * 4. Firma el contexto y escribe las cookies.
 *
 * @param username Usuario institucional.
 * @param password Contraseña (nunca se registra ni se devuelve).
 * @param destino Ruta interna a la que volver después del login.
 */
export async function iniciarSesionAction(
  username: string,
  password: string,
  destino?: string,
  soloUsuarioDesarrollo = false,
): Promise<ResultadoLogin> {
  if (soloUsuarioDesarrollo && !permitirLoginDesarrolloSoloUsuario) {
    return {
      ok: false,
      mensaje: "El acceso temporal solo por usuario está deshabilitado.",
    };
  }

  const validacion = soloUsuarioDesarrollo
    ? validarFormulario(loginSoloUsuarioSchema, { username })
    : validarFormulario(loginSchema, { username, password });
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  const usuarioNormalizado = username.trim();

  try {
    const sesionBackend = await iniciarSesionEnBackend(
      usuarioNormalizado,
      password,
      soloUsuarioDesarrollo,
    );
    if (!sesionBackend) {
      return { ok: false, mensaje: MENSAJES.credenciales };
    }

    const autorizacion = await resolverAutorizacion(
      sesionBackend.token,
      sesionBackend.usuario.username,
    );

    const datosConexion = datosConexionDesde(await headers());
    const sesionId = await registrarSesionEnBackend(
      sesionBackend.token,
      datosConexion,
    );

    const contexto = construirContexto({
      usuario: autorizacion.usuario,
      roles: autorizacion.roles,
      rolActivoId: autorizacion.rolActivoId,
      permisos: autorizacion.permisos,
      modulos: autorizacion.modulos,
      sesionId,
      expiraEn: sesionBackend.expiraEn,
    });

    await guardarSesion(sesionBackend.token, contexto);

    return { ok: true, redireccion: destinoSeguro(destino) };
  } catch (error) {
    if (error instanceof ErrorUsuarioSinAcceso) {
      return { ok: false, mensaje: MENSAJES.sinAcceso };
    }
    return { ok: false, mensaje: mensajeSeguro(error) };
  }
}

/**
 * Respaldo progresivo del formulario: si el navegador aún no hidrató React,
 * procesa el envío POST en el servidor. Las credenciales nunca van en query.
 */
export async function iniciarSesionFormularioAction(
  formulario: FormData,
): Promise<void> {
  const username = String(formulario.get("username") ?? "");
  const password = String(formulario.get("current-password") ?? "");
  const destino = String(formulario.get("destino") ?? "") || undefined;
  const soloUsuarioDesarrollo =
    formulario.get("soloUsuarioDesarrollo") === "true";

  const resultado = await iniciarSesionAction(
    username,
    password,
    destino,
    soloUsuarioDesarrollo,
  );

  if (!resultado.ok) redirect(`${RUTAS.login}?error=1`);
  redirect(resultado.redireccion);
}

/** Cambia el rol activo de la sesión y recalcula sus permisos efectivos. */
export async function cambiarRolActivoAction(
  rolId: string,
): Promise<{ ok: boolean; mensaje: string }> {
  const sesion = await leerSesion();
  if (!sesion) {
    return { ok: false, mensaje: "La sesión expiró. Inicie sesión nuevamente." };
  }

  if (!sesion.contexto.roles.some((rol) => rol.id === rolId)) {
    return { ok: false, mensaje: "El rol seleccionado no está asignado a este usuario." };
  }

  try {
    const identidad = await validarTokenEnBackend(sesion.token);
    if (!identidad) {
      return { ok: false, mensaje: "La sesión expiró. Inicie sesión nuevamente." };
    }

    const autorizacion = await resolverAutorizacion(
      sesion.token,
      identidad.username,
      rolId,
    );
    if (autorizacion.rolActivoId !== rolId) {
      return { ok: false, mensaje: "El rol ya no está disponible para este usuario." };
    }

    const contexto = construirContexto({
      usuario: autorizacion.usuario,
      roles: autorizacion.roles,
      rolActivoId: autorizacion.rolActivoId,
      permisos: autorizacion.permisos,
      modulos: autorizacion.modulos,
      sesionId: sesion.contexto.sesion_id,
      expiraEn: new Date(sesion.contexto.expira_en),
    });
    await actualizarContexto(contexto);
    revalidatePath("/", "layout");
    return { ok: true, mensaje: "Rol activo actualizado." };
  } catch (error) {
    return { ok: false, mensaje: mensajeSeguro(error) };
  }
}

/**
 * Cierra la sesión en el backend (si se registró) y elimina las cookies.
 * Funciona como `action` de un `<form>`, por lo que redirige al login.
 */
export async function cerrarSesionAction(): Promise<void> {
  const sesion = await leerSesion();

  if (sesion?.contexto.sesion_id) {
    await cerrarSesionEnBackend(sesion.token, sesion.contexto.sesion_id);
  }

  await borrarSesion();
  redirect(`${RUTAS.login}?motivo=salida`);
}

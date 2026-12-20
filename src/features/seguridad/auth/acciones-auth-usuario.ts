"use server";

import { PERMISOS } from "../comun/constantes";
import { obtenerUnidadesDeUsuario } from "../usuarios/services/servicio-usuarios";
import { UnidadUsuarioResponse } from "../usuarios/tipos";
import { ejecutarLectura } from "./services/accion-protegida";
import {
  obtenerUsuarioPorCi,
  obtenerUsuarioPorUsername,
} from "./services/servicio-usuario-auth";
import type { UsuarioAuth } from "./tipos";

/**
 * Módulo: Seguridad / Auth
 * Archivo: acciones-usuario.ts
 *
 * Server Actions para consultar usuarios del servicio LDAP.
 */

interface RespuestaLDAP {
  success: boolean;
  data: UsuarioAuth;
  message?: string;
}

interface RespuestaUsuarioAuth {
  success: boolean;
  message: string;
  data: UsuarioAuth | null;
}

/** Texto obligatorio, recortado. */
function texto(valor: string | undefined | null): string {
  return typeof valor === "string" ? valor.trim() : "";
}

/**
 * Normaliza la respuesta del servicio LDAP.
 */
function normalizarRespuesta(respuesta: RespuestaLDAP): RespuestaUsuarioAuth {
  if (!respuesta.success || !respuesta.data) {
    return {
      success: false,
      message: respuesta.message ?? "No se encontró el usuario en LDAP.",
      data: null,
    };
  }

  return {
    success: true,
    message: respuesta.message ?? "Usuario encontrado correctamente.",
    data: respuesta.data,
  };
}

/** Busca un usuario por username. */
export async function obtenerUsuarioPorUsernameAction(
  username: string,
): Promise<RespuestaUsuarioAuth> {
  const usernameNormalizado = texto(username);

  if (!usernameNormalizado) {
    return {
      success: false,
      message: "El nombre de usuario es obligatorio.",
      data: null,
    };
  }

  const resultado = await ejecutarLectura(PERMISOS.usuarioVer, ({ token }) =>
    obtenerUsuarioPorUsername(token, usernameNormalizado),
  );

  if (!resultado.ok) {
    return {
      success: false,
      message: resultado.mensaje,
      data: null,
    };
  }

  return normalizarRespuesta(resultado.datos);
}

/** Busca un usuario por CI. */
export async function obtenerUsuarioPorCiAction(
  ci: string,
): Promise<RespuestaUsuarioAuth> {
  const ciNormalizada = texto(ci);

  if (!ciNormalizada) {
    return {
      success: false,
      message: "El carnet de identidad es obligatorio.",
      data: null,
    };
  }

  const resultado = await ejecutarLectura(PERMISOS.usuarioVer, ({ token }) =>
    obtenerUsuarioPorCi(token, ciNormalizada),
  );

  if (!resultado.ok) {
    return {
      success: false,
      message: resultado.mensaje,
      data: null,
    };
  }

  return normalizarRespuesta(resultado.datos);
}

export async function obtenerMisUnidadesAction(): Promise<
  | { ok: true; unidades: UnidadUsuarioResponse[] }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.usuarioVer,
    ({ token, contexto }) =>
      obtenerUnidadesDeUsuario(token, contexto.usuario.id),
  );

  return resultado.ok
    ? { ok: true, unidades: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

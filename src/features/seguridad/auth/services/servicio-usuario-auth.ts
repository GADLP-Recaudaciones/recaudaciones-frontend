import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { UsuarioAuth } from "../tipos";

/**
 * Módulo: Seguridad / Auth
 * Archivo: servicio-usuario-auth.ts
 *
 * Consultas de usuarios en el servicio de autenticación LDAP.
 */

/** Respuesta original del servicio LDAP. */
export interface RespuestaLDAP {
  success: boolean;
  message?: string;
  data: UsuarioAuth;
}

/** Busca un usuario por username. */
export async function obtenerUsuarioPorUsername(
  token: string,
  username: string,
): Promise<RespuestaLDAP> {
  return solicitar<RespuestaLDAP>(
    `/auth/user/${encodeURIComponent(username)}`,
    { token },
  );
}

/** Busca un usuario por CI. */
export async function obtenerUsuarioPorCi(
  token: string,
  ci: string,
): Promise<RespuestaLDAP> {
  return solicitar<RespuestaLDAP>(`/auth/user/ci/${encodeURIComponent(ci)}`, {
    token,
  });
}

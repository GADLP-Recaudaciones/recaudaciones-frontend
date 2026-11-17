"use server";

import { PERMISOS, RUTAS } from "../comun/constantes";
import type {
  ParametrosListado,
  ResultadoAccion,
  ResultadoListado,
} from "../comun/tipos";
import {
  ejecutarAccion,
  ejecutarLectura,
} from "../auth/services/accion-protegida";

import type {
  ActualizarUnidadOrganizacionalDto,
  CrearUnidadOrganizacionalDto,
  UnidadOrganizacional,
} from "./tipos";
import {
  actualizarUnidadOrganizacional,
  cambiarEstadoUnidadOrganizacional,
  crearUnidadOrganizacional,
  listarUnidadesOrganizacionales,
  obtenerUnidadOrganizacional,
  obtenerUnidadPorUsuario,
} from "./services/servicios.unidad-organizacional";

/**
 * Módulo: Seguridad / Unidad Organizacional
 * Archivo: acciones.ts
 *
 * Server Actions del módulo.
 * Toda escritura verifica el permiso en el servidor.
 */

/** Texto obligatorio, recortado. */
function texto(valor: string | undefined | null): string {
  return typeof valor === "string" ? valor.trim() : "";
}

/** Lista unidades organizacionales. */
export async function listarUnidadesOrganizacionalesAction(
  parametros: ParametrosListado & {
    startDate?: string;
    endDate?: string;
  },
): Promise<ResultadoListado<UnidadOrganizacional>> {
  const resultado = await ejecutarLectura(
    PERMISOS.unidadOrganizacionalVer,
    ({ token }) => listarUnidadesOrganizacionales(token, parametros),
  );

  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/** Obtiene una unidad organizacional por UUID. */
export async function obtenerUnidadOrganizacionalAction(
  id: string,
): Promise<
  { ok: true; unidad: UnidadOrganizacional } | { ok: false; mensaje: string }
> {
  if (!texto(id)) {
    return { ok: false, mensaje: "Unidad organizacional no válida." };
  }

  const resultado = await ejecutarLectura(
    PERMISOS.unidadOrganizacionalVer,
    ({ token }) => obtenerUnidadOrganizacional(token, id),
  );

  return resultado.ok
    ? { ok: true, unidad: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/** Crea una unidad organizacional. */
export async function crearUnidadOrganizacionalAction(
  datos: CrearUnidadOrganizacionalDto,
): Promise<ResultadoAccion> {
  const codigo = texto(datos.codigo);
  const nombre = texto(datos.nombre);
  const tipo = texto(datos.tipo);

  if (!codigo || !nombre || !tipo) {
    return {
      ok: false,
      mensaje: "El código, nombre y tipo son obligatorios.",
    };
  }

  return ejecutarAccion(
    PERMISOS.unidadOrganizacionalCrear,
    async ({ token }) => {
      const respuesta = await crearUnidadOrganizacional(token, {
        codigo,
        nombre,
        tipo,
        unidad_superior_id: texto(datos.unidad_superior_id) || null,
      });

      return respuesta.message || "Unidad organizacional creada correctamente.";
    },
    [RUTAS.unidadesOrganizacionales],
  );
}

/** Actualiza los datos de una unidad organizacional. */
export async function actualizarUnidadOrganizacionalAction(
  id: string,
  datos: ActualizarUnidadOrganizacionalDto,
): Promise<ResultadoAccion> {
  if (!texto(id)) {
    return {
      ok: false,
      mensaje: "Unidad organizacional no válida.",
    };
  }

  return ejecutarAccion(
    PERMISOS.unidadOrganizacionalEditar,
    async ({ token }) => {
      const respuesta = await actualizarUnidadOrganizacional(token, id, {
        ...(datos.codigo !== undefined ? { codigo: texto(datos.codigo) } : {}),
        ...(datos.nombre !== undefined ? { nombre: texto(datos.nombre) } : {}),
        ...(datos.tipo !== undefined ? { tipo: texto(datos.tipo) } : {}),
        ...(datos.unidad_superior_id !== undefined
          ? {
              unidad_superior_id:
                datos.unidad_superior_id === null
                  ? null
                  : texto(datos.unidad_superior_id) || null,
            }
          : {}),
      });

      return (
        respuesta.message || "Unidad organizacional actualizada correctamente."
      );
    },
    [RUTAS.unidadesOrganizacionales],
  );
}

/** Alterna el estado de una unidad organizacional. */
export async function cambiarEstadoUnidadOrganizacionalAction(
  id: string,
): Promise<ResultadoAccion> {
  if (!texto(id)) {
    return {
      ok: false,
      mensaje: "Unidad organizacional no válida.",
    };
  }

  return ejecutarAccion(
    PERMISOS.unidadOrganizacionalEstado,
    async ({ token }) => {
      const respuesta = await cambiarEstadoUnidadOrganizacional(token, id);

      return (
        respuesta.message ||
        "Estado de la unidad organizacional actualizado correctamente."
      );
    },
    [RUTAS.unidadesOrganizacionales],
  );
}

/** Obtiene la unidad organizacional asignada a un usuario. */
export async function obtenerUnidadPorUsuarioAction(
  usuarioId: string,
): Promise<
  { ok: true; unidad: UnidadOrganizacional } | { ok: false; mensaje: string }
> {
  if (!texto(usuarioId)) {
    return {
      ok: false,
      mensaje: "Usuario no válido.",
    };
  }

  const resultado = await ejecutarLectura(
    PERMISOS.unidadOrganizacionalVer,
    ({ token }) => obtenerUnidadPorUsuario(token, usuarioId),
  );

  return resultado.ok
    ? { ok: true, unidad: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

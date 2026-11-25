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
import type { CrearPermisoDto, PermisoSeguridad } from "./tipos";
import {
  actualizarPermiso,
  cambiarEstadoPermiso,
  crearPermiso,
  listarPermisos,
} from "./services/servicio-permisos";
import { obtenerModulosActivos } from "../modulos/services/servicio-modulos";
import type { OpcionSelect } from "@/features/shared/crud/tipos";

/**
 * Módulo: Seguridad / Permisos
 * Archivo: acciones.ts
 *
 * Server Actions del catálogo de permisos.
 */

/** Lista permisos para la tabla paginada. */
export async function listarPermisosAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<PermisoSeguridad>> {
  const resultado = await ejecutarLectura(PERMISOS.permisoVer, ({ token }) =>
    listarPermisos(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/**
 * Módulos activos para el selector del formulario de permisos.
 *
 * Se autoriza con `PERMISO_VER`, que es el permiso que ya gatea el
 * acceso al módulo de Permisos. No se reutiliza `MODULO_VER` porque
 * un operador que administra permisos no necesariamente administra
 * módulos, y el formulario necesita poder listar los módulos destino.
 */
export async function listarModulosParaPermisoAction(
  busqueda?: string,
): Promise<OpcionSelect[]> {
  const resultado = await ejecutarLectura(PERMISOS.permisoVer, ({ token }) =>
    obtenerModulosActivos(token),
  );

  if (!resultado.ok) return [];

  const termino = (busqueda ?? "").trim().toLowerCase();

  return resultado.datos
    .filter((modulo) =>
      termino
        ? modulo.nombre.toLowerCase().includes(termino) ||
          modulo.codigo.toLowerCase().includes(termino)
        : true,
    )
    .map((modulo) => ({
      valor: modulo.id,
      etiqueta: `${modulo.codigo} · ${modulo.nombre}`,
    }));
}

/** Crea un permiso. */
export async function crearPermisoAction(
  datos: CrearPermisoDto,
): Promise<ResultadoAccion> {
  const moduloId = datos.modulo_id?.trim();
  const codigo = datos.codigo.trim().toUpperCase();
  const descripcion = datos.descripcion.trim();

  if (!moduloId) {
    return { ok: false, mensaje: "Debes seleccionar un módulo." };
  }
  if (!codigo || !descripcion) {
    return { ok: false, mensaje: "El código y la descripción son obligatorios." };
  }

  return ejecutarAccion(
    PERMISOS.permisoCrear,
    async ({ token }) => {
      const respuesta = await crearPermiso(token, {
        modulo_id: moduloId,
        codigo,
        descripcion,
      });
      return respuesta.message || "Permiso registrado correctamente.";
    },
    [RUTAS.permisos],
  );
}

/** Actualiza un permiso. */
export async function actualizarPermisoAction(
  id: string,
  datos: Partial<CrearPermisoDto>,
): Promise<ResultadoAccion> {
  const moduloId = datos.modulo_id?.trim();
  if (datos.modulo_id !== undefined && !moduloId) {
    return { ok: false, mensaje: "Debes seleccionar un módulo." };
  }

  return ejecutarAccion(
    PERMISOS.permisoEditar,
    async ({ token }) => {
      const respuesta = await actualizarPermiso(token, id, {
        modulo_id: moduloId,
        codigo: datos.codigo?.trim().toUpperCase(),
        descripcion: datos.descripcion?.trim(),
      });
      return respuesta.message || "Permiso actualizado correctamente.";
    },
    [RUTAS.permisos],
  );
}

/** Alterna el estado del permiso. */
export async function cambiarEstadoPermisoAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.permisoEstado,
    async ({ token }) => {
      const respuesta = await cambiarEstadoPermiso(token, id);
      return respuesta.message || "Estado del permiso actualizado.";
    },
    [RUTAS.permisos],
  );
}
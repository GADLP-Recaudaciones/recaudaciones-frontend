"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { sucursalSchema } from "./schemas/sucursal.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type {
  ParametrosListado,
  ResultadoAccion,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";
import {
  ejecutarAccion,
  ejecutarLectura,
} from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto } from "@/features/shared/schemas/campos";
import type { Sucursal } from "./tipos";
import {
  actualizarSucursal,
  cambiarEstadoSucursal,
  crearSucursal,
  listarSucursales,
  opcionesSucursales,
} from "./services/servicio-sucursales";
import { listarUsuariosPorSucursal } from "@/features/seguridad/usuarios/services/servicio-usuarios";
import { UsuarioSeguridad } from "@/features/seguridad/usuarios/tipos";

/* ------------------------------------------------------------ Sucursales */

export async function listarSucursalesAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<Sucursal>> {
  const resultado = await ejecutarLectura(PERMISOS.sucursalVer, ({ token }) =>
    listarSucursales(token, parametros),
  );

  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearSucursalAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(sucursalSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  const nombre = texto(valores.nombre);

  if (!nombre) {
    return { ok: false, mensaje: "El nombre de la sucursal es obligatorio." };
  }

  return ejecutarAccion(
    PERMISOS.sucursalCrear,
    async ({ token }) => {
      const respuesta = await crearSucursal(token, {
        nombre,
        descripcion: texto(valores.descripcion) || null,
        direccion: texto(valores.direccion) || null,
      });
      return respuesta.message || "Sucursal registrada correctamente.";
    },
    [RUTAS.catalogoSucursales],
  );
}

export async function actualizarSucursalAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(sucursalSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  return ejecutarAccion(
    PERMISOS.sucursalEditar,
    async ({ token }) => {
      const respuesta = await actualizarSucursal(token, id, {
        nombre: texto(valores.nombre),
        descripcion: texto(valores.descripcion) || null,
        direccion: texto(valores.direccion) || null,
      });
      return respuesta.message || "Sucursal actualizada correctamente.";
    },
    [RUTAS.catalogoSucursales],
  );
}

export async function cambiarEstadoSucursalAction(
  id: string,
  accion: "ACTIVAR" | "INACTIVAR",
): Promise<ResultadoAccion> {
  const permiso =
    accion === "ACTIVAR" ? PERMISOS.sucursalActivar : PERMISOS.sucursalEliminar;

  return ejecutarAccion(
    permiso,
    async ({ token }) => {
      const respuesta = await cambiarEstadoSucursal(token, id);
      return respuesta.message || "Estado de la sucursal actualizado.";
    },
    [RUTAS.catalogoSucursales],
  );
}

/**
 * Opciones de sucursales activas para selects (por ejemplo, en Usuarios).
 * Se expone como Server Action para que los formularios cliente
 * no llamen directamente al backend.
 */
export async function listarSucursalesActivasAction(): Promise<
  | { ok: true; opciones: { valor: string; etiqueta: string }[] }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(PERMISOS.sucursalVer, ({ token }) =>
    opcionesSucursales(token),
  );

  return resultado.ok
    ? { ok: true, opciones: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

/**
 * Usuarios activos de una sucursal.
 * Solo requiere permiso de consulta de usuarios.
 */
export async function listarUsuariosPorSucursalAction(
  sucursalId: string,
): Promise<
  { ok: true; usuarios: UsuarioSeguridad[] } | { ok: false; mensaje: string }
> {
  if (!texto(sucursalId)) {
    return { ok: false, mensaje: "Sucursal no válida." };
  }

  const resultado = await ejecutarLectura(
    PERMISOS.sucursalUsuariosVer,
    ({ token }) => listarUsuariosPorSucursal(token, sucursalId),
  );

  return resultado.ok
    ? { ok: true, usuarios: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

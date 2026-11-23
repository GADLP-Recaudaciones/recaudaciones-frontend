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
  const codigo = texto(datos.codigo).toUpperCase();
  const nombre = texto(datos.nombre).toUpperCase();
  const tipo = texto(datos.tipo).toUpperCase();
  const gestion = texto(datos.gestion);

  const errores: Record<string, string> = {};

  if (!codigo) {
    errores.codigo = "El código es obligatorio.";
  } else if (codigo.length > 30) {
    errores.codigo = "El código no debe superar los 30 caracteres.";
  } else if (!/^[A-Z0-9]+$/.test(codigo)) {
    errores.codigo = "El código solo permite letras y números, sin espacios ni símbolos.";
  }

  if (!nombre) {
    errores.nombre = "El nombre es obligatorio.";
  } else if (nombre.length > 200) {
    errores.nombre = "El nombre no debe superar los 200 caracteres.";
  }

  if (!tipo) {
    errores.tipo = "El tipo es obligatorio.";
  }

  if (!gestion) {
    errores.gestion = "La gestión es obligatoria.";
  } else if (!/^\d{4}$/.test(gestion)) {
    errores.gestion = "La gestión debe ser un año de 4 dígitos.";
  }

  if (Object.keys(errores).length > 0) {
    return {
      ok: false,
      mensaje: "Revisa los campos marcados.",
      errores,
    };
  }

  return ejecutarAccion(
    PERMISOS.unidadOrganizacionalCrear,
    async ({ token }) => {
      const respuesta = await crearUnidadOrganizacional(token, {
        codigo,
        nombre,
        tipo,
        gestion,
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

  const errores: Record<string, string> = {};

  let codigo: string | undefined;
  if (datos.codigo !== undefined) {
    codigo = texto(datos.codigo).toUpperCase();
    if (!codigo) {
      errores.codigo = "El código es obligatorio.";
    } else if (codigo.length > 30) {
      errores.codigo = "El código no debe superar los 30 caracteres.";
    } else if (!/^[A-Z0-9]+$/.test(codigo)) {
      errores.codigo = "El código solo permite letras y números, sin espacios ni símbolos.";
    }
  }

  let nombre: string | undefined;
  if (datos.nombre !== undefined) {
    nombre = texto(datos.nombre).toUpperCase();
    if (!nombre) {
      errores.nombre = "El nombre es obligatorio.";
    } else if (nombre.length > 200) {
      errores.nombre = "El nombre no debe superar los 200 caracteres.";
    }
  }

  let tipo: string | undefined;
  if (datos.tipo !== undefined) {
    tipo = texto(datos.tipo).toUpperCase();
    if (!tipo) {
      errores.tipo = "El tipo es obligatorio.";
    }
  }

  let gestion: string | undefined;
  if (datos.gestion !== undefined) {
    gestion = texto(datos.gestion);
    if (!gestion) {
      errores.gestion = "La gestión es obligatoria.";
    } else if (!/^\d{4}$/.test(gestion)) {
      errores.gestion = "La gestión debe ser un año de 4 dígitos.";
    }
  }

  if (Object.keys(errores).length > 0) {
    return {
      ok: false,
      mensaje: "Revisa los campos marcados.",
      errores,
    };
  }

  return ejecutarAccion(
    PERMISOS.unidadOrganizacionalEditar,
    async ({ token }) => {
      const respuesta = await actualizarUnidadOrganizacional(token, id, {
        ...(codigo !== undefined ? { codigo } : {}),
        ...(nombre !== undefined ? { nombre } : {}),
        ...(tipo !== undefined ? { tipo } : {}),
        ...(gestion !== undefined ? { gestion } : {}),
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

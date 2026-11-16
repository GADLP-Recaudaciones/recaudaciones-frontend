"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { dependenciaSchema } from "./schemas/dependencia.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto } from "@/features/shared/schemas/campos";
import type { Dependencia } from "./tipos";
import {
  listarDependencias,
  crearDependencia,
  actualizarDependencia,
  cambiarEstadoDependencia,
} from "./services/servicio-dependencias";

/* --------------------------------------------------------- Dependencias */
export async function listarDependenciasAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<Dependencia>> {
  const resultado = await ejecutarLectura(PERMISOS.dependenciaVer, ({ token }) =>
    listarDependencias(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearDependenciaAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(dependenciaSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  const datos = {
    codigo: texto(valores.codigo),
    nombre: texto(valores.nombre),
    abreviacion: texto(valores.abreviacion),
  };
  if (!datos.codigo || !datos.nombre || !datos.abreviacion) {
    return { ok: false, mensaje: "CÃ³digo, nombre y abreviaciÃ³n son obligatorios." };
  }
  return ejecutarAccion(
    PERMISOS.dependenciaGestionar,
    async ({ token }) => {
      const respuesta = await crearDependencia(token, datos);
      return respuesta.message || "Dependencia registrada correctamente.";
    },
    [RUTAS.catalogoDependencias],
  );
}

export async function actualizarDependenciaAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(dependenciaSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  return ejecutarAccion(
    PERMISOS.dependenciaGestionar,
    async ({ token }) => {
      const respuesta = await actualizarDependencia(token, id, {
        codigo: texto(valores.codigo),
        nombre: texto(valores.nombre),
        abreviacion: texto(valores.abreviacion),
      });
      return respuesta.message || "Dependencia actualizada correctamente.";
    },
    [RUTAS.catalogoDependencias],
  );
}

export async function cambiarEstadoDependenciaAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.dependenciaGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoDependencia(token, id);
      return respuesta.message || "Estado de la dependencia actualizado.";
    },
    [RUTAS.catalogoDependencias],
  );
}


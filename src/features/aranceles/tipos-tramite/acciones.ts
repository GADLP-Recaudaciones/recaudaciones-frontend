"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { tipoTramiteSchema } from "./schemas/tipo-tramite.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto, opcional } from "@/features/shared/schemas/campos";
import type { TipoTramite } from "./tipos";
import {
  listarTiposTramite,
  crearTipoTramite,
  actualizarTipoTramite,
  cambiarEstadoTipoTramite,
} from "./services/servicio-tipos-tramite";

/* ------------------------------------------------------------ Tipos de trámite */
export async function listarTiposTramiteAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<TipoTramite>> {
  const resultado = await ejecutarLectura(PERMISOS.tipoTramiteVer, ({ token }) =>
    listarTiposTramite(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearTipoTramiteAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(tipoTramiteSchema, valores);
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
    descripcion: opcional(valores.descripcion),
    tipo_vut: texto(valores.tipo_vut),
    unidad_organizacional_ejecutora_id: opcional(valores.unidad_organizacional_ejecutora_id),
    requiere_hoja_ruta: valores.requiere_hoja_ruta === true,
    requiere_derivacion: valores.requiere_derivacion === true,
  };
  if (!datos.codigo || !datos.nombre || !datos.tipo_vut) {
    return { ok: false, mensaje: "Código, nombre y tipo VUT son obligatorios." };
  }
  return ejecutarAccion(
    PERMISOS.tipoTramiteGestionar,
    async ({ token }) => {
      const respuesta = await crearTipoTramite(token, datos);
      return respuesta.message || "Tipo de trámite registrado correctamente.";
    },
    [RUTAS.arancelTiposTramite],
  );
}

export async function actualizarTipoTramiteAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(tipoTramiteSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  return ejecutarAccion(
    PERMISOS.tipoTramiteGestionar,
    async ({ token }) => {
      const respuesta = await actualizarTipoTramite(token, id, {
        codigo: texto(valores.codigo),
        nombre: texto(valores.nombre),
        descripcion: opcional(valores.descripcion),
        tipo_vut: texto(valores.tipo_vut),
        unidad_organizacional_ejecutora_id: opcional(valores.unidad_organizacional_ejecutora_id),
        requiere_hoja_ruta: valores.requiere_hoja_ruta === true,
        requiere_derivacion: valores.requiere_derivacion === true,
      });
      return respuesta.message || "Tipo de trámite actualizado correctamente.";
    },
    [RUTAS.arancelTiposTramite],
  );
}

export async function cambiarEstadoTipoTramiteAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tipoTramiteGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoTipoTramite(token, id);
      return respuesta.message || "Estado del tipo de trámite actualizado.";
    },
    [RUTAS.arancelTiposTramite],
  );
}


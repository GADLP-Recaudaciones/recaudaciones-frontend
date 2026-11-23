"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { requisitoCatalogoSchema } from "./schemas/requisito.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto } from "@/features/shared/schemas/campos";
import type { RequisitoCatalogo } from "./tipos";
import {
  listarRequisitosCatalogo,
  crearRequisitoCatalogo,
  actualizarRequisitoCatalogo,
  cambiarEstadoRequisitoCatalogo,
} from "./services/servicio-requisitos";

/* ------------------------------------------------------------- Requisitos */
export async function listarRequisitosCatalogoAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<RequisitoCatalogo>> {
  const resultado = await ejecutarLectura(PERMISOS.requisitoVer, ({ token }) =>
    listarRequisitosCatalogo(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearRequisitoCatalogoAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(requisitoCatalogoSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  const datos = {
    nombre: texto(valores.nombre),
    codigo: texto(valores.codigo),
    descripcion: texto(valores.descripcion),
  };
  if (!datos.nombre || !datos.codigo || !datos.descripcion) {
    return { ok: false, mensaje: "Nombre, código y descripción son obligatorios." };
  }
  return ejecutarAccion(
    PERMISOS.requisitoGestionar,
    async ({ token }) => {
      const respuesta = await crearRequisitoCatalogo(token, datos);
      return respuesta.message || "Requisito registrado correctamente.";
    },
    [RUTAS.catalogoRequisitos],
  );
}

export async function actualizarRequisitoCatalogoAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(requisitoCatalogoSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  return ejecutarAccion(
    PERMISOS.requisitoGestionar,
    async ({ token }) => {
      const respuesta = await actualizarRequisitoCatalogo(token, id, {
        nombre: texto(valores.nombre),
        codigo: texto(valores.codigo),
        descripcion: texto(valores.descripcion),
      });
      return respuesta.message || "Requisito actualizado correctamente.";
    },
    [RUTAS.catalogoRequisitos],
  );
}

export async function cambiarEstadoRequisitoCatalogoAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.requisitoGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoRequisitoCatalogo(token, id);
      return respuesta.message || "Estado del requisito actualizado.";
    },
    [RUTAS.catalogoRequisitos],
  );
}


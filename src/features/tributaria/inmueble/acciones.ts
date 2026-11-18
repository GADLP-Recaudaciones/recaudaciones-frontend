"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { inmuebleSchema } from "./schemas/inmueble.schema";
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
import { numero, texto } from "@/features/shared/schemas/campos";
import type { Inmueble, InmuebleDto, SubtipoTramiteOpcion } from "./tipos";
import {
  actualizarInmueble,
  cambiarEstadoInmueble,
  crearInmueble,
  listarInmuebles,
  opcionesSubtipos,
} from "./services/servicio-inmuebles";

function construirDto(valores: Record<string, ValorFormulario>): InmuebleDto {
  return {
    subtipo_tramite_id: texto(valores.subtipo_tramite_id),
    codigo_catastral: texto(valores.codigo_catastral) || null,
    folio_real: texto(valores.folio_real) || null,
    direccion: texto(valores.direccion),
    localidad: texto(valores.localidad) || null,
    urbano_rural: texto(valores.urbano_rural),
    superficie_total: texto(valores.superficie_total),
    tipo_vivienda: texto(valores.tipo_vivienda) || null,
    valor_catastral: texto(valores.valor_catastral) || null,
    gestion: numero(valores.gestion),
  };
}

export async function listarInmueblesAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<Inmueble>> {
  const resultado = await ejecutarLectura(PERMISOS.inmuebleVer, ({ token }) =>
    listarInmuebles(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearInmuebleAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(inmuebleSchema, valores);
  if (!validacion.ok) {
    return { ok: false, mensaje: validacion.mensaje, errores: validacion.errores };
  }
  return ejecutarAccion(
    PERMISOS.inmuebleCrear,
    async ({ token }) => {
      const r = await crearInmueble(token, construirDto(valores));
      return r.message || "Inmueble registrado correctamente.";
    },
    [RUTAS.tributariaInmueble],
  );
}

export async function actualizarInmuebleAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(inmuebleSchema, valores);
  if (!validacion.ok) {
    return { ok: false, mensaje: validacion.mensaje, errores: validacion.errores };
  }
  return ejecutarAccion(
    PERMISOS.inmuebleEditar,
    async ({ token }) => {
      const r = await actualizarInmueble(token, id, construirDto(valores));
      return r.message || "Inmueble actualizado correctamente.";
    },
    [RUTAS.tributariaInmueble],
  );
}

export async function cambiarEstadoInmuebleAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.inmuebleEstado,
    async ({ token }) => {
      const r = await cambiarEstadoInmueble(token, id);
      return r.message || "Estado del inmueble actualizado.";
    },
    [RUTAS.tributariaInmueble],
  );
}

export async function opcionesSubtiposAction(): Promise<SubtipoTramiteOpcion[]> {
  const resultado = await ejecutarLectura(PERMISOS.inmuebleVer, ({ token }) =>
    opcionesSubtipos(token),
  );
  return resultado.ok ? resultado.datos : [];
}
"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { inmuebleSchema, nuevoInmuebleSchema } from "./schemas/inmueble.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type {
  ParametrosListado,
  ResultadoAccion,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";
import {
  ejecutarAccion,
  ejecutarAccionConDato,
  ejecutarLectura,
} from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { numero, texto } from "@/features/shared/schemas/campos";
import type { Inmueble, InmuebleDto } from "./tipos";
import type { ProvinciaMunicipioOpcion, Municipio as MunicipioCatalogo } from "@/features/catalogos/municipios/tipos";
import { listarMunicipios as consultarMunicipiosCatalogo, listarProvinciasMunicipio } from "@/features/catalogos/municipios/services/servicio-municipios";
import {
  actualizarInmueble,
  cambiarEstadoInmueble,
  crearInmueble,
  listarInmuebles,
} from "./services/servicio-inmuebles";

function construirDto(valores: Record<string, ValorFormulario>): InmuebleDto {
  return {
    codigo_catastral: texto(valores.codigo_catastral) || null,
    numero_inmueble: texto(valores.numero_inmueble),
    ...(texto(valores.municipio_id) ? { municipio_id: texto(valores.municipio_id) } : {}),
    folio_real: texto(valores.folio_real) || null,
    direccion: texto(valores.direccion),
    ...(texto(valores.latitud) ? { latitud: Number(texto(valores.latitud)) } : {}),
    ...(texto(valores.longitud) ? { longitud: Number(texto(valores.longitud)) } : {}),
    superficie_transferida: texto(valores.superficie_transferida) || null,
    localidad: texto(valores.localidad) || null,
    zona: texto(valores.zona) || null,
    superficie_total: texto(valores.superficie_total),
    tipo_inmueble: texto(valores.tipo_inmueble) || null,
    valor_catastral: texto(valores.valor_catastral) || null,
    unidad_medida: texto(valores.unidad_medida) || null,
    ambito: texto(valores.ambito) || null,
    gestion_catastro: numero(valores.gestion_catastro),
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

export async function listarProvinciasInmuebleAction(): Promise<ProvinciaMunicipioOpcion[]> {
  const resultado = await ejecutarLectura(PERMISOS.inmuebleVer, ({ token }) => listarProvinciasMunicipio(token));
  return resultado.ok ? resultado.datos : [];
}

export async function listarMunicipiosInmuebleAction(provinciaId: string): Promise<MunicipioCatalogo[]> {
  if (!provinciaId) return [];
  const resultado = await ejecutarLectura(PERMISOS.inmuebleVer, async ({ token }) => {
    const pagina = await consultarMunicipiosCatalogo(token, {
      page: 1,
      limit: 100,
      status: "ACTIVO",
      provincia_id: provinciaId,
      sortBy: "nombre",
      sortOrder: "ASC",
    });
    return pagina.items;
  });
  return resultado.ok ? resultado.datos : [];
}

export async function buscarInmueblePorNumeroAction(numeroInmueble: string) {
  const resultado = await ejecutarLectura(PERMISOS.inmuebleVer, ({ token }) =>
    listarInmuebles(token, {
      page: 1,
      limit: 1,
      status: "ACTIVO",
      numero_inmueble: numeroInmueble.trim(),
    }),
  );
  return resultado.ok
    ? { ok: true as const, inmueble: resultado.datos.items[0] ?? null }
    : { ok: false as const, mensaje: resultado.mensaje };
}

export async function crearInmuebleAction(
  valores: Record<string, ValorFormulario>,
): Promise<{ ok: true; mensaje: string; id: string } | { ok: false; mensaje: string; errores?: Record<string, string> }> {
  const validacion = validarFormulario(nuevoInmuebleSchema, valores);
  if (!validacion.ok) {
    return { ok: false, mensaje: validacion.mensaje, errores: validacion.errores };
  }
  const resultado = await ejecutarAccionConDato(
    PERMISOS.inmuebleCrear,
    async ({ token }) => {
      const r = await crearInmueble(token, construirDto(valores));
      return { dato: r.id, mensaje: r.message || "Inmueble registrado correctamente." };
    },
    [RUTAS.tributariaInmueble],
  );
  return resultado.ok
    ? { ok: true, mensaje: resultado.mensaje, id: resultado.dato }
    : { ok: false, mensaje: resultado.mensaje };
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


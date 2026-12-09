"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { municipioSchema } from "./schemas/municipio.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValoresFormulario } from "@/features/shared/crud/tipos";
import { texto } from "@/features/shared/schemas/campos";
import type { Municipio, ProvinciaMunicipioOpcion } from "./tipos";
import { actualizarMunicipio, cambiarEstadoMunicipio, crearMunicipio, listarMunicipios, listarProvinciasMunicipio } from "./services/servicio-municipios";

export async function listarMunicipiosAction(parametros: ParametrosListado): Promise<ResultadoListado<Municipio>> {
  const resultado = await ejecutarLectura(PERMISOS.municipioVer, ({ token }) => listarMunicipios(token, parametros));
  return resultado.ok ? { ok: true, pagina: resultado.datos } : { ok: false, mensaje: resultado.mensaje };
}

export async function listarProvinciasMunicipioAction(): Promise<ProvinciaMunicipioOpcion[]> {
  const resultado = await ejecutarLectura(PERMISOS.municipioVer, ({ token }) => listarProvinciasMunicipio(token));
  return resultado.ok ? resultado.datos : [];
}

function datosMunicipio(valores: ValoresFormulario) {
  const latitud = texto(valores.latitud);
  const longitud = texto(valores.longitud);
  return {
    codigo_municipio: texto(valores.codigo_municipio),
    provincia_id: texto(valores.provincia_id),
    nombre: texto(valores.nombre).toUpperCase(),
    // Las coordenadas se conservan como texto para no perder ceros decimales finales.
    coordenadas: latitud && longitud ? { lat: latitud, lng: longitud } : null,
  };
}

export async function crearMunicipioAction(valores: ValoresFormulario): Promise<ResultadoAccion> {
  const validacion = validarFormulario(municipioSchema, valores);
  if (!validacion.ok) return { ok: false, mensaje: validacion.mensaje, errores: validacion.errores };
  return ejecutarAccion(PERMISOS.municipioGestionar, async ({ token }) => {
    const respuesta = await crearMunicipio(token, datosMunicipio(valores));
    return respuesta.message || "Municipio registrado correctamente.";
  }, [RUTAS.catalogoMunicipios]);
}

export async function actualizarMunicipioAction(id: string, valores: ValoresFormulario): Promise<ResultadoAccion> {
  const validacion = validarFormulario(municipioSchema, valores);
  if (!validacion.ok) return { ok: false, mensaje: validacion.mensaje, errores: validacion.errores };
  return ejecutarAccion(PERMISOS.municipioGestionar, async ({ token }) => {
    const respuesta = await actualizarMunicipio(token, id, datosMunicipio(valores));
    return respuesta.message || "Municipio actualizado correctamente.";
  }, [RUTAS.catalogoMunicipios]);
}

export async function cambiarEstadoMunicipioAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(PERMISOS.municipioGestionar, async ({ token }) => {
    const respuesta = await cambiarEstadoMunicipio(token, id);
    return respuesta.message || "Estado del municipio actualizado.";
  }, [RUTAS.catalogoMunicipios]);
}

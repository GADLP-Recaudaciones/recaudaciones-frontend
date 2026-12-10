"use server";

import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { Municipio, ProvinciaMunicipioOpcion } from "./tipos";
import { actualizarMunicipio, cambiarEstadoMunicipio, crearMunicipio, listarMunicipios, listarProvinciasMunicipio, obtenerSiguienteCodigoMunicipio } from "./services/servicio-municipios";

export async function listarMunicipiosAction(parametros: ParametrosListado): Promise<ResultadoListado<Municipio>> {
  const resultado = await ejecutarLectura(PERMISOS.municipioVer, ({ token }) => listarMunicipios(token, parametros));
  return resultado.ok ? { ok: true, pagina: resultado.datos } : { ok: false, mensaje: resultado.mensaje };
}

export async function listarProvinciasMunicipioAction(): Promise<ProvinciaMunicipioOpcion[]> {
  const resultado = await ejecutarLectura(PERMISOS.municipioVer, ({ token }) => listarProvinciasMunicipio(token));
  return resultado.ok ? resultado.datos : [];
}

export async function obtenerSiguienteCodigoMunicipioAction(
  provinciaId: string,
): Promise<{ ok: true; codigo_municipio: string } | { ok: false; mensaje: string }> {
  const resultado = await ejecutarLectura(PERMISOS.municipioVer, ({ token }) =>
    obtenerSiguienteCodigoMunicipio(token, provinciaId),
  );
  return resultado.ok
    ? { ok: true, codigo_municipio: resultado.datos.codigo_municipio }
    : { ok: false, mensaje: resultado.mensaje };
}

interface DatosMunicipio {
  codigo_municipio: string;
  provincia_id: string;
  nombre: string;
  coordenadas?: { lat: string; lng: string } | null;
}

export async function crearMunicipioAction(valores: DatosMunicipio): Promise<ResultadoAccion> {
  return ejecutarAccion(PERMISOS.municipioGestionar, async ({ token }) => {
    const respuesta = await crearMunicipio(token, {
      ...valores,
      nombre: valores.nombre.trim().toUpperCase(),
    });
    return respuesta.message || "Municipio registrado correctamente.";
  }, [RUTAS.catalogoMunicipios]);
}

export async function actualizarMunicipioAction(id: string, valores: DatosMunicipio): Promise<ResultadoAccion> {
  return ejecutarAccion(PERMISOS.municipioGestionar, async ({ token }) => {
    const respuesta = await actualizarMunicipio(token, id, {
      ...valores,
      nombre: valores.nombre.trim().toUpperCase(),
    });
    return respuesta.message || "Municipio actualizado correctamente.";
  }, [RUTAS.catalogoMunicipios]);
}

export async function cambiarEstadoMunicipioAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(PERMISOS.municipioGestionar, async ({ token }) => {
    const respuesta = await cambiarEstadoMunicipio(token, id);
    return respuesta.message || "Estado del municipio actualizado.";
  }, [RUTAS.catalogoMunicipios]);
}

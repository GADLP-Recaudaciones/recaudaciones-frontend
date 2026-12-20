import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { Municipio, MunicipioDto, ProvinciaMunicipioOpcion } from "../tipos";

export async function listarMunicipios(token: string, parametros: ParametrosListado) {
  return solicitar<Pagina<Municipio>>("/municipio", {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      search: parametros.search,
      status: parametros.status ?? "TODOS",
      provincia_id: parametros.provincia_id,
      sortBy: parametros.sortBy ?? "createdAt",
      sortOrder: parametros.sortOrder ?? "DESC",
    },
  });
}

export function listarProvinciasMunicipio(token: string) {
  return solicitar<ProvinciaMunicipioOpcion[]>("/municipio/provincias", { token });
}

export function obtenerSiguienteCodigoMunicipio(token: string, provinciaId: string) {
  return solicitar<{ codigo_municipio: string }>("/municipio/siguiente-codigo", {
    token,
    query: { provincia_id: provinciaId },
  });
}

export function crearMunicipio(token: string, datos: MunicipioDto) {
  return solicitar<{ message: string }>("/municipio", { method: "POST", token, body: datos });
}

export function actualizarMunicipio(token: string, id: string, datos: Partial<MunicipioDto>) {
  return solicitar<{ message: string }>(`/municipio/${encodeURIComponent(id)}`, { method: "PATCH", token, body: datos });
}

export function cambiarEstadoMunicipio(token: string, id: string) {
  return solicitar<{ message: string }>(`/municipio/${encodeURIComponent(id)}/estado`, { method: "PATCH", token });
}

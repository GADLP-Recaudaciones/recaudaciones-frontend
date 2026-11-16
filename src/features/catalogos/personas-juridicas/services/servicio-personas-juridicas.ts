import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { PersonaJuridica, PersonaJuridicaDto } from "../tipos";

async function listar<T>(
  token: string,
  ruta: string,
  parametros: ParametrosListado,
  sortBy = "createdAt",
  sortOrder: "ASC" | "DESC" = "ASC",
): Promise<Pagina<T>> {
  return solicitar<Pagina<T>>(ruta, {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      search: parametros.search,
      status: parametros.status ?? "TODOS",
      sortBy: parametros.sortBy ?? sortBy,
      sortOrder: parametros.sortOrder ?? sortOrder,
    },
  });
}

async function crear<TDto>(token: string, ruta: string, datos: TDto): Promise<{ message: string }> {
  return solicitar<{ message: string }>(ruta, { method: "POST", token, body: datos });
}

async function actualizar<TDto>(
  token: string,
  ruta: string,
  datos: Partial<TDto>,
): Promise<{ message: string }> {
  return solicitar<{ message: string }>(ruta, { method: "PATCH", token, body: datos });
}

async function alternarEstado(token: string, ruta: string): Promise<{ message: string }> {
  return solicitar<{ message: string }>(ruta, { method: "PATCH", token });
}

/* --------------------------------------------------------- Personas jurÃ­dicas */
export function listarPersonasJuridicas(token: string, parametros: ParametrosListado) {
  return listar<PersonaJuridica>(
    token,
    "/catalogos/personas-juridicas",
    parametros,
    "createdAt",
    "DESC",
  );
}
export function crearPersonaJuridica(token: string, datos: PersonaJuridicaDto) {
  return crear<PersonaJuridicaDto>(token, "/catalogos/personas-juridicas", datos);
}
export function actualizarPersonaJuridica(
  token: string,
  id: string,
  datos: Partial<PersonaJuridicaDto>,
) {
  return actualizar(
    token,
    `/catalogos/personas-juridicas/${encodeURIComponent(id)}`,
    datos,
  );
}
export function cambiarEstadoPersonaJuridica(token: string, id: string) {
  return alternarEstado(
    token,
    `/catalogos/personas-juridicas/${encodeURIComponent(id)}/estado`,
  );
}





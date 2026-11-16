import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { RequisitoCatalogo, RequisitoCatalogoDto } from "../tipos";

interface Opcion {
  valor: string;
  etiqueta: string;
}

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

async function opciones<T>(
  token: string,
  ruta: string,
  mapear: (item: T) => Opcion,
): Promise<Opcion[]> {
  try {
    const pagina = await solicitar<Pagina<T>>(ruta, {
      token,
      query: { page: 1, limit: 100, status: "ACTIVO", sortBy: "createdAt", sortOrder: "ASC" },
    });
    return pagina.items.map(mapear);
  } catch {
    return [];
  }
}

/* --------------------------------------------------------------- Requisitos */
export function listarRequisitosCatalogo(token: string, parametros: ParametrosListado) {
  return listar<RequisitoCatalogo>(token, "/requisito", parametros, "codigo", "ASC");
}
export function crearRequisitoCatalogo(token: string, datos: RequisitoCatalogoDto) {
  return crear(token, "/requisito", datos);
}
export function actualizarRequisitoCatalogo(
  token: string,
  id: string,
  datos: Partial<RequisitoCatalogoDto>,
) {
  return actualizar(token, `/requisito/${encodeURIComponent(id)}`, datos);
}
export function cambiarEstadoRequisitoCatalogo(token: string, id: string) {
  return alternarEstado(token, `/requisito/${encodeURIComponent(id)}/estado`);
}

export function opcionesRequisitosCatalogo(token: string): Promise<Opcion[]> {
  return opciones<RequisitoCatalogo>(token, "/requisito", (requisito) => ({
    valor: requisito.id,
    etiqueta: `${requisito.codigo} Â· ${requisito.descripcion}`,
  })).catch(() => []);
}


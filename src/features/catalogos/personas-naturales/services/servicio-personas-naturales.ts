import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";
import type { PersonaNatural, PersonaNaturalDto } from "../tipos";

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

async function actualizar<TDto>(
  token: string,
  ruta: string,
  datos: Partial<TDto>,
): Promise<{ message: string }> {
  return solicitar<{ message: string }>(ruta, {
    method: "PATCH",
    token,
    body: datos,
  });
}

async function alternarEstado(
  token: string,
  ruta: string,
): Promise<{ message: string }> {
  return solicitar<{ message: string }>(ruta, { method: "PATCH", token });
}

/* --------------------------------------------------------- Personas naturales */
export function listarPersonasNaturales(
  token: string,
  parametros: ParametrosListado,
) {
  return listar<PersonaNatural>(
    token,
    "/catalogos/personas-naturales",
    parametros,
    "createdAt",
    "DESC",
  );
}

export function buscarPersonaNaturalPorDocumento(
  token: string,
  parametros: {
    tipo_documento?: string;
    numero_documento?: string;
    complemento?: string;
    expedido?: string;
    fecha_nacimiento?: string;
    nombres?: string;
    apellido_paterno?: string;
    apellido_materno?: string;
  },
) {
  return solicitar<{ encontrada: boolean; persona: PersonaNatural[] }>(
    "/catalogos/personas-naturales/buscar",
    { token, query: parametros },
  );
}

export function crearPersonaNatural(token: string, datos: PersonaNaturalDto) {
  return solicitar<{ message: string; id: string }>(
    "/catalogos/personas-naturales",
    {
      method: "POST",
      token,
      body: datos,
    },
  );
}
export function actualizarPersonaNatural(
  token: string,
  id: string,
  datos: Partial<PersonaNaturalDto>,
) {
  return actualizar(
    token,
    `/catalogos/personas-naturales/${encodeURIComponent(id)}`,
    datos,
  );
}
export function cambiarEstadoPersonaNatural(token: string, id: string) {
  return alternarEstado(
    token,
    `/catalogos/personas-naturales/${encodeURIComponent(id)}/estado`,
  );
}


import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";
import type {
  TipoTramiteTributario,
  TipoTramiteTributarioDto,
} from "../tipos";

/**
 * Parámetros específicos del listado de tipos de trámite.
 */
type ParametrosTiposTramite = ParametrosListado & {
  codigo?: string;
};

/**
 * Listar tipos de trámite tributario.
 */
export function listarTiposTramite(
  token: string,
  parametros: ParametrosTiposTramite,
) {
  return solicitar<Pagina<TipoTramiteTributario>>(
    "/tributaria/tipo-tramite-tributario",
    {
      token,
      query: {
        page: parametros.page ?? 1,
        limit: parametros.limit ?? 10,
        search: parametros.search,
        status: parametros.status ?? "TODOS",
        sortBy: parametros.sortBy ?? "createdAt",
        sortOrder: parametros.sortOrder ?? "DESC",
        codigo: parametros.codigo,
      },
    },
  );
}

/**
 * Crear tipo de trámite.
 */
export function crearTipoTramite(
  token: string,
  datos: TipoTramiteTributarioDto,
) {
  return solicitar<{ message: string; id: string }>(
    "/tributaria/tipo-tramite-tributario",
    {
      method: "POST",
      token,
      body: datos,
    },
  );
}

/**
 * Actualizar tipo de trámite.
 */
export function actualizarTipoTramite(
  token: string,
  id: string,
  datos: TipoTramiteTributarioDto,
) {
  return solicitar<{ message: string }>(
    `/tributaria/tipo-tramite-tributario/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      token,
      body: datos,
    },
  );
}

/**
 * Cambiar estado del tipo de trámite.
 */
export function cambiarEstadoTipoTramite(
  token: string,
  id: string,
) {
  return solicitar<{ message: string }>(
    `/tributaria/tipo-tramite-tributario/${encodeURIComponent(id)}/estado`,
    {
      method: "PATCH",
      token,
    },
  );
}

/**
 * Opciones para Select del frontend (solo activos).
 */
export async function opcionesTiposTramite(
  token: string,
): Promise<{ id: string; nombre: string }[]> {
  try {
    const pagina = await solicitar<Pagina<TipoTramiteTributario>>(
      "/tributaria/tipo-tramite-tributario",
      {
        token,
        query: {
          page: 1,
          limit: 100,
          status: "ACTIVO",
          sortBy: "nombre",
          sortOrder: "ASC",
        },
      },
    );

    return pagina.items.map((t) => ({
      id: t.id,
      nombre: t.nombre,
    }));
  } catch {
    return [];
  }
}

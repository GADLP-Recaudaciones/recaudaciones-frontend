import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina } from "@/features/seguridad/comun/tipos";
import type { SubtipoTramiteAtencion, TipoTramiteAtencion } from "../tipos-api";

export function listarTiposTramiteAtencion(token: string) {
  return solicitar<Pagina<TipoTramiteAtencion>>("/tributaria/tipo-tramite-tributario", {
    token,
    query: {
      page: 1,
      limit: 100,
      status: "ACTIVO",
      sortBy: "nombre",
      sortOrder: "ASC",
    },
  });
}

export function listarSubtiposTramiteAtencion(token: string, tipoTramiteId: string) {
  return solicitar<Pagina<SubtipoTramiteAtencion>>("/tributaria/subtipo-tramite", {
    token,
    query: {
      page: 1,
      limit: 100,
      status: "ACTIVO",
      sortBy: "nombre",
      sortOrder: "ASC",
      tipo_tramite_id: tipoTramiteId,
    },
  });
}

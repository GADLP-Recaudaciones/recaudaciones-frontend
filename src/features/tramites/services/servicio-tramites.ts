import "server-only";
import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  Pagina,
  ParametrosListado,
} from "@/features/seguridad/comun/tipos";
import type { Tramite, TipoTramite } from "@/features/tramites/tipos";
import type {
  AdjuntoVut,
  AtencionVut,
  AtencionesVutResponse,
  ConceptoLiquidacionVut,
  LiquidacionVut,
  LineaLiquidacionVut,
} from "@/features/tramite-vut/tipos";
import {
  ArancelDetalleRelacionItem,
  TipoRelacionArancel,
} from "@/features/aranceles/detalles/tipos";

export function listarTramitesVut(token: string, params: ParametrosListado) {
  return solicitar<Pagina<Tramite>>("/tramite-vut/ingresos", {
    token,
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      search: params.search,
      status: params.status ?? "TODOS",
      sortBy: params.sortBy ?? "fecha_ingreso",
      sortOrder: params.sortOrder ?? "DESC",
      usuario_id: params.usuario_id,
      tipo_tramite_id: params.tipo_tramite_id,
      estado_tramite: params.estado_tramite,
      startDate: params.startDate,
      endDate: params.endDate,
    },
  });
}

export function crearTramite(
  token: string,
  data: {
    tipo_tramite_id: string;
    arancel_detalle_id: string;
    persona_natural_id?: string;
    persona_juridica_id?: string;
    fecha_ingreso: string;
    observaciones?: string;
  },
) {
  return solicitar<Tramite>("/tramites", { method: "POST", token, body: data });
}

export function avanzarTramiteVut(
  token: string,
  tramiteId: string,
  estado_tramite: "LIQUIDACION" | "CONCLUIDO" | "FINALIZADO",
) {
  return solicitar<Tramite>(
    `/tramites/${encodeURIComponent(tramiteId)}/progreso`,
    { method: "PATCH", token, body: { estado_tramite } },
  );
}

export function obtenerAtencionVut(
  token: string,
  id: string,
  ingresoId?: string,
) {
  return solicitar<AtencionVut>(
    `/tramites/${encodeURIComponent(id)}/atencion`,
    {
      token,
      query: ingresoId ? { ingreso_id: ingresoId } : undefined,
    },
  );
}

export interface NuevaLiquidacionDisponibles {
  tramite_id: string;
  puede_nueva_liquidacion: boolean;
  disponibles: number;
}

export function obtenerDisponiblesNuevaLiquidacion(
  token: string,
  tramiteId: string,
) {
  return solicitar<NuevaLiquidacionDisponibles>(
    `/tramite-vut/ingresos/${encodeURIComponent(tramiteId)}/nueva-liquidacion/disponibles`,
    { token },
  );
}

export function crearNuevaLiquidacionVut(
  token: string,
  tramiteId: string,
  arancelDetalleId: string,
) {
  return solicitar<{
    tramite_id: string;
    ingreso_tramite_id: string;
    arancel_detalle_id: string;
    estado_tramite: string;
  }>(
    `/tramite-vut/ingresos/${encodeURIComponent(tramiteId)}/nueva-liquidacion`,
    { method: "POST", token, body: { arancel_detalle_id: arancelDetalleId } },
  );
}

export function actualizarRequisitoEntregado(
  token: string,
  id: string,
  datos: { estado_revision?: string; observacion?: string | null },
) {
  return solicitar<{ message: string }>(
    `/requisitos-entregados/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      token,
      body: datos,
    },
  );
}

export function subirAdjunto(token: string, formData: FormData) {
  return solicitar<AdjuntoVut>("/tramite-vut/adjuntos", {
    method: "POST",
    token,
    body: formData,
    timeoutMs: 60_000,
  });
}

export function obtenerLiquidacionVut(token: string, ingresoId: string) {
  return solicitar<LiquidacionVut | null>(
    `/ingresos-tramite/${encodeURIComponent(ingresoId)}/liquidacion`,
    { token },
  );
}

export function listarConceptosLiquidacionVut(
  token: string,
  ingresoId: string,
  grupo?: string,
) {
  const params = new URLSearchParams();

  if (grupo) {
    params.set("grupo", grupo);
  }

  const query = params.toString();

  return solicitar<{ detalles: ConceptoLiquidacionVut[] }>(
    `/ingresos-tramite/${encodeURIComponent(ingresoId)}/liquidacion/conceptos${query ? `?${query}` : ""}`,
    { token },
  );
}

export function generarLiquidacionVut(
  token: string,
  ingresoId: string,
  conceptos: Pick<
    LineaLiquidacionVut,
    | "arancel_detalle_id"
    | "cantidad"
    | "monto_base"
    | "precio_unitario"
    | "sub_total"
    | "codigo_certificado"
  >[],
) {
  return solicitar<LiquidacionVut>(
    `/ingresos-tramite/${encodeURIComponent(ingresoId)}/liquidacion`,
    {
      method: "POST",
      token,
      body: { conceptos },
    },
  );
}

export function obtenerAtencionesVut(token: string, tramiteId: string) {
  return solicitar<AtencionesVutResponse>(
    `/tramites/${encodeURIComponent(tramiteId)}/atenciones`,
    { token },
  );
}

export interface ArancelDetalleOpcionItem extends ArancelDetalleRelacionItem {
  disponible: boolean;
}

export function obtenerHijosPorPadreTA(
  token: string,
  padreId: string,
  tipoRelacion?: TipoRelacionArancel,
  tramiteId?: string,
): Promise<ArancelDetalleOpcionItem[]> {
  return solicitar<ArancelDetalleOpcionItem[]>(
    `/arancel-detalle/${encodeURIComponent(padreId)}/hijos`,
    {
      token,
      query: {
        ...(tipoRelacion ? { tipoRelacion } : {}),
        ...(tramiteId ? { tramiteId } : {}),
      },
    },
  );
}

export function actualizarTramiteCompleto(
  token: string,
  tramiteId: string,
  datos: {
    tipo_tramite_id: string;
    arancel_general_id?: string | null;
    arancel_detalle_id: string;
    fecha_ingreso: string;
    observaciones?: string;
    titular: {
      persona_natural_id?: string | null;
      persona_juridica_id?: string | null;
    };
    representantes: string[];
    titulares_adicionales?: string[];
  },
) {
  return solicitar<Tramite>(
    `/tramites/${encodeURIComponent(tramiteId)}/solicitud`,
    {
      method: "PATCH",
      token,
      body: datos,
    },
  );
}

export interface TramiteEdicionPersona {
  persona_natural_id: string | null;
  persona_juridica_id: string | null;
  nombre: string;
  documento: string | null;
  tipo: "NATURAL" | "JURIDICA";
}

export interface TramiteEdicionResponse {
  id: string;
  nro_tramite: string;
  tipo_tramite_id: string;
  arancel_general_id: string | null;
  arancel_detalle_id: string | null;
  fecha_ingreso: string;
  observaciones: string | null;
  titular: TramiteEdicionPersona | null;
  titulares_adicionales: TramiteEdicionPersona[];
  representantes: TramiteEdicionPersona[];
}

export function obtenerTramiteParaEdicion(token: string, tramiteId: string) {
  return solicitar<TramiteEdicionResponse>(
    `/tramites/${encodeURIComponent(tramiteId)}/edicion`,
    { token },
  );
}

export function listarArancelesValores(token: string, busqueda?: string) {
  const params = new URLSearchParams();

  if (busqueda?.trim()) {
    params.set("busqueda", busqueda.trim());
  }

  const query = params.toString();

  return solicitar<{ detalles: ConceptoLiquidacionVut[] }>(
    `/arancel-detalle/valores${query ? `?${query}` : ""}`,
    { token },
  );
}

export function listarTiposTramitePorUnidad(
  token: string,
  unidadesIds: string | string[],
) {
  const ids = Array.isArray(unidadesIds) ? unidadesIds : [unidadesIds];
  return solicitar<TipoTramite[]>(
    `/tipos-tramite/por-unidad/${encodeURIComponent(ids.join(","))}`,
    { token },
  );
}
export function listarTramites(
  token: string,
  params: ParametrosListado & { grupo?: string },
) {
  return solicitar<Pagina<Tramite>>("/tramites", {
    token,
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      search: params.search,
      status: params.status ?? "TODOS",
      sortBy: params.sortBy ?? "fecha_ingreso",
      sortOrder: params.sortOrder ?? "DESC",
      grupo: params.grupo,
      usuario_id: params.usuario_id,
      tipo_tramite_id: params.tipo_tramite_id,
      estado_tramite: params.estado_tramite,
      startDate: params.startDate,
      endDate: params.endDate,
    },
  });
}

export function obtenerTramite(token: string, id: string) {
  return solicitar<Tramite>(`/tramites/${encodeURIComponent(id)}`, { token });
}

export function listarTiposTramite(
  token: string,
  filtros: { grupo?: string; status?: string; search?: string } = {},
) {
  return solicitar<TipoTramite[]>("/tipos-tramite", {
    token,
    query: {
      grupo: filtros.grupo,
      status: filtros.status,
      search: filtros.search,
    },
  });
}

export function crearTipoTramite(
  token: string,
  data: {
    nombre: string;
    grupo: TipoTramite["grupo"];
    descripcion?: string | null;
    unidad_organizacional_id?: string | null;
  },
) {
  return solicitar<TipoTramite>("/tipos-tramite", {
    method: "POST",
    token,
    body: data,
  });
}

export function actualizarTipoTramite(
  token: string,
  id: string,
  data: {
    nombre: string;
    grupo: TipoTramite["grupo"];
    descripcion?: string | null;
    unidad_organizacional_id?: string | null;
  },
) {
  return solicitar<TipoTramite>(`/tipos-tramite/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token,
    body: data,
  });
}

export function cambiarEstadoTipoTramite(token: string, id: string) {
  return solicitar<{ message?: string }>(
    `/tipos-tramite/${encodeURIComponent(id)}/estado`,
    { method: "PATCH", token },
  );
}

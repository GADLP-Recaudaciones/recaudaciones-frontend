export type ModuloReporte = "tributaria" | "tramite-aranceles";
export type FormatoReporte = "excel" | "pdf";

export interface FiltrosReporte {
  buscar: string;
  fecha_desde: string;
  fecha_hasta: string;
  fecha_liquidacion_desde: string;
  fecha_liquidacion_hasta: string;
  arancel_detalle_ids: string[];
  cuenta_bancaria_id: string;
  estado_tramite: string;
  tipo_tramite_id: string;
  subtipo_tramite_id: string;
  tipo_bien: string;
  usuario_id: string;
}

export type FilaReporte = Record<string, string | number | null>;

export interface VistaPreviaReporte {
  total: number;
  items: FilaReporte[];
  limite_vista: number;
}

export interface ArchivoReporte {
  filename: string;
  contentType: string;
  base64: string;
}

export interface CuentaBancariaReporte {
  id: string;
  nro_cuenta: string;
  nombre_cuenta: string;
  banco: string;
}

export interface ArancelDetalleReporte {
  id: string;
  nro_arancel: string;
  descripcion: string;
  arancel_general: string;
}

export interface TipoTramiteReporte {
  id: string;
  nombre: string;
}

export interface SubtipoTramiteReporte {
  id: string;
  tipo_tramite_id: string;
  nombre: string;
}

export interface UsuarioFiltroReporte {
  id: string;
  username: string;
  nombre: string;
}

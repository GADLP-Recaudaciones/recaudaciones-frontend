export interface CalculoTributario {
  id: string;
  transmision_id: string;
  nro_tramite?: string | null;
  persona_nombre?: string | null;
  tipo_tramite_nombre?: string | null;
  subtipo_tramite_nombre?: string | null;
  alicuota_id: string;
  subtipo_tramite_id: string;
  version_formula: string;
  base_imponible: string;
  alicuota_aplicada: string;
  tributo_omitido: string;
  intereses: string;
  multa: string;
  deuda_tributaria: string;
  total_pagar: string;
  dias_mora: number;
  fecha_limite_pago: string;
  fecha_calculo: string;
  estado_transmision: "NORMAL" | "EXENCION";
  vigente: boolean;
  estado: string;
  puede_pagar?: boolean;
  recargos_pendientes?: boolean;
}

export interface IniciarAtencionTributariaDto {
  tipo_tramite_id: string;
  subtipo_tramite_id: string;
  persona_natural_id?: string;
  persona_juridica_id?: string;
  fecha_ingreso: string;
  observaciones?: string;
}

export interface AtencionIniciada {
  message: string;
  tramite_id: string;
  transmision_id: string;
  nro_tramite: string;
  estado_tramite: string;
}

export interface CalculoPagoTributario {
  id: string;
  transmision_id: string;
  alicuota_id?: string;
  version_formula?: string;
  fecha_calculo?: string;
  total_pagar: string;
  vigente: boolean;
  estado: string;
  fecha_limite_pago?: string;
  puede_pagar?: boolean;
  recargos_pendientes?: boolean;
  base_imponible?: string;
  alicuota_aplicada?: string;
  tributo_omitido?: string;
  interes_aplicado?: string;
  intereses?: string;
  multa?: string;
  exencion?: string;
  pago_a_cuenta?: string;
  deuda_tributaria?: string;
  dias_mora?: number;
  parametros_aplicados?: Record<string, unknown>;
}

export interface PagoTributario {
  id: string;
  tramite_id: string;
  cuenta_bancaria_id: string;
  tipo_pago: "QR" | "TRANSFERENCIA" | "DEPOSITO" | "VENTANILLA" | "OTRO";
  monto: string;
  fecha: string;
  nro_comprobante: string | null;
  nro_transaccion: string | null;
  observacion: string | null;
  estado_pago: string;
  estado: string;
}

export interface CrearPagoTributario {
  tramite_id: string;
  cuenta_bancaria_id: string;
  tipo_pago: "QR" | "TRANSFERENCIA" | "DEPOSITO" | "VENTANILLA" | "OTRO";
  monto: string;
  fecha: string;
  nro_comprobante?: string;
  nro_transaccion?: string;
  observacion?: string;
}

export interface RequisitoAtencion {
  id: string;
  transmision_id: string;
  requisito_trib_id: string;
  requisito_trib_nombre?: string | null;
  requisito_trib_descripcion: string | null;
  entregado: boolean;
  estado_revision: "PENDIENTE" | "OBSERVADO" | "VERIFICADO";
  observaciones: string | null;
}

export interface AdjuntoTributario {
  id: string;
  transmision_id: string;
  requisito_entregado_id: string | null;
  nombre_origen: string;
  nombre_archivo: string;
  ruta: string;
  mime_type: string;
  tamanio: number | null;
  descripcion: string | null;
  orden: number;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface SujetoAtencion {
  id: string;
  transmision_id: string;
  persona_natural_id: string | null;
  persona_natural_nombre: string | null;
  persona_natural_documento?: string | null;
  persona_juridica_id: string | null;
  persona_juridica_razon_social: string | null;
  persona_juridica_documento?: string | null;
  rol: string;
  parentesco: string | null;
  /** Decimal del API: 1 representa 100 %. */
  participacion: string;
  estado: string;
}

export interface PaginaAtencion<T> {
  items: T[];
  pagination: { total: number; page: number; limit: number; totalPages: number };
}

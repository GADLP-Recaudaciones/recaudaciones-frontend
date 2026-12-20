export interface Transmision {
  id: string;
  tramite_id: string;
  subtipo_tramite_id: string;
  subtipo_tramite_nombre: string | null;
  inmueble_id: string | null;
  mueble_id: string | null;
  fecha_hecho_generador: string | null;
  fecha_liquidacion: string | null;
  superficie_trans: string | null;
  base_imponible_doc: string | null;
  base_imponible_dec: string | null;
  ufv_actual: string | null;
  ufv_hecho_generador: string | null;
  estado_transmision: string;
  archivo_pdf: string | null;
  estado_tramite: string;
  estado_pago?: string | null;
  observaciones: string | null;
  estado: string;
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
  fecha_creacion?: string | null;
  fecha_actualizacion?: string | null;
  tipo_tramite_id?: string | null;
  nro_tramite?: string | null;
  fecha_ingreso?: string | null;
  persona_natural_id?: string | null;
  persona_juridica_id?: string | null;
  persona_nombre?: string | null;
  persona_documento?: string | null;
  tipo_tramite_nombre?: string | null;
  bien_descripcion?: string | null;
  inmueble_datos?: {
    numero_inmueble: string;
    municipio_id: string | null;
    municipio_nombre?: string | null;
    provincia_id: string | null;
    provincia_nombre?: string | null;
    codigo_catastral: string | null;
    folio_real: string | null;
    direccion: string;
    latitud: string | null;
    longitud: string | null;
    superficie_transferida: string | null;
    localidad: string | null;
    zona: string | null;
    superficie_total: string;
    tipo_inmueble: string | null;
    valor_catastral: string | null;
    unidad_medida: string | null;
    ambito: string | null;
    gestion_catastro: number;
  } | null;
  mueble_datos?: {
    numero_mueble: string;
    tipo_bien: string;
    descripcion: string;
    matricula: string | null;
    marca: string | null;
    modelo: string | null;
    anio: number | null;
    placa: string | null;
    valor: string | null;
    detalle: Record<string, unknown> | null;
    eslora: string | null;
    material_construccion: string | null;
    potencia_motor: string | null;
    cilindrada: string | null;
    procedencia: string | null;
    tipo_casco: string | null;
    tipo_vehiculo: string | null;
  } | null;
}

export interface DatosBienTransmisionDto {
  inmueble_id: string | null;
  mueble_id: string | null;
  fecha_hecho_generador: string;
  fecha_liquidacion: string | null;
  superficie_trans: string | null;
  base_imponible_doc: string;
  base_imponible_dec: string | null;
  observaciones: string | null;
}

export interface PaginaTransmisiones {
  items: Transmision[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface VerificacionFormularioResponse {
  mensaje: "VERIFICADO";
  tipoFormulario: "FORMULARIO 01" | "FORMULARIO 02";
  titulo: string;
  fechaLiquidacion: string | null;
  numeroTramite: string;
  beneficiario: string;
  ci: string;
  telefono: string;

  // Información tributaria
  fechaHechoGenerador: string | null;
  baseImponibleDocumental: string | null;
  baseImponibleDeclarada: string | null;
  ufvActual: string | null;
  ufvHechoGenerador: string | null;
  superficieTransferencia: string | null;
  estadoTransmision: string | null;
  observaciones: string | null;

  // Bien
  bien: {
    tipo: "INMUEBLE" | "MUEBLE";

    // Inmueble
    numeroInmueble?: string | null;
    codigoCatastral?: string | null;
    superficieTotal?: string | null;
    superficieTransferida?: string | null;
    folioReal?: string | null;
    direccion?: string | null;
    localidad?: string | null;
    zona?: string | null;
    ambito?: string | null;
    tipoInmueble?: string | null;
    valorCatastral?: string | null;
    gestionCatastro?: number | null;

    // Mueble
    numeroMueble?: string | null;
    tipoBien?: string | null;
    descripcionMueble?: string | null;
    matricula?: string | null;
    placa?: string | null;
    marca?: string | null;
    modelo?: string | null;
    anio?: number | null;
    valorMueble?: string | null;
  };

  // Pago
  pago: {
    monto: string;
    moneda: string;
    fecha: string;
    referenciaPago: string;
    nroComprobante: string | null;
    nroTransaccion: string | null;
    tipoPago: string;
    estadoPago: string;
    fechaConfirmacion: string | null;
    nombrePagador: string | null;
  } | null;

  // Actuantes
  actuantes: Array<{
    rol: string;
    nombre: string;
    documento: string;
    participacion: string;
    parentesco: string | null;
  }>;
}

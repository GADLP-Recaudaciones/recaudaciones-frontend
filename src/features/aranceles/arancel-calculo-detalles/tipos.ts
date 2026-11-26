/**
 * Módulo: Aranceles / ArancelCalculoDetalle
 * Archivo: tipos.ts
 */

export interface ArancelCalculoDetalle {
  id: string;
  arancel_calculo_id: string;

  desde: string;
  hasta: string | null;

  porcentaje_base: string;
  monto_base: string;
  porcentaje_excedente: string;

  orden: number;
  estado: string;

  _created_at: Date;
  _updated_at: Date | null;
  _deleted_at: Date | null;

  _user_created: string | null;
  _user_update: string | null;
  _user_delete: string | null;
}

/** DTO para registrar un rango individual. */
export interface ArancelCalculoDetalleDto {
  arancel_calculo_id: string;
  desde: number;
  hasta?: number | null;
  porcentaje_base: number;
  monto_base: number;
  porcentaje_excedente: number;
}

/** DTO para registrar varios rangos. */
export interface ArancelCalculoDetalleVariosDto {
  arancel_calculo_id: string;
  detalles: ArancelCalculoDetalleVariosItemDto[];
}

export interface ArancelCalculoDetalleVariosItemDto {
  arancel_calculo_id: string;
  desde: number;
  hasta: number | null;
  porcentaje_base: number;
  monto_base: number;
  porcentaje_excedente: number;
}

export interface ArancelCalculoDetalleVariosDto {
  arancel_calculo_id: string;
  detalles: {
    arancel_calculo_id: string;
    desde: number;
    hasta: number | null;
    porcentaje_base: number;
    monto_base: number;
    porcentaje_excedente: number;
  }[];
}

/** DTO para actualizar un rango. */
export interface ActualizarArancelCalculoDetalleDto {
  desde?: number;
  hasta?: number | null;
  porcentaje_base?: number;
  monto_base?: number;
  porcentaje_excedente?: number;
}

export interface ArancelCalculoDetalleMessageResponse {
  message: string;
}

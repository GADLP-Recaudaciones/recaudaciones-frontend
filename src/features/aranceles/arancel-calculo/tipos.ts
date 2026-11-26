/**
 * Módulo: Aranceles / ArancelCalculo
 * Archivo: tipos.ts
 */

export interface ArancelCalculo {
  id: string;
  arancel_detalle_id: string;
  nombre: string;
  vigencia_desde: Date;
  vigencia_hasta: Date | null;
  estado: string;

  _created_at: Date;
  _updated_at: Date | null;
  _deleted_at: Date | null;

  _user_created: string;
  _user_update: string | null;
  _user_delete: string | null;
}

export interface ArancelCalculoDto {
  arancel_detalle_id: string;
  nombre: string;
  vigencia_desde: string;
  vigencia_hasta?: string | null;
}


export interface ArancelCalculoMessageResponse {
  message: string;
}

export interface CalcularArancelDto {
  arancel_detalle_id: string;
  monto_contrato: number;
}

export interface CalcularArancelResponse {
  monto_a_pagar: number;
}

export interface TieneConfiguracionResponse {
  permite_calculo: boolean;
}

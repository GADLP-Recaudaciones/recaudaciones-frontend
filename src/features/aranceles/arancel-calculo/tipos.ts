export type OrigenCalculo = "SISTEMA" | "USUARIO";

export type TipoCalculo =
  | "PROTOCOLIZACION"
  | "PORCENTAJE_INGRESOS"
  | "FACTOR_SALARIO_MINIMO"
  | "VALOR_ENTRE_FACTORES";

export interface ArancelCalculo {
  id: string;
  arancel_detalle_id: string;
  nombre: string;
  vigencia_desde: Date;
  vigencia_hasta: Date | null;
  origen_calculo: OrigenCalculo;
  tipo_calculo: TipoCalculo;
  configuracion: Record<string, unknown>;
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
  origen_calculo: OrigenCalculo;
  tipo_calculo: TipoCalculo;
  configuracion: Record<string, unknown>;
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
  tipo_calculo?: string;
  campo_input?: string;
  etiqueta_campo?: string;
  valor_referencia?: number;
}

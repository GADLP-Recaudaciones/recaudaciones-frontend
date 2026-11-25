/**
 * Módulo: Catálogos / CuentaBancaria
 * Archivo: tipos.ts
 */

export interface CuentaBancaria {
  id: string;
  banco_id: string;
  unidad_organizacional_id: string | null;
  unidad_organizacional_nombre: string | null;
  nro_cuenta: string;
  nombre_cuenta: string;
  tipo: string;
  estado: string;

  _created_at: Date;
  _updated_at: Date | null;
  _deleted_at: Date | null;

  _user_created: string | null;
  _user_update: string | null;
  _user_delete: string | null;
}

export interface CuentaBancariaDto {
  banco_id: string;
  unidad_organizacional_id: string;
  nro_cuenta: string;
  nombre_cuenta: string;
  tipo: string;
}

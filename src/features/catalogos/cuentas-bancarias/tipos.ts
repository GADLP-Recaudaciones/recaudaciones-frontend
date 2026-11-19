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
  responsable_creacion: string | null;
  responsable_actualizacion: string | null;
}

export interface CuentaBancariaDto {
  banco_id: string;
  unidad_organizacional_id?: string | null;
  nro_cuenta: string;
  nombre_cuenta: string;
  tipo: string;
}


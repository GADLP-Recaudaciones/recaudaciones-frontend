/**
 * Módulo: Aranceles / Utils
 * Archivo: calculadora-arancel.ts
 *
 * Cálculo del monto de un arancel variable según los rangos de la tabla
 * `arancel.arancel_rango`. Se mantiene puro para poder reutilizarlo en
 * trámites, liquidaciones y pruebas.
 */
export interface TramoArancel {
  desde: number;
  hasta: number | null;
  base_fija: number;
  porcentaje: number;
  excedente: number;
}

/** Busca el tramo que corresponde a un monto base. */
export function buscarTramo(
  montoBase: number,
  tramos: readonly TramoArancel[],
): TramoArancel | null {
  return (
    tramos.find(
      (tramo) =>
        montoBase >= tramo.desde &&
        (tramo.hasta === null || montoBase <= tramo.hasta),
    ) ?? null
  );
}

/**
 * Calcula el monto del arancel:
 * `base_fija + (monto_base - excedente) * porcentaje / 100`.
 *
 * @returns El monto calculado o `null` si no hay tramo aplicable.
 */
export function calcularMontoArancel(
  montoBase: number,
  tramos: readonly TramoArancel[],
): number | null {
  const tramo = buscarTramo(montoBase, tramos);
  if (!tramo) return null;

  const excedente = Math.max(0, montoBase - tramo.excedente);
  return tramo.base_fija + (excedente * tramo.porcentaje) / 100;
}

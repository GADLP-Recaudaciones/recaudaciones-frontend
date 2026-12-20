/**
 * Módulo: Aranceles / Cálculo
 * Archivo: tipos-calculo.ts
 *
 * Tipos exclusivos del diálogo de configuración de cálculo.
 * No dependen de shared/crud/tipos para evitar choques con validarFormulario.
 */

/** Objeto genérico usado dentro de una lista editable. */
export interface FilaListaCalculo {
  [clave: string]: ValorCalculo;
}

/** Valor admitido por el formulario de cálculo. */
export type ValorCalculo =
  | string
  | string[]
  | boolean
  | null
  | number
  | FilaListaCalculo[]
  | FilaListaCalculo;

/** Mapa de valores del formulario de cálculo. */
export type ValoresCalculo = Record<string, ValorCalculo>;

/** Tipo de control del diálogo de cálculo. */
export type TipoCampoCalculo =
  | "text"
  | "number"
  | "date"
  | "boolean"
  | "select"
  | "multiline"
  | "lista";

/** Opción de un select. */
export interface OpcionCalculo {
  valor: string;
  etiqueta: string;
}

/** Columna de una lista editable. */
export interface ColumnaCalculo {
  nombre: string;
  etiqueta: string;
  tipo: "number" | "text";
  requerido?: boolean;
  permiteNull?: boolean;
  ancho?: number;
  /** Paso del input numérico. Usa "any" para permitir decimales. */
  step?: number | "any";
}

/** Descripción de un campo del formulario de cálculo. */
export interface CampoCalculo {
  nombre: string;
  etiqueta: string;
  tipo?: TipoCampoCalculo;
  requerido?: boolean;
  soloLectura?: boolean;
  soloLecturaEnEdicion?: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
  step?: number | "any";
  opciones?: OpcionCalculo[];
  ayuda?: string;
  ancho?: 6 | 12;
  mostrarSi?: {
    campo: string;
    valor: ValorCalculo;
  };
  soloNumeros?: boolean;

  // Solo para tipo "lista"
  columnas?: ColumnaCalculo[];
  textoAgregar?: string;
  filaInicial?: FilaListaCalculo;
}

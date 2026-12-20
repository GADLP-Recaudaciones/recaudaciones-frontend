/**
 * Módulo: Común / CRUD
 * Archivo: tipos.ts
 *
 * Tipos compartidos por las pantallas de catálogos y aranceles. Permiten
 * describir formularios dinámicos con campos simples, selects, fechas,
 * números y booleanos sin escribir un diálogo distinto por entidad.
 */

/** Valor admitido por el formulario genérico. */
export type ValorFormulario = string | string[] | boolean | null | number;

/** Mapa de valores del formulario indexado por nombre de campo. */
export type ValoresFormulario = Record<string, ValorFormulario>;

/** Tipo de control que renderiza el diálogo. */
export type TipoCampo =
  | "text"
  | "email"
  | "tel"
  | "number"
  | "date"
  | "boolean"
  | "select"
  | "multiline";

/** Opción de un select. */
export interface OpcionSelect {
  valor: string;
  etiqueta: string;
}

/** Descripción de un campo del formulario. */
export interface CampoFormulario {
  nombre: string;
  etiqueta: string;
  tipo?: TipoCampo;
  requerido?: boolean;

  /** Presenta el campo como solo lectura cuando su valor es generado. */
  soloLectura?: boolean;

  maxLength?: number;
  min?: number;
  max?: number;
  step?: number;

  opciones?: OpcionSelect[];
  ayuda?: string;

  /** Ancho en la grilla: 12 = fila completa, 6 = media fila. */
  ancho?: 6 | 12;

  /** Muestra el campo solo cuando otro campo tiene el valor indicado. */
  mostrarSi?: {
    campo: string;
    valor: ValorFormulario;
  };

  /** Indica que las opciones se cargan desde un servicio externo. */
  opcionesDinamicas?: boolean;

  /** Permite buscar opciones mediante texto. */
  buscarOpciones?: boolean;

  /** Permite seleccionar varias opciones en un Autocomplete. */
  seleccionMultiple?: boolean;

  /** Muestra este campo únicamente al crear un registro. */
  soloCreacion?: boolean;

  /** Muestra este campo únicamente al editar un registro. */
  soloEdicion?: boolean;

  /** Texto mostrado mientras se buscan opciones. */
  placeholderBusqueda?: string;

  /** Ejecuta una búsqueda externa al presionar Enter. */
  buscarAlPresionarEnter?: boolean;

  /** Convierte el valor a mayúsculas mientras se escribe (solo texto). */
  mayusculas?: boolean;

  /**
   * Calcula el valor de este campo a partir de los demás.
   * Solo se aplica si el usuario no lo ha editado a mano.
   */
  derivar?: (valores: ValoresFormulario) => string;

  /**
   * Si es true, el valor derivado deja de recalcularse
   * cuando el usuario edita el campo manualmente.
   */
  noDerivarSiTocado?: boolean;

  /** Genera este valor automáticamente cuando cambia el campo indicado. */
  generarAlCambiar?: {
    campoOrigen: string;
    generar: (valor: string) => string;
  };
}

/** Permisos que gobiernan los botones de una tabla de recurso. */
export interface PermisosRecurso {
  crear: string;
  editar: string;
  estado?: string;
  activar?: string;
  desactivar?: string;
}

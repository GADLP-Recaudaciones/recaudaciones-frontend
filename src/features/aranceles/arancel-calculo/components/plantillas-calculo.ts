// features/.../arancel-calculo/plantillas-calculo.ts

import type { TipoCalculo } from "../tipos";
import type {
  CampoCalculo,
  ColumnaCalculo,
  FilaListaCalculo,
  ValorCalculo,
} from "../tipos-calculo";

export type { TipoCalculo };

export interface RangoEscalonado {
  desde: number;
  hasta: number | null;
  orden: number;
  monto_base: number;
  porcentaje_base: number;
  porcentaje_excedente: number;
}

export interface TramoValor {
  desde: number;
  hasta: number | null;
}

export interface ConfiguracionCalculo {
  TIPO: TipoCalculo;
  tipo: "sistema" | "usuario";
  calculo: Record<string, unknown>;
  version: number;
}

type JsonCalculo = {
  TIPO?: string;
  tipo?: string;
  calculo?: Record<string, unknown>;
  version?: number;
};

function normalizarJson(
  json: Record<string, unknown> | null | undefined,
): JsonCalculo {
  if (!json || typeof json !== "object") return {};
  return json as JsonCalculo;
}

function leerNumero(
  obj: Record<string, unknown> | undefined,
  clave: string,
  fallback: number,
): number {
  const valor = obj?.[clave];
  return typeof valor === "number" ? valor : fallback;
}

function leerString(
  obj: Record<string, unknown> | undefined,
  clave: string,
  fallback: string,
): string {
  const valor = obj?.[clave];
  return typeof valor === "string" ? valor : fallback;
}

function leerLista(
  obj: Record<string, unknown> | undefined,
  clave: string,
): FilaListaCalculo[] {
  const valor = obj?.[clave];

  if (typeof valor === "string") {
    try {
      const parsed: unknown = JSON.parse(valor);
      return Array.isArray(parsed) ? (parsed as FilaListaCalculo[]) : [];
    } catch {
      return [];
    }
  }

  if (!Array.isArray(valor)) return [];
  return valor as FilaListaCalculo[];
}

function comoRangosEscalonados(valor: ValorCalculo): RangoEscalonado[] {
  if (!Array.isArray(valor)) return [];
  return valor as unknown as RangoEscalonado[];
}

/**
 * Convierte string con coma o punto a número.
 * Acepta "4,1", "4.1", " 4.1 ", number, etc.
 */
function aNumero(valor: ValorCalculo, fallback = 0): number {
  if (typeof valor === "number") return valor;
  if (typeof valor !== "string") return fallback;
  const limpio = valor.trim().replace(",", ".");
  if (limpio === "") return fallback;
  const n = Number(limpio);
  return Number.isNaN(n) ? fallback : n;
}

/** Igual que aNumero pero devuelve null si el string está vacío. */
function aNumeroONull(valor: ValorCalculo): number | null {
  if (typeof valor === "number") return valor;
  if (typeof valor !== "string") return null;
  const limpio = valor.trim().replace(",", ".");
  if (limpio === "") return null;
  const n = Number(limpio);
  return Number.isNaN(n) ? null : n;
}

export interface PlantillaCalculo {
  tipo: TipoCalculo;
  descripcion: string;
  campos: CampoCalculo[];
  construirJson: (
    valores: Record<string, ValorCalculo>,
  ) => ConfiguracionCalculo;
  valoresInicialesDesdeJson?: (
    json: Record<string, unknown> | null | undefined,
  ) => Record<string, ValorCalculo>;
}

const OPCIONES_MONTO_CONTRATO: CampoCalculo["opciones"] = [
  { valor: "monto_contrato", etiqueta: "Monto contrato" },
];

const OPCIONES_INGRESOS: CampoCalculo["opciones"] = [
  {
    valor: "ingresos_estados_financieros",
    etiqueta: "Ingresos según Estados Financieros",
  },
];

const OPCIONES_VALOR_USUARIO: CampoCalculo["opciones"] = [
  { valor: "valor_input_usuario", etiqueta: "Valor ingresado por usuario" },
];

const COLUMNAS_PROTOCOLIZACION: ColumnaCalculo[] = [
  {
    nombre: "desde",
    etiqueta: "Desde",
    tipo: "number",
    requerido: true,
    step: "any",
  },
  {
    nombre: "hasta",
    etiqueta: "Hasta",
    tipo: "number",
    permiteNull: true,
    step: "any",
  },
  {
    nombre: "orden",
    etiqueta: "Orden",
    tipo: "number",
    requerido: true,
    step: 1,
  },
  {
    nombre: "monto_base",
    etiqueta: "Monto base",
    tipo: "number",
    requerido: true,
    step: "any",
  },
  {
    nombre: "porcentaje_base",
    etiqueta: "% Base",
    tipo: "number",
    requerido: true,
    step: "any",
  },
  {
    nombre: "porcentaje_excedente",
    etiqueta: "% Excedente",
    tipo: "number",
    requerido: true,
    step: "any",
  },
];

export const PLANTILLAS_CALCULO: Record<TipoCalculo, PlantillaCalculo> = {
  PROTOCOLIZACION: {
    tipo: "PROTOCOLIZACION",
    descripcion:
      "Cálculo escalonado por rangos (monto base + % base + % excedente)",
    campos: [
      {
        nombre: "campo_input",
        etiqueta: "Campo base",
        tipo: "select",
        requerido: true,
        opciones: OPCIONES_MONTO_CONTRATO,
      },
      {
        nombre: "rangos",
        etiqueta: "Rangos",
        tipo: "lista",
        requerido: true,
        columnas: COLUMNAS_PROTOCOLIZACION,
        textoAgregar: "Agregar rango",
        filaInicial: {
          desde: 0,
          hasta: 0,
          orden: 1,
          monto_base: 0,
          porcentaje_base: 0,
          porcentaje_excedente: 0,
        },
      },
    ],
    construirJson: (v) => ({
      TIPO: "PROTOCOLIZACION",
      tipo: "usuario",
      calculo: {
        rangos: comoRangosEscalonados(v.rangos).map((r) => ({
          desde: aNumero(r.desde),
          hasta: r.hasta === null ? null : aNumeroONull(r.hasta),
          orden: aNumero(r.orden),
          monto_base: aNumero(r.monto_base),
          porcentaje_base: aNumero(r.porcentaje_base),
          porcentaje_excedente: aNumero(r.porcentaje_excedente),
        })),
        campo_input: v.campo_input,
      },
      version: 1,
    }),
    valoresInicialesDesdeJson: (json) => {
      const data = normalizarJson(json);
      return {
        campo_input: leerString(data.calculo, "campo_input", "monto_contrato"),
        rangos: leerLista(data.calculo, "rangos"),
      };
    },
  },

  PORCENTAJE_INGRESOS: {
    tipo: "PORCENTAJE_INGRESOS",
    descripcion:
      "Porcentaje sobre un campo de ingreso (el campo se agrega después por el cliente)",
    campos: [
      {
        nombre: "porcentaje",
        etiqueta: "Porcentaje (%)",
        tipo: "number",
        requerido: true,
        step: "any",
      },
      {
        nombre: "campo_input",
        etiqueta: "Campo base",
        tipo: "select",
        requerido: true,
        opciones: OPCIONES_INGRESOS,
      },
    ],
    construirJson: (v) => ({
      TIPO: "PORCENTAJE_INGRESOS",
      tipo: "usuario",
      calculo: {
        porcentaje: aNumero(v.porcentaje),
        campo_input: v.campo_input,
      },
      version: 1,
    }),
    valoresInicialesDesdeJson: (json) => {
      const data = normalizarJson(json);
      return {
        porcentaje: leerNumero(data.calculo, "porcentaje", 0),
        campo_input: leerString(
          data.calculo,
          "campo_input",
          "ingresos_estados_financieros",
        ),
      };
    },
  },

  FACTOR_SALARIO_MINIMO: {
    tipo: "FACTOR_SALARIO_MINIMO",
    descripcion: "Factor multiplicado por el salario mínimo",
    campos: [
      {
        nombre: "factor",
        etiqueta: "Factor (cantidad de salarios mínimos)",
        tipo: "number",
        requerido: true,
        step: "any",
      },
      {
        nombre: "salario_minimo",
        etiqueta: "Salario mínimo vigente",
        tipo: "number",
        requerido: true,
        step: "any",
        ayuda:
          "Valor del salario mínimo que se usará para el cálculo (ej. 460.00)",
      },
    ],
    construirJson: (v) => ({
      TIPO: "FACTOR_SALARIO_MINIMO",
      tipo: "sistema",
      calculo: {
        factor: aNumero(v.factor),
        salario_minimo: aNumero(v.salario_minimo),
      },
      version: 1,
    }),
    valoresInicialesDesdeJson: (json) => {
      const data = normalizarJson(json);
      return {
        factor: leerNumero(data.calculo, "factor", 1),
        salario_minimo: leerNumero(data.calculo, "salario_minimo", 0),
      };
    },
  },

  VALOR_ENTRE_FACTORES: {
    tipo: "VALOR_ENTRE_FACTORES",
    descripcion:
      "Un solo tramo (desde–hasta). El usuario ingresa Z en caja y se valida si cae dentro del tramo.",
    campos: [
      {
        nombre: "campo_input",
        etiqueta: "Campo base",
        tipo: "select",
        requerido: true,
        opciones: OPCIONES_VALOR_USUARIO,
      },
      {
        nombre: "desde",
        etiqueta: "Desde",
        tipo: "number",
        requerido: true,
        step: "any",
      },
      {
        nombre: "hasta",
        etiqueta: "Hasta",
        tipo: "number",
        requerido: true,
        step: "any",
      },
    ],
    construirJson: (v) => ({
      TIPO: "VALOR_ENTRE_FACTORES",
      tipo: "sistema",
      calculo: {
        tramo: {
          desde: aNumero(v.desde),
          hasta: aNumero(v.hasta),
        } as TramoValor,
        campo_input: v.campo_input,
      },
      version: 1,
    }),
    valoresInicialesDesdeJson: (json) => {
      const data = normalizarJson(json);
      const tramo = (data.calculo?.tramo ?? {}) as Record<string, unknown>;
      return {
        campo_input: leerString(
          data.calculo,
          "campo_input",
          "valor_input_usuario",
        ),
        desde: leerNumero(tramo, "desde", 0),
        hasta: leerNumero(tramo, "hasta", 0),
      };
    },
  },
};

export const CAMPOS_BASE_CALCULO: CampoCalculo[] = [
  {
    nombre: "nombre",
    etiqueta: "Nombre de cálculo",
    requerido: true,
    maxLength: 150,
  },
  {
    nombre: "vigencia_desde",
    etiqueta: "Vigente desde",
    tipo: "date",
    requerido: true,
  },
  {
    nombre: "vigencia_hasta",
    etiqueta: "Vigente hasta",
    tipo: "date",
  },
  {
    nombre: "origen_calculo",
    etiqueta: "Origen del cálculo",
    tipo: "select",
    requerido: true,
    opciones: [
      { valor: "SISTEMA", etiqueta: "Sistema" },
      { valor: "USUARIO", etiqueta: "Usuario" },
    ],
  },
  {
    nombre: "tipo_calculo",
    etiqueta: "Tipo de cálculo",
    tipo: "select",
    requerido: true,
    opciones: (Object.keys(PLANTILLAS_CALCULO) as TipoCalculo[]).map((t) => ({
      valor: t,
      etiqueta: t,
    })),
  },
];

export function obtenerCamposCalculo(tipo: TipoCalculo): CampoCalculo[] {
  const plantilla = PLANTILLAS_CALCULO[tipo];
  return [...CAMPOS_BASE_CALCULO, ...plantilla.campos];
}

export function construirConfiguracion(
  tipo: TipoCalculo,
  valores: Record<string, ValorCalculo>,
): ConfiguracionCalculo {
  return PLANTILLAS_CALCULO[tipo].construirJson(valores);
}

export function valoresInicialesCalculo(
  tipo: TipoCalculo,
  json: Record<string, unknown> | null | undefined,
): Record<string, ValorCalculo> {
  return PLANTILLAS_CALCULO[tipo].valoresInicialesDesdeJson?.(json) ?? {};
}

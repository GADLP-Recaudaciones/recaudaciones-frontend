import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina } from "@/features/seguridad/comun/tipos";
import type {
  CalculoPagoTributario,
  CrearPagoTributario,
  PagoTributario,
} from "../tipos-wizard";

export type TipoTransmisionTributaria = "SUCESION" | "ENTRE_VIVOS";

export interface CalculoTributarioResultado {
  id?: string;
  transmision_id: string;
  alicuota_id: string;
  version_formula: string;
  parametros_aplicados: Record<string, unknown>;
  base_imponible: string;
  alicuota_aplicada: string;
  tributo_omitido: string;
  interes_aplicado: string;
  intereses: string;
  multa: string;
  exencion: string;
  pago_a_cuenta: string;
  deuda_tributaria: string;
  total_pagar: string;
  dias_mora: number;
  fecha_limite_pago: string;
  vigente: boolean;
  estado: string;
  puede_pagar?: boolean;
  recargos_pendientes?: boolean;
}

export type CalculoTributarioRegistrado = CalculoTributarioResultado & {
  id: string;
};

export function obtenerCalculoVigenteTributario(
  token: string,
  transmisionId: string,
) {
  return solicitar<Pagina<CalculoPagoTributario>>(
    "/tributaria/calculo-tributario",
    {
      token,
      query: {
        page: 1,
        limit: 100,
        status: "ACTIVO",
        transmision_id: transmisionId,
        sortBy: "fecha_calculo",
        sortOrder: "DESC",
      },
    },
  );
}

export function previsualizarTributaria(
  token: string,
  datos: {
    transmision_id: string;
    alicuota_id: string;
    tipo_transmision: TipoTransmisionTributaria;
    es_exencion?: boolean;
  },
) {
  return solicitar<CalculoTributarioResultado>(
    "/tributaria/calculo-tributario/previsualizar",
    {
      method: "POST",
      token,
      body: datos,
    },
  );
}

export function calcularTributaria(
  token: string,
  datos: {
    transmision_id: string;
    alicuota_id: string;
    tipo_transmision: TipoTransmisionTributaria;
    es_exencion?: boolean;
  },
) {
  return solicitar<CalculoTributarioRegistrado>(
    "/tributaria/calculo-tributario/calcular",
    {
      method: "POST",
      token,
      body: datos,
    },
  );
}

export function obtenerImpresionLiquidacionTributaria(
  token: string,
  transmisionId: string,
) {
  return solicitar<Blob>(
    `/tributaria/calculo-tributario/${encodeURIComponent(transmisionId)}/impresion`,
    {
      method: "GET",
      token,
    },
  );
}

export function obtenerFormularioDeclaracionTributaria(
  token: string,
  transmisionId: string,
) {
  return solicitar<{ html: string }>(
    `/tributaria/calculo-tributario/${encodeURIComponent(transmisionId)}/formulario`,
    { token },
  );
}

export function listarPagosTributarios(token: string, tramiteId: string) {
  return solicitar<Pagina<PagoTributario>>("/pagos", {
    token,
    query: { tramite_id: tramiteId, page: 1, limit: 10 },
  });
}

export function registrarPagoTributario(
  token: string,
  datos: CrearPagoTributario,
) {
  return solicitar<PagoTributario>("/pagos", {
    method: "POST",
    token,
    body: datos,
  });
}

export function simularConfirmacionPagoTributario(
  token: string,
  pagoId: string,
) {
  return solicitar<PagoTributario>(
    `/pagos/${encodeURIComponent(pagoId)}/simular-confirmacion-banco-union`,
    { method: "PATCH", token },
  );
}

export function obtenerFormularioDeclaracionPdf(
  token: string,
  transmisionId: string,
) {
  return solicitar<Blob>(
    `/tributaria/calculo-tributario/${encodeURIComponent(
      transmisionId,
    )}/formulario-declaracion`,
    {
      method: "GET",
      token,
    },
  );
}

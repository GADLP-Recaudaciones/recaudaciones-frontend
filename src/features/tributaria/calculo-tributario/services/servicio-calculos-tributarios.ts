import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type { Pagina, ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { CalculoTributario } from "../tipos";

export interface SimularCalculoTributarioDto {
  tipo_tramite_id: string;
  alicuota_id: string;
  fecha_hecho_generador: string;
  fecha_liquidacion: string;
  base_imponible_declarada: number;
  base_imponible_documental: number;
  tipo_transmision: "SUCESION" | "ENTRE_VIVOS";
  tipo_contribuyente: "NATURAL" | "JURIDICA";
  pago_a_cuenta: number;
  sancion_conducta: number;
}

export interface SimulacionCalculoTributario {
  tipo_tramite_id: string;
  alicuota_id: string;
  parametros_aplicados: Record<string, unknown>;
  base_imponible: string;
  base_actualizada: string;
  mantenimiento_valor: string;
  tributo_actualizado: string;
  alicuota_aplicada: string;
  tributo_omitido: string;
  interes_aplicado: string;
  intereses_4: string;
  intereses_6: string;
  intereses_10: string;
  intereses: string;
  multa: string;
  multa_ufv: string;
  sancion_conducta: string;
  exencion: string;
  pago_a_cuenta: string;
  total_bruto: string;
  deuda_tributaria: string;
  total_pagar: string;
  dias_mora: number;
  fecha_limite_pago: string;
  vigente: boolean;
  puede_pagar: boolean;
  recargos_pendientes: boolean;
}

export function simularCalculoTributario(token: string, datos: SimularCalculoTributarioDto) {
  return solicitar<SimulacionCalculoTributario>("/tributaria/calculo-tributario/simular", {
    token,
    query: {
      tipo_tramite_id: datos.tipo_tramite_id,
      alicuota_id: datos.alicuota_id,
      fecha_hecho_generador: datos.fecha_hecho_generador,
      fecha_liquidacion: datos.fecha_liquidacion,
      base_imponible_declarada: datos.base_imponible_declarada,
      base_imponible_documental: datos.base_imponible_documental,
      tipo_transmision: datos.tipo_transmision,
      tipo_contribuyente: datos.tipo_contribuyente,
      pago_a_cuenta: datos.pago_a_cuenta,
      sancion_conducta: datos.sancion_conducta,
    },
  });
}

export function listarCalculosTributarios(token: string, parametros: ParametrosListado) {
  return solicitar<Pagina<CalculoTributario>>("/tributaria/calculo-tributario", {
    token,
    query: {
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 10,
      status: parametros.status ?? "TODOS",
      sortBy: parametros.sortBy ?? "fecha_calculo",
      sortOrder: parametros.sortOrder ?? "DESC",
    },
  });
}

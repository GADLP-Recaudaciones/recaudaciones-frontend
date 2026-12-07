"use server";

import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type {
  ParametrosListado,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";
import {
  ejecutarAccionConDato,
  ejecutarAccion,
  ejecutarLectura,
} from "@/features/seguridad/auth/services/accion-protegida";
import type {
  AdjuntoVut,
  ConceptoLiquidacionVut,
  LiquidacionVut,
  LineaLiquidacionVut,
  RespuestaCrearTramite,
  ResultadoAtencionVut,
  ResultadoAtencionesVut,
  ResultadoConceptosLiquidacionVut,
  ResultadoLiquidacionVut,
  Tramite,
} from "./tipos";
import {
  actualizarRequisitoEntregado,
  avanzarTramiteVut,
  crearNuevaLiquidacionVut,
  crearTramite,
  generarLiquidacionVut,
  listarConceptosLiquidacionVut,
  listarTramitesVut,
  obtenerAtencionVut,
  obtenerAtencionesVut,
  obtenerLiquidacionVut,
  subirAdjunto,
} from "./services/servicio-tramites";
import {
  listarArancelesGeneralesAction as listarArancelesGeneralesCatalogo,
  obtenerArancelGeneralPorIdAction as obtenerArancelGeneralCatalogo,
} from "@/features/aranceles/arancel-general/acciones";
import { listarArancelesDetalleAction as listarDetallesCatalogo } from "@/features/aranceles/detalles/acciones";
import type {
  ResultadoAranceles,
  ResultadoArancelSeleccionado,
  ResultadoDetallesArancel,
} from "./tipos";
import {
  listarPagoVut,
  listarPagosPorTramiteVut,
  registrarPagoVut,
  simularConfirmacionPagoVut,
  type CrearPagoVut,
  type PagoVut,
} from "./services/servicio-pago-vut";
import {
  crearPersonaTramite,
  obtenerResumenPersonasTramite,
  type ResumenPersonasTramite,
} from "./services/servicio-tramite-persona";

export async function listarTramitesVutAction(
  params: ParametrosListado,
): Promise<ResultadoListado<Tramite>> {
  const r = await ejecutarLectura(PERMISOS.tramiteVer, ({ token }) =>
    listarTramitesVut(token, params),
  );
  return r.ok
    ? { ok: true, pagina: r.datos }
    : { ok: false, mensaje: r.mensaje };
}

export async function obtenerAtencionVutAction(
  id: string,
  ingresoId?: string,
): Promise<ResultadoAtencionVut> {
  const resultado = await ejecutarLectura(PERMISOS.tramiteVer, ({ token }) =>
    obtenerAtencionVut(token, id, ingresoId),
  );
  return resultado.ok
    ? { ok: true, atencion: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function obtenerLiquidacionVutAction(
  ingresoId: string,
): Promise<ResultadoLiquidacionVut> {
  const r = await ejecutarLectura(PERMISOS.tramiteVer, ({ token }) =>
    obtenerLiquidacionVut(token, ingresoId),
  );
  return r.ok
    ? { ok: true, liquidacion: r.datos }
    : { ok: false, mensaje: r.mensaje };
}

export async function listarConceptosLiquidacionVutAction(
  ingresoId: string,
  grupo?: string,
): Promise<ResultadoConceptosLiquidacionVut> {
  const r = await ejecutarLectura(PERMISOS.arancelDetalleVer, ({ token }) =>
    listarConceptosLiquidacionVut(token, ingresoId, grupo),
  );

  if (!r.ok) {
    return { ok: false, mensaje: r.mensaje };
  }

  return {
    ok: true,
    conceptos: r.datos.detalles,
  };
}

export async function generarLiquidacionVutAction(
  ingresoId: string,
  conceptos: Pick<
    LineaLiquidacionVut,
    | "arancel_detalle_id"
    | "cantidad"
    | "monto_base"
    | "precio_unitario"
    | "sub_total"
    | "codigo_certificado"
  >[],
): Promise<
  | { ok: true; liquidacion: LiquidacionVut; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const r = await ejecutarAccionConDato(
    PERMISOS.tramiteEditar,
    async ({ token }) => {
      const liquidacion = await generarLiquidacionVut(
        token,
        ingresoId,
        conceptos,
      );
      return {
        dato: liquidacion,
        mensaje: "La liquidación se generó correctamente.",
      };
    },
    [RUTAS.tramiteVutExpedientes],
  );
  return r.ok
    ? { ok: true, liquidacion: r.dato, mensaje: r.mensaje }
    : { ok: false, mensaje: r.mensaje };
}

export async function avanzarTramiteVutAction(
  tramiteId: string,
  estado: "LIQUIDACION" | "CONCLUIDO" | "FINALIZADO",
) {
  return ejecutarAccion(
    PERMISOS.tramiteEditar,
    async ({ token }) => {
      const tramite = await avanzarTramiteVut(token, tramiteId, estado);
      if (tramite.estado_tramite === "FINALIZADO")
        return "El trámite se finalizó definitivamente.";
      if (tramite.estado_tramite === "CONCLUIDO")
        return "La atención se concluyó correctamente.";
      return "El trámite avanzó a liquidación.";
    },
    [RUTAS.tramiteVutExpedientes],
  );
}

export async function obtenerPagoVutAction(
  tramiteId: string,
  ingresoId?: string,
  recuperarUltimoPagoConfirmado = false,
): Promise<
  { ok: true; pago: PagoVut | null } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(PERMISOS.pagoVer, ({ token }) =>
    listarPagoVut(token, tramiteId, 100, ingresoId),
  );
  if (!resultado.ok) return { ok: false, mensaje: resultado.mensaje };
  const pagoDelIngreso = resultado.datos.items.find(
    (pago) => pago.estado_pago === "PAGADO",
  );
  if (pagoDelIngreso || !recuperarUltimoPagoConfirmado) {
    return {
      ok: true,
      pago: pagoDelIngreso ?? resultado.datos.items[0] ?? null,
    };
  }

  // La tabla pago se relaciona con tramite_id, no con ingreso/liquidación.
  // Cuando el trámite ya está en FINALIZACION, el último pago PAGADO del
  // trámite es el que disparó ese avance, aunque el filtro temporal del ciclo
  // no lo haya recuperado.
  const pagosTramite = await ejecutarLectura(PERMISOS.pagoVer, ({ token }) =>
    listarPagosPorTramiteVut(token, tramiteId),
  );
  if (!pagosTramite.ok) return { ok: false, mensaje: pagosTramite.mensaje };
  const ultimoPagoConfirmado = pagosTramite.datos
    .filter((pago) => pago.estado_pago === "PAGADO")
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )[0];
  return {
    ok: true,
    pago: ultimoPagoConfirmado ?? resultado.datos.items[0] ?? null,
  };
}

export async function crearNuevaLiquidacionVutAction(
  tramiteId: string,
  arancelDetalleId: string,
) {
  if (!tramiteId || !arancelDetalleId)
    return { ok: false as const, mensaje: "Seleccione un arancel adicional." };
  const r = await ejecutarAccionConDato(
    PERMISOS.tramiteEditar,
    async ({ token }) => {
      const ingreso = await crearNuevaLiquidacionVut(
        token,
        tramiteId,
        arancelDetalleId,
      );
      return {
        dato: ingreso,
        mensaje: "Se inició la nueva liquidación del trámite.",
      };
    },
    [RUTAS.tramiteVutExpedientes],
  );
  return r.ok
    ? { ok: true as const, ingreso: r.dato, mensaje: r.mensaje }
    : { ok: false as const, mensaje: r.mensaje };
}

export async function registrarPagoVutAction(
  datos: CrearPagoVut,
): Promise<{ ok: true; pago: PagoVut } | { ok: false; mensaje: string }> {
  const resultado = await ejecutarAccionConDato(
    PERMISOS.pagoGestionar,
    async ({ token }) => {
      const pago = await registrarPagoVut(token, datos);
      return { dato: pago, mensaje: "El pago se registró correctamente." };
    },
    [RUTAS.tramiteVutExpedientes],
  );
  return resultado.ok
    ? { ok: true, pago: resultado.dato }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function simularConfirmacionPagoVutAction(
  pagoId: string,
): Promise<
  { ok: true; pago: PagoVut; mensaje: string } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarAccionConDato(
    PERMISOS.pagoGestionar,
    async ({ token }) => {
      const pago = await simularConfirmacionPagoVut(token, pagoId);
      return {
        dato: pago,
        mensaje:
          "El estado del pago cambió a PAGADO en modo demo. No se realizó ninguna transacción bancaria real.",
      };
    },
    [RUTAS.tramiteVutExpedientes],
  );
  return resultado.ok
    ? { ok: true, pago: resultado.dato, mensaje: resultado.mensaje }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function actualizarRequisitoEntregadoAction(
  id: string,
  datos: {
    estado_revision?: "PENDIENTE" | "OBSERVADO" | "VERIFICADO";
    observacion?: string | null;
  },
) {
  return ejecutarAccion(
    PERMISOS.tramiteEditar,
    async ({ token }) => {
      const resultado = await actualizarRequisitoEntregado(token, id, datos);
      return resultado.message || "Requisito actualizado correctamente.";
    },
    [RUTAS.tramiteVutExpedientes],
  );
}

export async function subirAdjuntoAction(
  formData: FormData,
): Promise<
  | { ok: true; adjunto: AdjuntoVut; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const requisitoId = formData.get("requisito_entregado_id");
  const archivo = formData.get("archivo");
  if (
    typeof requisitoId !== "string" ||
    !requisitoId ||
    typeof File === "undefined" ||
    !(archivo instanceof File)
  ) {
    return {
      ok: false,
      mensaje: "Seleccione un archivo válido para este requisito.",
    };
  }
  const r = await ejecutarAccionConDato(
    PERMISOS.tramiteEditar,
    async ({ token }) => {
      const adjunto = await subirAdjunto(token, formData);
      return { dato: adjunto, mensaje: "Adjunto subido correctamente." };
    },
    [RUTAS.tramiteVutExpedientes],
  );
  return r.ok
    ? { ok: true, adjunto: r.dato, mensaje: r.mensaje }
    : { ok: false, mensaje: r.mensaje };
}

export async function listarArancelesVutAction(): Promise<ResultadoAranceles> {
  const resultado = await listarArancelesGeneralesCatalogo({
    page: 1,
    limit: 100,
    status: "ACTIVO",
    sortOrder: "ASC",
  });
  return resultado.ok
    ? { ok: true, opciones: resultado.pagina.items }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function obtenerArancelVutAction(
  id: string,
): Promise<ResultadoArancelSeleccionado> {
  const resultado = await obtenerArancelGeneralCatalogo(id);
  return resultado.ok
    ? { ok: true, arancel: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function listarDetallesArancelVutAction(
  arancelGeneralId: string,
): Promise<ResultadoDetallesArancel> {
  if (!arancelGeneralId) return { ok: true, opciones: [] };
  const resultado = await listarDetallesCatalogo(
    { page: 1, limit: 100, status: "ACTIVO", sortOrder: "ASC", search: "" },
    { grupo: "REQUISITOS", arancel_general_id: arancelGeneralId },
  );
  return resultado.ok
    ? { ok: true, opciones: resultado.pagina.items }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearTramiteAction(data: {
  tipo_tramite_id: string;
  arancel_detalle_id: string;
  persona_natural_id?: string;
  persona_juridica_id?: string;
  fecha_ingreso: string;
  observaciones?: string;
  /** Personas naturales que actúan como representantes o solicitantes adicionales. */
  representantes_naturales_ids?: string[];
}): Promise<RespuestaCrearTramite> {
  if (
    !data.tipo_tramite_id ||
    !data.arancel_detalle_id ||
    (!data.persona_natural_id && !data.persona_juridica_id)
  ) {
    return {
      ok: false,
      mensaje:
        "Seleccione el tipo de atención, el servicio y una persona solicitante.",
    };
  }
  const representantes = [...new Set(data.representantes_naturales_ids ?? [])];
  if (
    data.persona_natural_id &&
    representantes.includes(data.persona_natural_id)
  ) {
    return {
      ok: false,
      mensaje:
        "El titular no puede repetirse como representante o solicitante adicional.",
    };
  }
  const r = await ejecutarAccionConDato(
    PERMISOS.tramiteCrear,
    async ({ token }) => {
      const tramite = await crearTramite(token, {
        tipo_tramite_id: data.tipo_tramite_id,
        arancel_detalle_id: data.arancel_detalle_id,
        persona_natural_id: data.persona_natural_id,
        persona_juridica_id: data.persona_juridica_id,
        fecha_ingreso: data.fecha_ingreso,
        observaciones: data.observaciones,
      });
      // Registro en tramite.tramite_persona: titular.
      await crearPersonaTramite(token, tramite.id, {
        persona_natural_id: data.persona_natural_id ?? undefined,
        persona_juridica_id: data.persona_juridica_id ?? undefined,
        titular: true,
      });
      // Registrar a cada representante o solicitante natural como persona vinculada no titular.
      for (const representanteId of representantes) {
        await crearPersonaTramite(token, tramite.id, {
          persona_natural_id: representanteId,
          titular: false,
        });
      }
      return {
        dato: {
          id: tramite.id,
          nro_tramite: tramite.nro_tramite,
          ingreso_tramite_id: tramite.ingreso_tramite_id ?? "",
        },
        mensaje: "La atención VUT y su trámite se registraron correctamente.",
      };
    },
    [RUTAS.tramiteVutExpedientes],
  );
  return r.ok
    ? { ok: true, tramite: r.dato }
    : { ok: false, mensaje: r.mensaje };
}
export type ResultadoResumenPersonasTramite =
  | { ok: true; resumen: ResumenPersonasTramite }
  | { ok: false; mensaje: string };

export async function obtenerResumenPersonasTramiteAction(
  tramiteId: string,
): Promise<ResultadoResumenPersonasTramite> {
  const r = await ejecutarLectura(PERMISOS.tramiteVer, ({ token }) =>
    obtenerResumenPersonasTramite(token, tramiteId),
  );
  return r.ok
    ? { ok: true, resumen: r.datos }
    : { ok: false, mensaje: r.mensaje };
}
export type ResultadoPagosTramite =
  | { ok: true; pagos: PagoVut[] }
  | { ok: false; mensaje: string };

export async function listarPagosTramiteVutAction(
  tramiteId: string,
): Promise<ResultadoPagosTramite> {
  const r = await ejecutarLectura(PERMISOS.pagoVer, ({ token }) =>
    listarPagoVut(token, tramiteId),
  );
  return r.ok
    ? { ok: true, pagos: r.datos.items }
    : { ok: false, mensaje: r.mensaje };
}
export async function listarAtencionesVutAction(
  tramiteId: string,
): Promise<ResultadoAtencionesVut> {
  const r = await ejecutarLectura(PERMISOS.tramiteVer, ({ token }) =>
    obtenerAtencionesVut(token, tramiteId),
  );
  return r.ok
    ? { ok: true, datos: r.datos }
    : { ok: false, mensaje: r.mensaje };
}
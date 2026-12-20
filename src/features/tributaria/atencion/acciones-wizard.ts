"use server";

import { ejecutarAccion, ejecutarAccionConDato, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { ResultadoAccion } from "@/features/seguridad/comun/tipos";
import type { AdjuntoTributario, AtencionIniciada, CalculoPagoTributario, CrearPagoTributario, IniciarAtencionTributariaDto, PagoTributario, RequisitoAtencion, SujetoAtencion } from "./tipos-wizard";
import {
  actualizarParticipanteAtencion,
  actualizarRequisitoAtencion,
  listarAdjuntosTributarios,
  agregarParticipanteAtencion,
  iniciarAtencionTributaria,
  listarParticipantesAtencion,
  listarRequisitosAtencion,
  quitarParticipanteAtencion,
  subirAdjuntoTributario,
} from "./services/servicio-wizard";
import {
  calcularTributaria,
  obtenerImpresionLiquidacionTributaria,
  listarPagosTributarios,
  obtenerCalculoVigenteTributario,
  previsualizarTributaria,
  registrarPagoTributario,
  simularConfirmacionPagoTributario,
} from "./services/servicio-pago-tributario";
import type { CalculoTributarioRegistrado, CalculoTributarioResultado, TipoTransmisionTributaria } from "./services/servicio-pago-tributario";

export async function iniciarAtencionTributariaAction(datos: IniciarAtencionTributariaDto): Promise<
  | { ok: true; atencion: AtencionIniciada; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarAccionConDato(PERMISOS.tramiteCrear, async ({ token }) => {
    const atencion = await iniciarAtencionTributaria(token, datos);
    return { dato: atencion, mensaje: atencion.message || "Atención tributaria iniciada." };
  }, ["/tributaria/transmision", "/tributaria/atencion"]);
  return resultado.ok
    ? { ok: true, atencion: resultado.dato, mensaje: resultado.mensaje }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function listarRequisitosAtencionAction(id: string): Promise<
  | { ok: true; requisitos: RequisitoAtencion[] }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(PERMISOS.requisitoVer, ({ token }) => listarRequisitosAtencion(token, id));
  return resultado.ok ? { ok: true, requisitos: resultado.datos.items } : { ok: false, mensaje: resultado.mensaje };
}

export async function guardarRequisitoAtencionAction(
  id: string,
  estado_revision: RequisitoAtencion["estado_revision"],
  observaciones: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(PERMISOS.requisitoGestionar, async ({ token }) => {
    const resultado = await actualizarRequisitoAtencion(token, id, { estado_revision, observaciones: observaciones.trim() || null });
    return resultado.message || "Documento actualizado.";
  }, ["/tributaria/atencion"]);
}

export async function listarAdjuntosTributariosAction(transmisionId: string): Promise<
  | { ok: true; adjuntos: AdjuntoTributario[] }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(PERMISOS.tramiteVer, ({ token }) =>
    listarAdjuntosTributarios(token, transmisionId),
  );
  return resultado.ok
    ? { ok: true, adjuntos: resultado.datos.items }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function subirAdjuntoTributarioAction(formData: FormData): Promise<
  | { ok: true; adjunto: AdjuntoTributario; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const requisitoId = formData.get("requisito_entregado_id");
  const archivo = formData.get("archivo");
  if (typeof requisitoId !== "string" || !requisitoId || typeof File === "undefined" || !(archivo instanceof File)) {
    return { ok: false, mensaje: "Seleccione un archivo válido para este requisito." };
  }
  const resultado = await ejecutarAccionConDato(PERMISOS.tramiteEditar, async ({ token }) => {
    const adjunto = await subirAdjuntoTributario(token, formData);
    return { dato: adjunto, mensaje: adjunto.message || "Adjunto subido correctamente." };
  }, ["/tributaria/atencion"]);
  return resultado.ok
    ? { ok: true, adjunto: resultado.dato, mensaje: resultado.mensaje }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function listarParticipantesAtencionAction(id: string): Promise<
  | { ok: true; participantes: SujetoAtencion[] }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(PERMISOS.tramiteVer, ({ token }) => listarParticipantesAtencion(token, id));
  return resultado.ok ? { ok: true, participantes: resultado.datos.items } : { ok: false, mensaje: resultado.mensaje };
}

export async function agregarParticipanteAtencionAction(datos: {
  transmision_id: string;
  persona_natural_id?: string;
  persona_juridica_id?: string;
  rol: string;
  parentesco?: string;
  participacion: string;
}): Promise<ResultadoAccion> {
  return ejecutarAccion(PERMISOS.tramiteCrear, async ({ token }) => {
    const resultado = await agregarParticipanteAtencion(token, datos);
    return resultado.message || "Participante registrado.";
  }, ["/tributaria/atencion"]);
}

export async function actualizarParticipanteAtencionAction(
  id: string,
  datos: { participacion?: string; parentesco?: string },
): Promise<ResultadoAccion> {
  return ejecutarAccion(PERMISOS.tramiteEditar, async ({ token }) => {
    const resultado = await actualizarParticipanteAtencion(token, id, datos);
    return resultado.message || "Participante actualizado.";
  }, ["/tributaria/atencion"]);
}

export async function quitarParticipanteAtencionAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(PERMISOS.tramiteEditar, async ({ token }) => {
    const resultado = await quitarParticipanteAtencion(token, id);
    return resultado.message || "Participante retirado.";
  }, ["/tributaria/atencion"]);
}

export async function obtenerCalculoVigenteTributarioAction(transmisionId: string): Promise<
  | { ok: true; calculo: CalculoPagoTributario | null }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(PERMISOS.transmisionVer, ({ token }) =>
    obtenerCalculoVigenteTributario(token, transmisionId),
  );
  if (!resultado.ok) return { ok: false, mensaje: resultado.mensaje };
  const calculo = resultado.datos.items.find((item) => item.estado === "ACTIVO") ?? null;
  return { ok: true, calculo };
}

export async function calcularTributariaAction(datos: {
  transmision_id: string;
  alicuota_id: string;
  tipo_transmision: TipoTransmisionTributaria;
}): Promise<
  | { ok: true; calculo: CalculoTributarioRegistrado; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarAccionConDato(PERMISOS.tramiteEditar, async ({ token }) => {
    const calculo = await calcularTributaria(token, datos);
    return {
      dato: calculo,
      mensaje: calculo.recargos_pendientes
        ? "Tributo base calculado. El plazo venció; los recargos están pendientes y el pago queda bloqueado."
        : "Liquidación calculada correctamente.",
    };
  }, ["/tributaria/calculo-tributario", "/tributaria/atencion"]);
  return resultado.ok
    ? { ok: true, calculo: resultado.dato, mensaje: resultado.mensaje }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function previsualizarTributariaAction(datos: {
  transmision_id: string;
  alicuota_id: string;
  tipo_transmision: TipoTransmisionTributaria;
}): Promise<
  | { ok: true; calculo: CalculoTributarioResultado; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(PERMISOS.transmisionVer, async ({ token }) =>
    previsualizarTributaria(token, datos),
  );
  return resultado.ok
    ? { ok: true, calculo: resultado.datos, mensaje: "Vista previa calculada. Aún no se registró la liquidación." }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function obtenerImpresionLiquidacionTributariaAction(transmisionId: string): Promise<
  | { ok: true; pdfBase64: string }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(PERMISOS.transmisionVer, ({ token }) =>
    obtenerImpresionLiquidacionTributaria(token, transmisionId),
  );
  return resultado.ok
    ? { ok: true, pdfBase64: Buffer.from(await resultado.datos.arrayBuffer()).toString("base64") }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function obtenerPagoTributarioAction(tramiteId: string): Promise<
  | { ok: true; pago: PagoTributario | null }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(PERMISOS.pagoVer, ({ token }) =>
    listarPagosTributarios(token, tramiteId),
  );
  return resultado.ok
    ? { ok: true, pago: resultado.datos.items[0] ?? null }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function registrarPagoTributarioAction(datos: CrearPagoTributario): Promise<
  | { ok: true; pago: PagoTributario }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarAccionConDato(PERMISOS.pagoGestionar, async ({ token }) => {
    const pago = await registrarPagoTributario(token, datos);
    return { dato: pago, mensaje: "El pago se registró correctamente." };
  }, ["/tributaria/atencion"]);
  return resultado.ok
    ? { ok: true, pago: resultado.dato }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function simularConfirmacionPagoTributarioAction(pagoId: string): Promise<
  | { ok: true; pago: PagoTributario; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarAccionConDato(PERMISOS.pagoGestionar, async ({ token }) => {
    const pago = await simularConfirmacionPagoTributario(token, pagoId);
    return {
      dato: pago,
      mensaje: "El estado del pago cambió a PAGADO en modo demo. No se realizó ninguna transacción bancaria real.",
    };
  }, ["/tributaria/atencion"]);
  return resultado.ok
    ? { ok: true, pago: resultado.dato, mensaje: resultado.mensaje }
    : { ok: false, mensaje: resultado.mensaje };
}

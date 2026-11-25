'use server';

import { PERMISOS, RUTAS } from '@/features/seguridad/comun/constantes';
import type { ParametrosListado, ResultadoListado } from '@/features/seguridad/comun/tipos';
import { ejecutarAccionConDato, ejecutarAccion, ejecutarLectura } from '@/features/seguridad/auth/services/accion-protegida';
import type { AdjuntoVut, ConceptoLiquidacionVut, LiquidacionVut, LineaLiquidacionVut, RespuestaCrearTramite, ResultadoAtencionVut, ResultadoConceptosLiquidacionVut, ResultadoLiquidacionVut, ResultadoTiposTramite, Tramite } from './tipos';
import { actualizarRequisitoEntregado, avanzarTramiteVut, crearTipoTramite, crearTramite, generarLiquidacionVut, listarConceptosLiquidacionVut, listarTiposTramite, listarTramites, obtenerAtencionVut, obtenerLiquidacionVut, subirAdjunto } from './services/servicio-tramites';
import { listarArancelesGeneralesAction as listarArancelesGeneralesCatalogo, obtenerArancelGeneralPorIdAction as obtenerArancelGeneralCatalogo } from '@/features/aranceles/arancel-general/acciones';
import { listarArancelesDetalleAction as listarDetallesCatalogo } from '@/features/aranceles/detalles/acciones';
import type { ResultadoAranceles, ResultadoArancelSeleccionado, ResultadoDetallesArancel } from './tipos';
import { listarPagoVut, registrarPagoVut, simularConfirmacionPagoVut, type CrearPagoVut, type PagoVut } from './services/servicio-pago-vut';

export async function listarTramitesAction(params: ParametrosListado): Promise<ResultadoListado<Tramite>> {
  const r = await ejecutarLectura(PERMISOS.tramiteVer, ({ token }) => listarTramites(token, params));
  return r.ok ? { ok: true, pagina: r.datos } : { ok: false, mensaje: r.mensaje };
}

export async function obtenerAtencionVutAction(id: string): Promise<ResultadoAtencionVut> {
  const resultado = await ejecutarLectura(PERMISOS.tramiteVer, ({ token }) => obtenerAtencionVut(token, id));
  return resultado.ok ? { ok: true, atencion: resultado.datos } : { ok: false, mensaje: resultado.mensaje };
}

export async function obtenerLiquidacionVutAction(ingresoId: string): Promise<ResultadoLiquidacionVut> {
  const r = await ejecutarLectura(PERMISOS.tramiteVer, ({ token }) => obtenerLiquidacionVut(token, ingresoId));
  return r.ok ? { ok: true, liquidacion: r.datos } : { ok: false, mensaje: r.mensaje };
}

export async function listarConceptosLiquidacionVutAction(ingresoId: string): Promise<ResultadoConceptosLiquidacionVut> {
  const r = await ejecutarLectura(PERMISOS.arancelDetalleVer, ({ token }) => listarConceptosLiquidacionVut(token, ingresoId));
  return r.ok ? { ok: true, conceptos: r.datos as ConceptoLiquidacionVut[] } : { ok: false, mensaje: r.mensaje };
}

export async function generarLiquidacionVutAction(ingresoId: string, conceptos: Pick<LineaLiquidacionVut, 'arancel_detalle_id' | 'cantidad'>[]): Promise<
  | { ok: true; liquidacion: LiquidacionVut; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const r = await ejecutarAccionConDato(PERMISOS.tramiteEditar, async ({ token }) => {
    const liquidacion = await generarLiquidacionVut(token, ingresoId, conceptos);
    return { dato: liquidacion, mensaje: 'La liquidación se generó correctamente.' };
  }, [RUTAS.tramiteVutExpedientes]);
  return r.ok ? { ok: true, liquidacion: r.dato, mensaje: r.mensaje } : { ok: false, mensaje: r.mensaje };
}

export async function avanzarTramiteVutAction(
  tramiteId: string,
  estado: 'LIQUIDACION' | 'CONCLUIDO',
) {
  return ejecutarAccion(PERMISOS.tramiteEditar, async ({ token }) => {
    const tramite = await avanzarTramiteVut(token, tramiteId, estado);
    return tramite.estado_tramite === 'CONCLUIDO'
      ? 'El trámite se finalizó correctamente.'
      : 'El trámite avanzó a liquidación.';
  }, [RUTAS.tramiteVutExpedientes]);
}

export async function obtenerPagoVutAction(tramiteId: string): Promise<
  | { ok: true; pago: PagoVut | null }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(PERMISOS.pagoVer, ({ token }) =>
    listarPagoVut(token, tramiteId),
  );
  return resultado.ok
    ? { ok: true, pago: resultado.datos.items[0] ?? null }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function registrarPagoVutAction(datos: CrearPagoVut): Promise<
  | { ok: true; pago: PagoVut }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarAccionConDato(PERMISOS.pagoGestionar, async ({ token }) => {
    const pago = await registrarPagoVut(token, datos);
    return { dato: pago, mensaje: 'El pago se registró correctamente.' };
  }, [RUTAS.tramiteVutExpedientes]);
  return resultado.ok
    ? { ok: true, pago: resultado.dato }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function simularConfirmacionPagoVutAction(pagoId: string): Promise<
  | { ok: true; pago: PagoVut; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarAccionConDato(PERMISOS.pagoGestionar, async ({ token }) => {
    const pago = await simularConfirmacionPagoVut(token, pagoId);
    return { dato: pago, mensaje: 'El estado del pago cambió a PAGADO en modo demo. No se realizó ninguna transacción bancaria real.' };
  }, [RUTAS.tramiteVutExpedientes]);
  return resultado.ok
    ? { ok: true, pago: resultado.dato, mensaje: resultado.mensaje }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function actualizarRequisitoEntregadoAction(
  id: string,
  datos: { estado_revision?: 'PENDIENTE' | 'OBSERVADO' | 'VERIFICADO'; observacion?: string | null },
) {
  return ejecutarAccion(PERMISOS.tramiteEditar, async ({ token }) => {
    const resultado = await actualizarRequisitoEntregado(token, id, datos);
    return resultado.message || 'Requisito actualizado correctamente.';
  }, [RUTAS.tramiteVutExpedientes]);
}

export async function subirAdjuntoAction(formData: FormData): Promise<
  | { ok: true; adjunto: AdjuntoVut; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const requisitoId = formData.get('requisito_entregado_id');
  const archivo = formData.get('archivo');
  if (typeof requisitoId !== 'string' || !requisitoId || typeof File === 'undefined' || !(archivo instanceof File)) {
    return { ok: false, mensaje: 'Seleccione un archivo válido para este requisito.' };
  }
  const r = await ejecutarAccionConDato(PERMISOS.tramiteEditar, async ({ token }) => {
    const adjunto = await subirAdjunto(token, formData);
    return { dato: adjunto, mensaje: 'Adjunto subido correctamente.' };
  }, [RUTAS.tramiteVutExpedientes]);
  return r.ok ? { ok: true, adjunto: r.dato, mensaje: r.mensaje } : { ok: false, mensaje: r.mensaje };
}

export async function listarTiposTramiteAction(): Promise<ResultadoTiposTramite> {
  const r = await ejecutarLectura(PERMISOS.tipoTramiteVer, ({ token }) => listarTiposTramite(token));
  return r.ok ? { ok: true, tipos: r.datos } : { ok: false, mensaje: r.mensaje };
}

export async function listarArancelesVutAction(): Promise<ResultadoAranceles> {
  const resultado = await listarArancelesGeneralesCatalogo({ page: 1, limit: 100, status: 'ACTIVO', sortOrder: 'ASC' });
  return resultado.ok ? { ok: true, opciones: resultado.pagina.items } : { ok: false, mensaje: resultado.mensaje };
}

export async function obtenerArancelVutAction(id: string): Promise<ResultadoArancelSeleccionado> {
  const resultado = await obtenerArancelGeneralCatalogo(id);
  return resultado.ok ? { ok: true, arancel: resultado.datos } : { ok: false, mensaje: resultado.mensaje };
}

export async function listarDetallesArancelVutAction(): Promise<ResultadoDetallesArancel> {
  const resultado = await listarDetallesCatalogo({ page: 1, limit: 100, status: 'ACTIVO', sortOrder: 'ASC' });
  return resultado.ok ? { ok: true, opciones: resultado.pagina.items } : { ok: false, mensaje: resultado.mensaje };
}

export async function crearTipoTramiteAction(data: { nombre: string; descripcion?: string }) {
  const nombre = data.nombre.trim();
  if (!nombre) return { ok: false as const, mensaje: 'El nombre del tipo de trámite es obligatorio.' };
  return ejecutarAccion(PERMISOS.tipoTramiteCrear, async ({ token }) => {
    const tipo = await crearTipoTramite(token, { nombre, descripcion: data.descripcion?.trim() || undefined });
    return `Tipo de trámite ${tipo.nombre} registrado correctamente.`;
  }, [RUTAS.tramiteVutTipos]);
}

export async function crearTramiteAction(data: {
  tipo_tramite_id: string;
  arancel_detalle_id: string;
  persona_natural_id?: string;
  persona_juridica_id?: string;
  fecha_ingreso: string;
  observaciones?: string;
}): Promise<RespuestaCrearTramite> {
  if (!data.tipo_tramite_id || !data.arancel_detalle_id || (!data.persona_natural_id && !data.persona_juridica_id)) {
    return { ok: false, mensaje: 'Seleccione el tipo de atención, el servicio y una persona solicitante.' };
  }
  const r = await ejecutarAccionConDato(PERMISOS.tramiteCrear, async ({ token }) => {
    const tramite = await crearTramite(token, data);
    return { dato: { id: tramite.id, nro_tramite: tramite.nro_tramite, ingreso_tramite_id: tramite.ingreso_tramite_id ?? '' }, mensaje: 'La atención VUT y su trámite se registraron correctamente.' };
  }, [RUTAS.tramiteVutExpedientes]);
  return r.ok ? { ok: true, tramite: r.dato } : { ok: false, mensaje: r.mensaje };
}

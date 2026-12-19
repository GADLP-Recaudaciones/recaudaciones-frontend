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
  ArancelDetalleOpcionItem,
  TramiteEdicionResponse,
  actualizarRequisitoEntregado,
  actualizarTramiteCompleto,
  avanzarTramiteVut,
  crearNuevaLiquidacionVut,
  crearTramite,
  generarLiquidacionVut,
  listarArancelesValores,
  listarConceptosLiquidacionVut,
  listarTramitesVut,
  obtenerAtencionVut,
  obtenerAtencionesVut,
  obtenerDisponiblesNuevaLiquidacion,
  obtenerHijosPorPadreTA,
  obtenerLiquidacionVut,
  obtenerTramiteParaEdicion,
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
import { ArancelesGeneralesPorUnidadesResponse } from "../aranceles/arancel-general/tipos";
import { listarArancelesGeneralesPorUnidades } from "../aranceles/arancel-general/services/servicio-aranceles-generales";
import { ResultadoTiposTramite } from "../tramites/tipos";
import { listarTiposTramitePorUnidad } from "../tramites/services/servicio-tramites";
import { UnidadUsuarioResponse } from "../seguridad/usuarios/tipos";
import { obtenerUnidadesDeUsuario } from "../seguridad/usuarios/services/servicio-usuarios";
import {
  buscarPersonaJuridicaPorNit,
  crearPersonaJuridica,
} from "../catalogos/personas-juridicas/services/servicio-personas-juridicas";
import { PersonaJuridicaDto } from "../catalogos/personas-juridicas/tipos";
import { personaJuridicaSchema } from "../catalogos/personas-juridicas/schemas/persona-juridica.schema";
import {
  buscarPersonaNaturalPorDocumento,
  crearPersonaNatural,
} from "../catalogos/personas-naturales/services/servicio-personas-naturales";
import { PersonaNaturalDto } from "../catalogos/personas-naturales/tipos";
import { personaNaturalAtencionSchema } from "../catalogos/personas-naturales/schemas/persona-natural.schema";
import {
  listarArancelesDetalle,
  obtenerHijosPorPadre,
} from "../aranceles/detalles/services/servicio-detalles";
import {
  CalcularArancelDto,
  CalcularArancelResponse,
  TieneConfiguracionResponse,
} from "../aranceles/arancel-calculo/tipos";
import {
  calcularArancel,
  calcularSwitchArancel,
  CalcularSwitchInput,
  CalcularSwitchResponse,
  tieneConfiguracionArancel,
} from "../aranceles/arancel-calculo/services/servicio-aranceles-calculo";
import { listarCuentasBancarias } from "../catalogos/cuentas-bancarias/services/servicio-cuentas-bancarias";
import { CuentaBancaria } from "../catalogos/cuentas-bancarias/tipos";
import {
  ArancelDetalleRelacionItem,
  TipoRelacionArancel,
} from "../aranceles/detalles/tipos";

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

export async function listarDetallesArancelVutActionTA(
  arancelGeneralId: string,
): Promise<ResultadoDetallesArancel> {
  if (!arancelGeneralId) {
    return { ok: true, opciones: [] };
  }

  const resultado = await ejecutarLectura(
    PERMISOS.tramiteArancelArancelDetalleVer,
    ({ token }) =>
      listarArancelesDetalle(
        token,
        {
          page: 1,
          limit: 100,
          status: "ACTIVO",
          sortOrder: "ASC",
          search: "",
        },
        "REQUISITOS",
        undefined,
        undefined,
        undefined,
        arancelGeneralId,
      ),
  );

  return resultado.ok
    ? { ok: true, opciones: resultado.datos.items }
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

/**
 * ACCIONES NETAS PARA TRAMITES DE ARANCELES
 */

export async function listarArancelesGeneralesPorUnidadesActionTA(
  unidadesIds: string[],
): Promise<
  | {
      ok: true;
      aranceles: ArancelesGeneralesPorUnidadesResponse;
    }
  | {
      ok: false;
      mensaje: string;
    }
> {
  if (!unidadesIds.length) {
    return {
      ok: true,
      aranceles: [],
    };
  }

  const resultado = await ejecutarLectura(
    PERMISOS.tramiteArancelArancelGeneralVer,
    ({ token }) => listarArancelesGeneralesPorUnidades(token, unidadesIds),
  );

  return resultado.ok
    ? {
        ok: true,
        aranceles: resultado.datos,
      }
    : {
        ok: false,
        mensaje: resultado.mensaje,
      };
}

export async function listarTiposTramitePorUnidadActionTA(
  unidadesIds: string | string[],
): Promise<ResultadoTiposTramite> {
  const result = await ejecutarLectura(
    PERMISOS.tramiteArancelTipoTramiteVer,
    ({ token }) => listarTiposTramitePorUnidad(token, unidadesIds),
  );

  return result.ok
    ? { ok: true, tipos: result.datos }
    : { ok: false, mensaje: result.mensaje };
}

export async function obtenerMisUnidadesActionTA(): Promise<
  | { ok: true; unidades: UnidadUsuarioResponse[] }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.tramiteArancelUsuarioVer,
    ({ token, contexto }) =>
      obtenerUnidadesDeUsuario(token, contexto.usuario.id),
  );

  return resultado.ok
    ? { ok: true, unidades: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function buscarPersonaJuridicaParaAtencionActionTA(nit: string) {
  const resultado = await ejecutarLectura(
    PERMISOS.tramiteArancelPersonaJuridicaVer,
    ({ token }) => buscarPersonaJuridicaPorNit(token, nit),
  );
  return resultado.ok
    ? { ok: true as const, persona: resultado.datos.persona }
    : { ok: false as const, mensaje: resultado.mensaje };
}

/** Registra desde atención y devuelve el identificador para asociarlo al trámite. */
export async function registrarPersonaJuridicaParaAtencionActionTA(
  datos: PersonaJuridicaDto,
) {
  const datosParaValidar = {
    ...datos,
    telefono: datos.telefono ?? "",
    email: datos.email ?? "",
    domicilio: datos.domicilio ?? "",
  };
  const validacion = personaJuridicaSchema.safeParse(datosParaValidar);
  if (!validacion.success) {
    return {
      ok: false as const,
      mensaje:
        validacion.error.issues[0]?.message ??
        "Revise los datos obligatorios de la persona jurídica.",
    };
  }
  const datosApi: PersonaJuridicaDto = {
    ...validacion.data,
    telefono: validacion.data.telefono || null,
    email: validacion.data.email || null,
    domicilio: validacion.data.domicilio || null,
  };
  const resultado = await ejecutarAccionConDato(
    PERMISOS.tramiteArancelPersonaJuridicaCrear,
    async ({ token }) => {
      const creada = await crearPersonaJuridica(token, datosApi);
      return { dato: creada.id, mensaje: creada.message };
    },
    [RUTAS.catalogoPersonasJuridicas],
  );
  return resultado.ok
    ? { ok: true as const, id: resultado.dato, mensaje: resultado.mensaje }
    : resultado;
}

export async function buscarPersonaNaturalParaAtencionActionTA(criterio: {
  tipo_documento?: string;
  numero_documento?: string;
  complemento?: string;
  expedido?: string;
  fecha_nacimiento?: string;
  nombres?: string;
  apellido_paterno?: string;
  apellido_materno?: string;
}) {
  const resultado = await ejecutarLectura(
    PERMISOS.tramiteArancelPersonaNaturalVer,
    ({ token }) => buscarPersonaNaturalPorDocumento(token, criterio),
  );

  return resultado.ok
    ? { ok: true as const, personas: resultado.datos.persona }
    : { ok: false as const, mensaje: resultado.mensaje };
}
/** Registra desde atención y devuelve el identificador para asociarlo al trámite. */
export async function registrarPersonaNaturalParaAtencionActionTA(
  datos: PersonaNaturalDto,
) {
  // El picker envía null para los opcionales vacíos, mientras que el schema de
  // formulario valida strings. Normalizamos antes de validar para que esos
  // opcionales no bloqueen un registro con todos los campos requeridos.
  const datosParaValidar = {
    ...datos,
    complemento: datos.complemento ?? "",
    expedido: datos.expedido ?? "",
    apellido_paterno: datos.apellido_paterno ?? "",
    apellido_materno: datos.apellido_materno ?? "",
    apellido_casada: datos.apellido_casada ?? "",
    fecha_nacimiento: datos.fecha_nacimiento ?? "",
    telefono: datos.telefono ?? "",
    email: datos.email ?? "",
    domicilio: datos.domicilio ?? "",
  };
  const validacion = personaNaturalAtencionSchema.safeParse(datosParaValidar);
  if (!validacion.success) {
    return {
      ok: false as const,
      mensaje:
        validacion.error.issues[0]?.message ??
        "Revise los datos obligatorios de la persona.",
    };
  }
  const datosApi: PersonaNaturalDto = {
    ...validacion.data,
    complemento: validacion.data.complemento || "",
    expedido: validacion.data.expedido || "",
    apellido_materno: validacion.data.apellido_materno || null,
    apellido_casada: validacion.data.apellido_casada || null,
    fecha_nacimiento: validacion.data.fecha_nacimiento || null,
    telefono: validacion.data.telefono || null,
    email: validacion.data.email || null,
    domicilio: validacion.data.domicilio || null,
  };
  const resultado = await ejecutarAccionConDato(
    PERMISOS.tramiteArancelPersonaNaturalCrear,
    async ({ token }) => {
      const creada = await crearPersonaNatural(token, datosApi);
      return { dato: creada.id, mensaje: creada.message };
    },
    [RUTAS.catalogoPersonasNaturales],
  );
  return resultado.ok
    ? { ok: true as const, id: resultado.dato, mensaje: resultado.mensaje }
    : resultado;
}

export async function crearTramiteActionTA(data: {
  tipo_tramite_id: string;
  arancel_detalle_id: string;
  persona_natural_id?: string;
  persona_juridica_id?: string;
  fecha_ingreso: string;
  observaciones?: string;
  representantes_naturales_ids?: string[];
  titulares_adicionales?: {
    id: string;
    tipo: "NATURAL" | "JURIDICA";
  }[];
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
    PERMISOS.tramiteArancelTramiteCrear,
    async ({ token }) => {
      // crearTramite ya NO recibe FKs de persona.
      const tramite = await crearTramite(token, {
        tipo_tramite_id: data.tipo_tramite_id,
        arancel_detalle_id: data.arancel_detalle_id,
        fecha_ingreso: data.fecha_ingreso,
        observaciones: data.observaciones,
      });
      // Titular vía tramite_persona.
      await crearPersonaTramite(token, tramite.id, {
        persona_natural_id: data.persona_natural_id ?? undefined,
        persona_juridica_id: data.persona_juridica_id ?? undefined,
        titular: true,
      });
      // Titulares adicionales: ahora pueden ser naturales o jurídicas.
      const titularesAdicionales = data.titulares_adicionales ?? [];
      for (const titular of titularesAdicionales) {
        if (titular.tipo === "NATURAL") {
          await crearPersonaTramite(token, tramite.id, {
            persona_natural_id: titular.id,
            titular: true,
          });
        } else {
          await crearPersonaTramite(token, tramite.id, {
            persona_juridica_id: titular.id,
            titular: true,
          });
        }
      }

      // Representantes no titulares.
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

export async function actualizarRequisitoEntregadoActionTA(
  id: string,
  datos: {
    estado_revision?: "PENDIENTE" | "OBSERVADO" | "VERIFICADO";
    observacion?: string | null;
  },
) {
  return ejecutarAccion(
    PERMISOS.tramiteArancelTramiteEditar,
    async ({ token }) => {
      const resultado = await actualizarRequisitoEntregado(token, id, datos);
      return resultado.message || "Requisito actualizado correctamente.";
    },
    [RUTAS.tramiteVutExpedientes],
  );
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

export async function avanzarTramiteVutActionTA(
  tramiteId: string,
  estado: "LIQUIDACION" | "CONCLUIDO" | "FINALIZADO",
) {
  return ejecutarAccion(
    PERMISOS.tramiteArancelTramiteEditar,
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

export async function subirAdjuntoActionTA(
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
    PERMISOS.tramiteArancelTramiteEditar,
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

export async function obtenerAtencionVutActionTA(
  id: string,
  ingresoId?: string,
): Promise<ResultadoAtencionVut> {
  const resultado = await ejecutarLectura(
    PERMISOS.tramiteArancelTramiteVer,
    ({ token }) => obtenerAtencionVut(token, id, ingresoId),
  );
  return resultado.ok
    ? { ok: true, atencion: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function listarConceptosLiquidacionVutActionTA(
  ingresoId: string,
  grupo?: string,
): Promise<ResultadoConceptosLiquidacionVut> {
  const r = await ejecutarLectura(
    PERMISOS.tramiteArancelArancelDetalleVer,
    ({ token }) => listarConceptosLiquidacionVut(token, ingresoId, grupo),
  );

  if (!r.ok) {
    return { ok: false, mensaje: r.mensaje };
  }

  return {
    ok: true,
    conceptos: r.datos.detalles,
  };
}

export async function obtenerLiquidacionVutActionTA(
  ingresoId: string,
): Promise<ResultadoLiquidacionVut> {
  const r = await ejecutarLectura(
    PERMISOS.tramiteArancelTipoTramiteVer,
    ({ token }) => obtenerLiquidacionVut(token, ingresoId),
  );
  return r.ok
    ? { ok: true, liquidacion: r.datos }
    : { ok: false, mensaje: r.mensaje };
}

export async function generarLiquidacionVutActionTA(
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
    PERMISOS.tramiteArancelTramiteEditar,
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

export async function calcularArancelActionTA(
  datos: CalcularArancelDto,
): Promise<
  { ok: true; datos: CalcularArancelResponse } | { ok: false; mensaje: string }
> {
  return ejecutarLectura(
    PERMISOS.tramiteArancelArancelCalculoVer,
    ({ token }) => calcularArancel(token, datos),
  ).then((resultado) =>
    resultado.ok
      ? { ok: true as const, datos: resultado.datos }
      : { ok: false as const, mensaje: resultado.mensaje },
  );
}

export async function tieneConfiguracionArancelActionTA(
  arancelDetalleId: string,
): Promise<
  | { ok: true; datos: TieneConfiguracionResponse }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.tramiteArancelArancelCalculoVer,
    ({ token }) => tieneConfiguracionArancel(token, arancelDetalleId),
  );

  return resultado.ok
    ? { ok: true, datos: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function obtenerPagoVutActionTA(
  tramiteId: string,
  ingresoId?: string,
  recuperarUltimoPagoConfirmado = false,
): Promise<
  { ok: true; pago: PagoVut | null } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.tramiteArancelPagoVer,
    ({ token }) => listarPagoVut(token, tramiteId, 100, ingresoId),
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
  const pagosTramite = await ejecutarLectura(
    PERMISOS.tramiteArancelPagoVer,
    ({ token }) => listarPagosPorTramiteVut(token, tramiteId),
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

export async function registrarPagoVutActionTA(
  datos: CrearPagoVut,
): Promise<{ ok: true; pago: PagoVut } | { ok: false; mensaje: string }> {
  const resultado = await ejecutarAccionConDato(
    PERMISOS.tramiteArancelPagoCrear,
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

export async function simularConfirmacionPagoVutActionTA(
  pagoId: string,
): Promise<
  { ok: true; pago: PagoVut; mensaje: string } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarAccionConDato(
    PERMISOS.tramiteArancelPagoCrear,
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

export async function listarCuentasBancariasActionTA(
  parametros: ParametrosListado & { tramite_id?: string },
): Promise<ResultadoListado<CuentaBancaria>> {
  // Forzamos a que si no viene un estado específico, traiga "TODOS"
  const parametrosSeguros = {
    ...parametros,
    status: parametros.status || "TODOS",
  };

  const resultado = await ejecutarLectura(
    PERMISOS.tramiteArancelCuentaBancariaVer,
    ({ token }) => listarCuentasBancarias(token, parametrosSeguros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function obtenerDisponiblesNuevaLiquidacionActionTA(
  tramiteId: string,
): Promise<
  | {
      ok: true;
      disponibles: number;
      puedeNuevaLiquidacion: boolean;
    }
  | { ok: false; mensaje: string }
> {
  const r = await ejecutarLectura(
    PERMISOS.tramiteArancelTramiteVer,
    ({ token }) => obtenerDisponiblesNuevaLiquidacion(token, tramiteId),
  );
  return r.ok
    ? {
        ok: true,
        disponibles: r.datos.disponibles,
        puedeNuevaLiquidacion: r.datos.puede_nueva_liquidacion,
      }
    : { ok: false, mensaje: r.mensaje };
}

export async function crearNuevaLiquidacionVutActionTA(
  tramiteId: string,
  arancelDetalleId: string,
) {
  if (!tramiteId || !arancelDetalleId)
    return { ok: false as const, mensaje: "Seleccione un arancel adicional." };
  const r = await ejecutarAccionConDato(
    PERMISOS.tramiteArancelTramiteEditar,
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

export async function listarTramitesVutActionTA(
  params: ParametrosListado,
): Promise<ResultadoListado<Tramite>> {
  const r = await ejecutarLectura(
    PERMISOS.tramiteArancelTramiteVer,
    ({ token }) => listarTramitesVut(token, params),
  );
  return r.ok
    ? { ok: true, pagina: r.datos }
    : { ok: false, mensaje: r.mensaje };
}

export async function obtenerHijosPorPadreActionTA(
  padreId: string,
  tipoRelacion?: TipoRelacionArancel,
  tramiteId?: string,
): Promise<
  | { ok: true; datos: ArancelDetalleOpcionItem[] }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.tramiteArancelArancelDetalleVer,
    ({ token }) =>
      obtenerHijosPorPadreTA(token, padreId, tipoRelacion, tramiteId),
  );

  return resultado.ok
    ? { ok: true, datos: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function listarAtencionesVutActionTA(
  tramiteId: string,
): Promise<ResultadoAtencionesVut> {
  const r = await ejecutarLectura(
    PERMISOS.tramiteArancelTramiteVer,
    ({ token }) => obtenerAtencionesVut(token, tramiteId),
  );
  return r.ok
    ? { ok: true, datos: r.datos }
    : { ok: false, mensaje: r.mensaje };
}

export async function obtenerResumenPersonasTramiteActionTA(
  tramiteId: string,
): Promise<ResultadoResumenPersonasTramite> {
  const r = await ejecutarLectura(
    PERMISOS.tramiteArancelTramiteVer,
    ({ token }) => obtenerResumenPersonasTramite(token, tramiteId),
  );
  return r.ok
    ? { ok: true, resumen: r.datos }
    : { ok: false, mensaje: r.mensaje };
}

export async function actualizarTramiteCompletoActionTA(data: {
  tramite_id: string;
  tipo_tramite_id: string;
  arancel_general_id?: string | null;
  arancel_detalle_id: string;
  fecha_ingreso: string;
  observaciones?: string;
  persona_natural_id?: string;
  persona_juridica_id?: string;
  representantes_naturales_ids?: string[];
  titulares_adicionales?: {
    id: string;
    tipo: "NATURAL" | "JURIDICA";
  }[];
}): Promise<RespuestaCrearTramite> {
  if (
    !data.tramite_id ||
    !data.tipo_tramite_id ||
    !data.arancel_detalle_id ||
    (!data.persona_natural_id && !data.persona_juridica_id)
  ) {
    return {
      ok: false,
      mensaje: "Complete el tipo, el servicio y el titular.",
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
    PERMISOS.tramiteArancelTramiteEditar,
    async ({ token }) => {
      const tramite = await actualizarTramiteCompleto(token, data.tramite_id, {
        tipo_tramite_id: data.tipo_tramite_id,
        arancel_general_id: data.arancel_general_id ?? null,
        arancel_detalle_id: data.arancel_detalle_id,
        fecha_ingreso: data.fecha_ingreso,
        observaciones: data.observaciones,
        titular: {
          persona_natural_id: data.persona_natural_id ?? null,
          persona_juridica_id: data.persona_juridica_id ?? null,
        },
        representantes,
        titulares_adicionales: (data.titulares_adicionales ?? []).map(
          (t) => t.id,
        ),
      });
      return {
        dato: {
          id: tramite.id,
          nro_tramite: tramite.nro_tramite,
          ingreso_tramite_id: tramite.ingreso_tramite_id ?? "",
        },
        mensaje: "El trámite se actualizó correctamente.",
      };
    },
    [RUTAS.tramiteVutExpedientes],
  );
  return r.ok
    ? { ok: true, tramite: r.dato }
    : { ok: false, mensaje: r.mensaje };
}

export type ResultadoTramiteEdicion =
  | { ok: true; tramite: TramiteEdicionResponse }
  | { ok: false; mensaje: string };

export async function obtenerTramiteParaEdicionActionTA(
  tramiteId: string,
): Promise<ResultadoTramiteEdicion> {
  const r = await ejecutarLectura(
    PERMISOS.tramiteArancelTramiteVer,
    ({ token }) => obtenerTramiteParaEdicion(token, tramiteId),
  );
  return r.ok
    ? { ok: true, tramite: r.datos }
    : { ok: false, mensaje: r.mensaje };
}
export async function inactivarAdjuntoVutActionTA(id: string) {
  return ejecutarAccion(
    PERMISOS.tramiteArancelTramiteEditar,
    async ({ token }) => {
      // Usamos el cliente de seguridad para hacer el PATCH al endpoint de estado
      const { solicitar } = await import("@/lib/http/cliente-seguridad");
      const res = await solicitar<{ message: string }>(
        `/tramite-vut/adjuntos/${encodeURIComponent(id)}/estado`,
        { method: "PATCH", token },
      );
      return res.message || "Documento eliminado correctamente.";
    },
    [RUTAS.tramiteVutExpedientes],
  );
}
export async function listarArancelesValoresActionTA(
  busqueda?: string,
): Promise<ResultadoConceptosLiquidacionVut> {
  const r = await ejecutarLectura(
    PERMISOS.tramiteArancelArancelDetalleVer,
    ({ token }) => listarArancelesValores(token, busqueda),
  );

  if (!r.ok) {
    return { ok: false, mensaje: r.mensaje };
  }

  return {
    ok: true,
    conceptos: r.datos.detalles,
  };
}

export async function calcularSwitchArancelActionTA(params: {
  arancel_detalle_id: string;
  input: CalcularSwitchInput;
}): Promise<
  { ok: true; datos: CalcularSwitchResponse } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.tramiteArancelArancelCalculoVer,
    ({ token }) =>
      calcularSwitchArancel(token, params.arancel_detalle_id, params.input),
  );

  return resultado.ok
    ? { ok: true, datos: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

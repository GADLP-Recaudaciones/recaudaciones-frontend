"use server";

import {
  ejecutarAccion,
  ejecutarAccionConDato,
  ejecutarLectura,
} from "@/features/seguridad/auth/services/accion-protegida";
import {
  listarSubtiposTramiteAtencion,
  listarTiposTramiteAtencion,
} from "./services/servicio-opciones-atencion";
import {
  ResultadoOpciones,
  SubtipoTramiteAtencion,
  TipoTramiteAtencion,
} from "./tipos-api";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { personaJuridicaSchema } from "@/features/catalogos/personas-juridicas/schemas/persona-juridica.schema";
import { PersonaJuridicaDto } from "@/features/catalogos/personas-juridicas/tipos";
import {
  buscarPersonaJuridicaPorNit,
  crearPersonaJuridica,
} from "@/features/catalogos/personas-juridicas/services/servicio-personas-juridicas";
import {
  buscarPersonaNaturalPorDocumento,
  crearPersonaNatural,
} from "@/features/catalogos/personas-naturales/services/servicio-personas-naturales";
import { PersonaNaturalDto } from "@/features/catalogos/personas-naturales/tipos";
import { personaNaturalAtencionSchema } from "@/features/catalogos/personas-naturales/schemas/persona-natural.schema";
import {
  actualizarDatosBienTransmision,
  guardarPasoTransmision,
  obtenerTransmision,
  Transmision,
} from "../transmision/services/servicio-transmisiones";
import {
  ParametrosListado,
  ResultadoAccion,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";
import {
  AdjuntoTributario,
  AtencionIniciada,
  CalculoPagoTributario,
  CrearPagoTributario,
  IniciarAtencionTributariaDto,
  PagoTributario,
  RequisitoAtencion,
  SujetoAtencion,
} from "./tipos-wizard";
import {
  actualizarParticipanteAtencion,
  actualizarRequisitoAtencion,
  agregarParticipanteAtencion,
  iniciarAtencionTributaria,
  listarAdjuntosTributarios,
  listarParticipantesAtencion,
  listarRequisitosAtencion,
  quitarParticipanteAtencion,
  subirAdjuntoTributario,
} from "./services/servicio-wizard";
import {
  calcularTributaria,
  CalculoTributarioRegistrado,
  CalculoTributarioResultado,
  listarPagosTributarios,
  obtenerCalculoVigenteTributario,
  obtenerImpresionLiquidacionTributaria,
  obtenerFormularioDeclaracionTributaria,
  previsualizarTributaria,
  registrarPagoTributario,
  simularConfirmacionPagoTributario,
  TipoTransmisionTributaria,
  obtenerFormularioDeclaracionPdf,
} from "./services/servicio-pago-tributario";
import { inmuebleSchema } from "../inmueble/schemas/inmueble.schema";
import { validarFormulario } from "@/features/shared/schemas/zod";
import {
  actualizarInmueble,
  crearInmueble,
  listarInmuebles,
} from "../inmueble/services/servicio-inmuebles";
import { numero, texto } from "@/features/shared/schemas/campos";
import { InmuebleDto } from "../inmueble/tipos";
import {
  actualizarMueble,
  crearMueble,
  listarMuebles,
} from "../mueble/services/servicio-muebles";
import { muebleSchema } from "../mueble/schemas/mueble.schema";
import { MuebleDto } from "../mueble/tipos";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { DatosBienTransmisionDto } from "../transmision/tipos";
import { listarAlicuotas } from "../alicuota/services/servicio-alicuotas";
import { AlicuotaTributaria } from "../alicuota/tipos";
import { listarCuentasBancarias } from "@/features/catalogos/cuentas-bancarias/services/servicio-cuentas-bancarias";
import { CuentaBancaria } from "@/features/catalogos/cuentas-bancarias/tipos";
import {
  listarMunicipios as consultarMunicipiosCatalogo,
  listarProvinciasMunicipio,
} from "@/features/catalogos/municipios/services/servicio-municipios";
import type {
  ProvinciaMunicipioOpcion,
  Municipio as MunicipioCatalogo,
} from "@/features/catalogos/municipios/tipos";

export async function listarSubtiposTramiteAtencionActionTR(
  tipoTramiteId: string,
): Promise<ResultadoOpciones<SubtipoTramiteAtencion>> {
  if (!tipoTramiteId.trim()) {
    return { ok: false, mensaje: "Seleccione un tipo de trámite." };
  }
  const resultado = await ejecutarLectura(
    PERMISOS.TributariaTipoTramiteVer,
    ({ token }) => listarSubtiposTramiteAtencion(token, tipoTramiteId),
  );
  return resultado.ok
    ? { ok: true, opciones: resultado.datos.items }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function listarTiposTramiteAtencionActionTR(): Promise<
  ResultadoOpciones<TipoTramiteAtencion>
> {
  const resultado = await ejecutarLectura(
    PERMISOS.TributariaTipoTramiteVer,
    ({ token }) => listarTiposTramiteAtencion(token),
  );
  return resultado.ok
    ? { ok: true, opciones: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function buscarPersonaJuridicaParaAtencionActionTR(nit: string) {
  const resultado = await ejecutarLectura(
    PERMISOS.TributariaPersonaJuridicaVer,
    ({ token }) => buscarPersonaJuridicaPorNit(token, nit),
  );
  return resultado.ok
    ? { ok: true as const, persona: resultado.datos.persona }
    : { ok: false as const, mensaje: resultado.mensaje };
}

/** Registra desde atención y devuelve el identificador para asociarlo al trámite. */
export async function registrarPersonaJuridicaParaAtencionActionTR(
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
    PERMISOS.TributariaPersonaJuridicaCrear,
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

export async function buscarPersonaNaturalParaAtencionActionTR(criterio: {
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
    PERMISOS.TributariaPersonaNaturalVer,
    ({ token }) => buscarPersonaNaturalPorDocumento(token, criterio),
  );
  return resultado.ok
    ? { ok: true as const, personas: resultado.datos.persona }
    : { ok: false as const, mensaje: resultado.mensaje };
}

/** Registra desde atención y devuelve el identificador para asociarlo al trámite. */
export async function registrarPersonaNaturalParaAtencionActionTR(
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
    PERMISOS.TributariaPersonaNaturalCrear,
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

export async function guardarPasoTransmisionActionTR(
  id: string,
  estadoTramite: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tributariaEditar,
    async ({ token }) => {
      const actualizada = await guardarPasoTransmision(
        token,
        id,
        estadoTramite,
      );
      return actualizada.estado_tramite
        ? "Progreso de atención guardado."
        : "Progreso actualizado.";
    },
    ["/tributaria/transmision", "/tributaria/atencion"],
  );
}

export async function obtenerTransmisionActionTR(
  id: string,
): Promise<
  { ok: true; transmision: Transmision } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.TributariaTransmisionVer,
    ({ token }) => obtenerTransmision(token, id),
  );
  return resultado.ok
    ? { ok: true, transmision: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function iniciarAtencionTributariaActionTR(
  datos: IniciarAtencionTributariaDto,
): Promise<
  | { ok: true; atencion: AtencionIniciada; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarAccionConDato(
    PERMISOS.tributariaCrear,
    async ({ token }) => {
      const atencion = await iniciarAtencionTributaria(token, datos);
      return {
        dato: atencion,
        mensaje: atencion.message || "Atención tributaria iniciada.",
      };
    },
    ["/tributaria/transmision", "/tributaria/atencion"],
  );
  return resultado.ok
    ? { ok: true, atencion: resultado.dato, mensaje: resultado.mensaje }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function listarRequisitosAtencionActionTR(
  id: string,
): Promise<
  { ok: true; requisitos: RequisitoAtencion[] } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.TributariaRequisitoVer,
    ({ token }) => listarRequisitosAtencion(token, id),
  );
  return resultado.ok
    ? { ok: true, requisitos: resultado.datos.items }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function obtenerCalculoVigenteTributarioActionTR(
  transmisionId: string,
): Promise<
  | { ok: true; calculo: CalculoPagoTributario | null }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.TributariaTransmisionVer,
    ({ token }) => obtenerCalculoVigenteTributario(token, transmisionId),
  );
  if (!resultado.ok) return { ok: false, mensaje: resultado.mensaje };
  const calculo =
    resultado.datos.items.find((item) => item.estado === "ACTIVO") ?? null;
  return { ok: true, calculo };
}

export async function obtenerPagoTributarioActionTR(
  tramiteId: string,
): Promise<
  { ok: true; pago: PagoTributario | null } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.TributariaPagoVer,
    ({ token }) => listarPagosTributarios(token, tramiteId),
  );
  return resultado.ok
    ? { ok: true, pago: resultado.datos.items[0] ?? null }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function guardarRequisitoAtencionActionTR(
  id: string,
  estado_revision: RequisitoAtencion["estado_revision"],
  observaciones: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.TributariaRequisitoCrear,
    async ({ token }) => {
      const resultado = await actualizarRequisitoAtencion(token, id, {
        estado_revision,
        observaciones: observaciones.trim() || null,
      });
      return resultado.message || "Documento actualizado.";
    },
    ["/tributaria/atencion"],
  );
}

export async function listarAdjuntosTributariosActionTR(
  transmisionId: string,
): Promise<
  { ok: true; adjuntos: AdjuntoTributario[] } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(PERMISOS.tributariaVer, ({ token }) =>
    listarAdjuntosTributarios(token, transmisionId),
  );
  return resultado.ok
    ? { ok: true, adjuntos: resultado.datos.items }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function subirAdjuntoTributarioActionTR(
  formData: FormData,
): Promise<
  | { ok: true; adjunto: AdjuntoTributario; mensaje: string }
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
  const resultado = await ejecutarAccionConDato(
    PERMISOS.tributariaEditar,
    async ({ token }) => {
      const adjunto = await subirAdjuntoTributario(token, formData);
      return {
        dato: adjunto,
        mensaje: adjunto.message || "Adjunto subido correctamente.",
      };
    },
    ["/tributaria/atencion"],
  );
  return resultado.ok
    ? { ok: true, adjunto: resultado.dato, mensaje: resultado.mensaje }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function listarParticipantesAtencionActionTR(
  id: string,
): Promise<
  { ok: true; participantes: SujetoAtencion[] } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(PERMISOS.tributariaVer, ({ token }) =>
    listarParticipantesAtencion(token, id),
  );
  return resultado.ok
    ? { ok: true, participantes: resultado.datos.items }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function agregarParticipanteAtencionActionTR(datos: {
  transmision_id: string;
  persona_natural_id?: string;
  persona_juridica_id?: string;
  rol: string;
  parentesco?: string;
  participacion: string;
}): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tributariaCrear,
    async ({ token }) => {
      const resultado = await agregarParticipanteAtencion(token, datos);
      return resultado.message || "Participante registrado.";
    },
    ["/tributaria/atencion"],
  );
}

export async function quitarParticipanteAtencionActionTR(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tributariaEditar,
    async ({ token }) => {
      const resultado = await quitarParticipanteAtencion(token, id);
      return resultado.message || "Participante retirado.";
    },
    ["/tributaria/atencion"],
  );
}

export async function buscarInmueblePorNumeroActionTR(numeroInmueble: string) {
  const resultado = await ejecutarLectura(
    PERMISOS.tributariaInmuebleVer,
    ({ token }) =>
      listarInmuebles(token, {
        page: 1,
        limit: 1,
        status: "ACTIVO",
        numero_inmueble: numeroInmueble.trim(),
      }),
  );
  return resultado.ok
    ? { ok: true as const, inmueble: resultado.datos.items[0] ?? null }
    : { ok: false as const, mensaje: resultado.mensaje };
}

function construirDto(valores: Record<string, ValorFormulario>): InmuebleDto {
  return {
    codigo_catastral: texto(valores.codigo_catastral) || null,
    numero_inmueble: texto(valores.numero_inmueble),
    ...(texto(valores.municipio_id)
      ? { municipio_id: texto(valores.municipio_id) }
      : {}),
    folio_real: texto(valores.folio_real) || null,
    direccion: texto(valores.direccion),
    ...(texto(valores.latitud)
      ? { latitud: Number(texto(valores.latitud)) }
      : {}),
    ...(texto(valores.longitud)
      ? { longitud: Number(texto(valores.longitud)) }
      : {}),
    localidad: texto(valores.localidad) || null,
    zona: texto(valores.zona) || null,
    superficie_total: texto(valores.superficie_total),
    tipo_inmueble: texto(valores.tipo_inmueble) || null,
    ambito: texto(valores.ambito) || null,
    valor_catastral: texto(valores.valor_catastral) || null,
    unidad_medida: texto(valores.unidad_medida) || null,
    gestion_catastro: numero(valores.gestion_catastro),
  };
}

export async function crearInmuebleActionTR(
  valores: Record<string, ValorFormulario>,
): Promise<
  | { ok: true; mensaje: string; id: string }
  | { ok: false; mensaje: string; errores?: Record<string, string> }
> {
  const validacion = validarFormulario(inmuebleSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  const resultado = await ejecutarAccionConDato(
    PERMISOS.tributariaInmuebleCrear,
    async ({ token }) => {
      const r = await crearInmueble(token, construirDto(valores));
      return {
        dato: r.id,
        mensaje: r.message || "Inmueble registrado correctamente.",
      };
    },
    [RUTAS.tributariaInmueble],
  );
  return resultado.ok
    ? { ok: true, mensaje: resultado.mensaje, id: resultado.dato }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function actualizarInmuebleActionTR(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(inmuebleSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  return ejecutarAccion(
    PERMISOS.tributariaInmuebleEditar,
    async ({ token }) => {
      const r = await actualizarInmueble(token, id, construirDto(valores));
      return r.message || "Inmueble actualizado correctamente.";
    },
    [RUTAS.tributariaInmueble],
  );
}

function construirDtoM(valores: Record<string, ValorFormulario>): MuebleDto {
  const anioTexto = texto(valores.anio);
  const detalleTexto = texto(valores.detalle);
  let detalle: Record<string, unknown> | null = null;
  if (detalleTexto) {
    const parseado: unknown = JSON.parse(detalleTexto);
    if (
      typeof parseado === "object" &&
      parseado !== null &&
      !Array.isArray(parseado)
    ) {
      detalle = parseado as Record<string, unknown>;
    }
  }
  return {
    numero_mueble: texto(valores.numero_mueble),
    tipo_bien: texto(valores.tipo_bien),
    descripcion: texto(valores.descripcion),
    matricula: texto(valores.matricula) || null,
    marca: texto(valores.marca) || null,
    modelo: texto(valores.modelo) || null,
    anio: anioTexto ? numero(anioTexto) : null,
    placa: texto(valores.placa) || null,
    valor: texto(valores.valor) || null,
    detalle,
    eslora: texto(valores.eslora) || null,
    material_construccion: texto(valores.material_construccion) || null,
    potencia_motor: texto(valores.potencia_motor) || null,
    cilindrada: texto(valores.cilindrada) || null,
    procedencia: texto(valores.procedencia) || null,
  };
}

export async function obtenerSiguienteCodigoMuebleOtrosActionTR(): Promise<
  { ok: true; codigo: string } | { ok: false; mensaje: string }
> {
  const { obtenerSiguienteCodigoOtros } = await import(
    "../mueble/services/servicio-muebles"
  );
  const resultado = await ejecutarLectura(
    PERMISOS.tributariaMuebleVer,
    ({ token }) => obtenerSiguienteCodigoOtros(token),
  );
  return resultado.ok
    ? { ok: true, codigo: resultado.datos.codigo }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function buscarMueblePorNumeroActionTR(numeroMueble: string) {
  const r = await ejecutarLectura(PERMISOS.tributariaMuebleVer, ({ token }) =>
    listarMuebles(token, {
      page: 1,
      limit: 1,
      status: "ACTIVO",
      numero_mueble: numeroMueble.trim(),
    }),
  );
  return r.ok
    ? { ok: true as const, mueble: r.datos.items[0] ?? null }
    : { ok: false as const, mensaje: r.mensaje };
}

export async function crearMuebleActionTR(
  valores: Record<string, ValorFormulario>,
): Promise<
  | { ok: true; mensaje: string; id: string }
  | { ok: false; mensaje: string; errores?: Record<string, string> }
> {
  const v = validarFormulario(muebleSchema, valores);
  if (!v.ok) return { ok: false, mensaje: v.mensaje, errores: v.errores };
  const resultado = await ejecutarAccionConDato(
    PERMISOS.tributariaMuebleCrear,
    async ({ token }) => {
      const r = await crearMueble(token, construirDtoM(valores));
      return {
        dato: r.id,
        mensaje: r.message || "Mueble registrado correctamente.",
      };
    },
    [RUTAS.tributariaMueble],
  );
  return resultado.ok
    ? { ok: true, mensaje: resultado.mensaje, id: resultado.dato }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function actualizarMuebleActionTR(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const v = validarFormulario(muebleSchema, valores);
  if (!v.ok) return { ok: false, mensaje: v.mensaje, errores: v.errores };
  return ejecutarAccion(
    PERMISOS.tributariaMuebleEditar,
    async ({ token }) => {
      const r = await actualizarMueble(token, id, construirDtoM(valores));
      return r.message || "Mueble actualizado correctamente.";
    },
    [RUTAS.tributariaMueble],
  );
}

export async function guardarDatosBienTransmisionActionTR(
  id: string,
  datos: DatosBienTransmisionDto,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tributariaEditar,
    async ({ token }) => {
      const resultado = await actualizarDatosBienTransmision(token, id, datos);
      return (
        resultado.message || "Datos del bien y de la transmisión guardados."
      );
    },
    ["/tributaria/transmision", "/tributaria/atencion"],
  );
}

export async function calcularTributariaActionTR(datos: {
  transmision_id: string;
  alicuota_id: string;
  tipo_transmision: TipoTransmisionTributaria;
  es_exencion?: boolean;
}): Promise<
  | { ok: true; calculo: CalculoTributarioRegistrado; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarAccionConDato(
    PERMISOS.tributariaEditar,
    async ({ token }) => {
      const calculo = await calcularTributaria(token, datos);
      return {
        dato: calculo,
        mensaje: calculo.recargos_pendientes
          ? "Tributo base calculado. El plazo venció; los recargos están pendientes y el pago queda bloqueado."
          : "Liquidación calculada correctamente.",
      };
    },
    ["/tributaria/calculo-tributario", "/tributaria/atencion"],
  );
  return resultado.ok
    ? { ok: true, calculo: resultado.dato, mensaje: resultado.mensaje }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function previsualizarTributariaActionTR(datos: {
  transmision_id: string;
  alicuota_id: string;
  tipo_transmision: TipoTransmisionTributaria;
  es_exencion?: boolean;
}): Promise<
  | { ok: true; calculo: CalculoTributarioResultado; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.TributariaTransmisionVer,
    async ({ token }) => previsualizarTributaria(token, datos),
  );
  return resultado.ok
    ? {
        ok: true,
        calculo: resultado.datos,
        mensaje: "Vista previa calculada. Aún no se registró la liquidación.",
      }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function obtenerImpresionLiquidacionTributariaActionTR(
  transmisionId: string,
): Promise<{ ok: true; base64: string } | { ok: false; mensaje: string }> {
  const resultado = await ejecutarLectura(
    PERMISOS.TributariaTransmisionVer,
    ({ token }) => obtenerImpresionLiquidacionTributaria(token, transmisionId),
  );

  if (!resultado.ok) {
    return {
      ok: false,
      mensaje: resultado.mensaje,
    };
  }

  const arrayBuffer = await resultado.datos.arrayBuffer();

  const base64 = Buffer.from(arrayBuffer).toString("base64");

  return {
    ok: true,
    base64,
  };
}

export async function obtenerFormularioDeclaracionTributariaActionTR(
  transmisionId: string,
): Promise<{ ok: true; html: string } | { ok: false; mensaje: string }> {
  const resultado = await ejecutarLectura(
    PERMISOS.TributariaTransmisionVer,
    ({ token }) => obtenerFormularioDeclaracionTributaria(token, transmisionId),
  );
  return resultado.ok
    ? { ok: true, html: resultado.datos.html }
    : { ok: false, mensaje: resultado.mensaje };
}

type ParametrosAlicuotas = ParametrosListado & { tipo_tramite_id?: string };

export async function listarAlicuotasActionTR(
  parametros: ParametrosAlicuotas,
): Promise<ResultadoListado<AlicuotaTributaria>> {
  const resultado = await ejecutarLectura(
    PERMISOS.TributariaTipoTramiteVer,
    ({ token }) => listarAlicuotas(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function listarCuentasBancariasActionTR(
  parametros: ParametrosListado & { tramite_id?: string },
): Promise<ResultadoListado<CuentaBancaria>> {
  const resultado = await ejecutarLectura(
    PERMISOS.TributariaCuentaBancariaVer,
    ({ token }) => listarCuentasBancarias(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function registrarPagoTributarioActionTR(
  datos: CrearPagoTributario,
): Promise<
  { ok: true; pago: PagoTributario } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarAccionConDato(
    PERMISOS.tributariaPagoCrear,
    async ({ token }) => {
      const pago = await registrarPagoTributario(token, datos);
      return { dato: pago, mensaje: "El pago se registró correctamente." };
    },
    ["/tributaria/atencion"],
  );
  return resultado.ok
    ? { ok: true, pago: resultado.dato }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function simularConfirmacionPagoTributarioActionTR(
  pagoId: string,
): Promise<
  | { ok: true; pago: PagoTributario; mensaje: string }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarAccionConDato(
    PERMISOS.tributariaPagoCrear,
    async ({ token }) => {
      const pago = await simularConfirmacionPagoTributario(token, pagoId);
      return {
        dato: pago,
        mensaje:
          "El estado del pago cambió a PAGADO en modo demo. No se realizó ninguna transacción bancaria real.",
      };
    },
    ["/tributaria/atencion"],
  );
  return resultado.ok
    ? { ok: true, pago: resultado.dato, mensaje: resultado.mensaje }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function listarMunicipiosInmuebleActionTR(
  provinciaId: string,
): Promise<MunicipioCatalogo[]> {
  if (!provinciaId) return [];
  const resultado = await ejecutarLectura(
    PERMISOS.tributariaInmuebleVer,
    async ({ token }) => {
      const pagina = await consultarMunicipiosCatalogo(token, {
        page: 1,
        limit: 100,
        status: "ACTIVO",
        provincia_id: provinciaId,
        sortBy: "nombre",
        sortOrder: "ASC",
      });
      return pagina.items;
    },
  );
  return resultado.ok ? resultado.datos : [];
}

export async function listarProvinciasInmuebleActionTR(): Promise<
  ProvinciaMunicipioOpcion[]
> {
  const resultado = await ejecutarLectura(
    PERMISOS.tributariaInmuebleVer,
    ({ token }) => listarProvinciasMunicipio(token),
  );
  return resultado.ok ? resultado.datos : [];
}

export async function actualizarParticipanteAtencionActionTR(
  id: string,
  datos: { participacion?: string; parentesco?: string },
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tributariaEditar,
    async ({ token }) => {
      const resultado = await actualizarParticipanteAtencion(token, id, datos);
      return resultado.message || "Participante actualizado.";
    },
    ["/tributaria/atencion"],
  );
}
export async function inactivarAdjuntoTributarioActionTR(id: string) {
  return ejecutarAccion(
    PERMISOS.tributariaEditar,
    async ({ token }) => {
      const { solicitar } = await import("@/lib/http/cliente-seguridad");
      const res = await solicitar<{ message: string }>(
        `/tributaria/tributario-adjunto/${encodeURIComponent(id)}/estado`,
        { method: "PATCH", token },
      );
      return res.message || "Documento eliminado correctamente.";
    },
    ["/tributaria/atencion"],
  );
}

export async function obtenerFormularioDeclaracionPdfActionTR(
  transmisionId: string,
): Promise<
  | { ok: true; base64: string; filename: string }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.TributariaTransmisionVer,
    ({ token }) => obtenerFormularioDeclaracionPdf(token, transmisionId),
  );

  if (!resultado.ok) {
    return { ok: false, mensaje: resultado.mensaje };
  }

  const blob = resultado.datos as Blob;
  const arrayBuffer = await blob.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");

  return {
    ok: true,
    base64,
    filename: `formulario-01-${transmisionId}.pdf`,
  };
}

"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import {
  personaNaturalAtencionSchema,
  personaNaturalSchema,
} from "./schemas/persona-natural.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type {
  ParametrosListado,
  ResultadoAccion,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";
import {
  ejecutarAccion,
  ejecutarAccionConDato,
  ejecutarLectura,
} from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto, opcional } from "@/features/shared/schemas/campos";
import type { PersonaNatural, PersonaNaturalDto } from "./tipos";
import {
  listarPersonasNaturales,
  crearPersonaNatural,
  actualizarPersonaNatural,
  cambiarEstadoPersonaNatural,
  buscarPersonaNaturalPorDocumento,
} from "./services/servicio-personas-naturales";

/* ---------------------------------------------------- Personas naturales */
export async function listarPersonasNaturalesAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<PersonaNatural>> {
  const resultado = await ejecutarLectura(
    PERMISOS.personaNaturalVer,
    ({ token }) => listarPersonasNaturales(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function buscarPersonaNaturalParaAtencionAction(criterio: {
  tipo_documento: string;
  numero_documento: string;
  complemento?: string;
  expedido?: string;
}) {
  const resultado = await ejecutarLectura(
    PERMISOS.personaNaturalVer,
    ({ token }) => buscarPersonaNaturalPorDocumento(token, criterio),
  );
  return resultado.ok
    ? { ok: true as const, personas: resultado.datos.persona }
    : { ok: false as const, mensaje: resultado.mensaje };
}

/** Registra desde atención y devuelve el identificador para asociarlo al trámite. */
export async function registrarPersonaNaturalParaAtencionAction(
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
    PERMISOS.personaNaturalGestionar,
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

export async function crearPersonaNaturalAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(personaNaturalSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  const datos = {
    tipo_documento: texto(valores.tipo_documento),
    numero_documento: texto(valores.numero_documento),
    nombres: texto(valores.nombres),
    complemento: texto(valores.complemento),
    expedido: texto(valores.expedido),
    apellido_paterno: opcional(valores.apellido_paterno),
    apellido_materno: opcional(valores.apellido_materno),
    apellido_casada: opcional(valores.apellido_casada),
    domicilio: opcional(valores.domicilio),
    telefono: opcional(valores.telefono),
    email: opcional(valores.email),
    fecha_nacimiento: opcional(valores.fecha_nacimiento),
    estado_civil: "NO DECLARADO",
  };
  if (!datos.tipo_documento || !datos.numero_documento || !datos.nombres) {
    return {
      ok: false,
      mensaje: "Tipo y número de documento y nombres son obligatorios.",
    };
  }
  return ejecutarAccion(
    PERMISOS.personaNaturalGestionar,
    async ({ token }) => {
      const respuesta = await crearPersonaNatural(token, datos);
      return respuesta.message || "Persona natural registrada correctamente.";
    },
    [RUTAS.catalogoPersonasNaturales],
  );
}

export async function actualizarPersonaNaturalAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(personaNaturalSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  return ejecutarAccion(
    PERMISOS.personaNaturalGestionar,
    async ({ token }) => {
      const respuesta = await actualizarPersonaNatural(token, id, {
        tipo_documento: texto(valores.tipo_documento),
        numero_documento: texto(valores.numero_documento),
        nombres: texto(valores.nombres),
        complemento: texto(valores.complemento),
        expedido: texto(valores.expedido),
        apellido_paterno: opcional(valores.apellido_paterno),
        apellido_materno: opcional(valores.apellido_materno),
        apellido_casada: opcional(valores.apellido_casada),
        domicilio: opcional(valores.domicilio),
        telefono: opcional(valores.telefono),
        email: opcional(valores.email),
        fecha_nacimiento: opcional(valores.fecha_nacimiento),
      });
      return respuesta.message || "Persona natural actualizada correctamente.";
    },
    [RUTAS.catalogoPersonasNaturales],
  );
}

export async function cambiarEstadoPersonaNaturalAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.personaNaturalGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoPersonaNatural(token, id);
      return respuesta.message || "Estado de la persona actualizado.";
    },
    [RUTAS.catalogoPersonasNaturales],
  );
}

"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { personaJuridicaSchema } from "./schemas/persona-juridica.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarAccionConDato, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto, opcional } from "@/features/shared/schemas/campos";
import type { PersonaJuridica, PersonaJuridicaDto } from "./tipos";
import {
  listarPersonasJuridicas,
  crearPersonaJuridica,
  actualizarPersonaJuridica,
  cambiarEstadoPersonaJuridica,
  buscarPersonaJuridicaPorNit,
} from "./services/servicio-personas-juridicas";

/* ---------------------------------------------------- Personas jurídicas */
export async function listarPersonasJuridicasAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<PersonaJuridica>> {
  const resultado = await ejecutarLectura(
    PERMISOS.personaJuridicaVer,
    ({ token }) => listarPersonasJuridicas(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function buscarPersonaJuridicaParaAtencionAction(nit: string) {
  const resultado = await ejecutarLectura(PERMISOS.personaJuridicaVer, ({ token }) =>
    buscarPersonaJuridicaPorNit(token, nit),
  );
  return resultado.ok
    ? { ok: true as const, persona: resultado.datos.persona }
    : { ok: false as const, mensaje: resultado.mensaje };
}

/** Registra desde atención y devuelve el identificador para asociarlo al trámite. */
export async function registrarPersonaJuridicaParaAtencionAction(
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
      mensaje: validacion.error.issues[0]?.message ?? "Revise los datos obligatorios de la persona jurídica.",
    };
  }
  const datosApi: PersonaJuridicaDto = {
    ...validacion.data,
    telefono: validacion.data.telefono || null,
    email: validacion.data.email || null,
    domicilio: validacion.data.domicilio || null,
  };
  const resultado = await ejecutarAccionConDato(
    PERMISOS.personaJuridicaGestionar,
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

export async function crearPersonaJuridicaAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(personaJuridicaSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  const datos = {
    nit: texto(valores.nit),
    razon_social: texto(valores.razon_social),
    domicilio: opcional(valores.domicilio),
    telefono: opcional(valores.telefono),
    email: opcional(valores.email),
  };
  if (!datos.nit || !datos.razon_social) {
    return { ok: false, mensaje: "NIT y razón social son obligatorios." };
  }
  return ejecutarAccion(
    PERMISOS.personaJuridicaGestionar,
    async ({ token }) => {
      const respuesta = await crearPersonaJuridica(token, datos);
      return respuesta.message || "Persona jurídica registrada correctamente.";
    },
    [RUTAS.catalogoPersonasJuridicas],
  );
}

export async function actualizarPersonaJuridicaAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(personaJuridicaSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  return ejecutarAccion(
    PERMISOS.personaJuridicaGestionar,
    async ({ token }) => {
      const respuesta = await actualizarPersonaJuridica(token, id, {
        nit: texto(valores.nit),
        razon_social: texto(valores.razon_social),
        domicilio: opcional(valores.domicilio),
        telefono: opcional(valores.telefono),
        email: opcional(valores.email),
      });
      return respuesta.message || "Persona jurídica actualizada correctamente.";
    },
    [RUTAS.catalogoPersonasJuridicas],
  );
}

export async function cambiarEstadoPersonaJuridicaAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.personaJuridicaGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoPersonaJuridica(token, id);
      return respuesta.message || "Estado de la persona actualizado.";
    },
    [RUTAS.catalogoPersonasJuridicas],
  );
}


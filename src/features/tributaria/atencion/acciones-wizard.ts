"use server";

import { ejecutarAccion, ejecutarAccionConDato, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { ResultadoAccion } from "@/features/seguridad/comun/tipos";
import type { AtencionIniciada, IniciarAtencionTributariaDto, RequisitoAtencion, SujetoAtencion } from "./tipos-wizard";
import {
  actualizarRequisitoAtencion,
  agregarParticipanteAtencion,
  iniciarAtencionTributaria,
  listarParticipantesAtencion,
  listarRequisitosAtencion,
  quitarParticipanteAtencion,
} from "./services/servicio-wizard";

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

export async function quitarParticipanteAtencionAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(PERMISOS.tramiteEditar, async ({ token }) => {
    const resultado = await quitarParticipanteAtencion(token, id);
    return resultado.message || "Participante retirado.";
  }, ["/tributaria/atencion"]);
}

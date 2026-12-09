import "server-only";

import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  AtencionIniciada,
  AdjuntoTributario,
  IniciarAtencionTributariaDto,
  PaginaAtencion,
  RequisitoAtencion,
  SujetoAtencion,
} from "../tipos-wizard";

export function listarAdjuntosTributarios(token: string, transmisionId: string) {
  return solicitar<PaginaAtencion<AdjuntoTributario>>("/tributaria/tributario-adjunto", {
    token,
    query: { page: 1, limit: 100, status: "ACTIVO", transmision_id: transmisionId, sortBy: "createdAt", sortOrder: "ASC" },
  });
}

export function subirAdjuntoTributario(token: string, datos: FormData) {
  return solicitar<AdjuntoTributario & { message: string }>("/tributaria/tributario-adjunto/subir", {
    method: "POST",
    token,
    body: datos,
    timeoutMs: 60_000,
  });
}

export function iniciarAtencionTributaria(token: string, datos: IniciarAtencionTributariaDto) {
  return solicitar<AtencionIniciada>("/tributaria/transmision/iniciar", {
    method: "POST",
    token,
    body: datos,
  });
}

export function listarRequisitosAtencion(token: string, transmisionId: string) {
  return solicitar<PaginaAtencion<RequisitoAtencion>>("/tributaria/requisito-transmision", {
    token,
    query: { page: 1, limit: 100, status: "ACTIVO", transmision_id: transmisionId, sortBy: "createdAt", sortOrder: "ASC" },
  });
}

export function actualizarRequisitoAtencion(
  token: string,
  id: string,
  datos: Pick<RequisitoAtencion, "estado_revision" | "observaciones">,
) {
  return solicitar<{ message: string }>(`/tributaria/requisito-transmision/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token,
    body: datos,
  });
}

export function listarParticipantesAtencion(token: string, transmisionId: string) {
  return solicitar<PaginaAtencion<SujetoAtencion>>("/tributaria/sujeto-transmision", {
    token,
    query: { page: 1, limit: 100, status: "ACTIVO", transmision_id: transmisionId, sortBy: "createdAt", sortOrder: "ASC" },
  });
}

export function agregarParticipanteAtencion(
  token: string,
  datos: {
    transmision_id: string;
    persona_natural_id?: string;
    persona_juridica_id?: string;
    rol: string;
    parentesco?: string;
    participacion: string;
  },
) {
  return solicitar<{ id: string; message: string }>("/tributaria/sujeto-transmision", {
    method: "POST",
    token,
    body: datos,
  });
}

export function actualizarParticipanteAtencion(
  token: string,
  id: string,
  datos: { participacion?: string; parentesco?: string },
) {
  return solicitar<{ message: string }>(
    `/tributaria/sujeto-transmision/${encodeURIComponent(id)}`,
    { method: "PATCH", token, body: datos },
  );
}

export function quitarParticipanteAtencion(token: string, id: string) {
  return solicitar<{ message: string }>(`/tributaria/sujeto-transmision/${encodeURIComponent(id)}/estado`, {
    method: "PATCH",
    token,
  });
}
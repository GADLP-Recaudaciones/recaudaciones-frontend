"use server";

import { ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { ResultadoOpciones, SubtipoTramiteAtencion, TipoTramiteAtencion } from "./tipos-api";
import {
  listarSubtiposTramiteAtencion,
  listarTiposTramiteAtencion,
} from "./services/servicio-opciones-atencion";

export async function listarTiposTramiteAtencionAction(): Promise<ResultadoOpciones<TipoTramiteAtencion>> {
  const resultado = await ejecutarLectura(
    PERMISOS.tipoTramiteTributarioVer,
    ({ token }) => listarTiposTramiteAtencion(token),
  );
  return resultado.ok
    ? { ok: true, opciones: resultado.datos.items }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function listarSubtiposTramiteAtencionAction(
  tipoTramiteId: string,
): Promise<ResultadoOpciones<SubtipoTramiteAtencion>> {
  if (!tipoTramiteId.trim()) {
    return { ok: false, mensaje: "Seleccione un tipo de trámite." };
  }
  const resultado = await ejecutarLectura(
    PERMISOS.tipoTramiteTributarioVer,
    ({ token }) => listarSubtiposTramiteAtencion(token, tipoTramiteId),
  );
  return resultado.ok
    ? { ok: true, opciones: resultado.datos.items }
    : { ok: false, mensaje: resultado.mensaje };
}

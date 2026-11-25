"use server";

import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type {
  ParametrosListado,
  ResultadoAccion,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import { listarTransmisiones, obtenerTransmision, guardarPasoTransmision } from "./services/servicio-transmisiones";
import type { Transmision } from "./tipos";

type FiltrosTransmision = ParametrosListado & {
  subtipo_tramite_id?: string;
  estado_transmision?: string;
};

export async function listarTransmisionesAction(
  parametros: FiltrosTransmision,
): Promise<ResultadoListado<Transmision>> {
  const resultado = await ejecutarLectura(
    PERMISOS.transmisionVer,
    ({ token }) => listarTransmisiones(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function obtenerTransmisionAction(
  id: string,
): Promise<{ ok: true; transmision: Transmision } | { ok: false; mensaje: string }> {
  const resultado = await ejecutarLectura(PERMISOS.transmisionVer, ({ token }) =>
    obtenerTransmision(token, id),
  );
  return resultado.ok
    ? { ok: true, transmision: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function guardarPasoTransmisionAction(
  id: string,
  pasoActual: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tramiteEditar,
    async ({ token }) => {
      const actualizada = await guardarPasoTransmision(token, id, pasoActual);
      return actualizada.paso_actual ? "Progreso de atención guardado." : "Progreso actualizado.";
    },
    ["/tributaria/transmision", "/tributaria/atencion"],
  );
}

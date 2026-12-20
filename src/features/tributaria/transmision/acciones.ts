"use server";

import { PERMISOS } from "@/features/seguridad/comun/constantes";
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
import {
  listarTransmisiones,
  obtenerTransmision,
  guardarPasoTransmision,
  actualizarDatosBienTransmision,
  verificarFormularioTransmision,
} from "./services/servicio-transmisiones";
import type {
  DatosBienTransmisionDto,
  Transmision,
  VerificacionFormularioResponse,
} from "./tipos";

type FiltrosTransmision = ParametrosListado & {
  tipo_tramite_id?: string;
  subtipo_tramite_id?: string;
  estado_transmision?: string;
  tipo_bien?: "INMUEBLE" | "MUEBLE";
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
): Promise<
  { ok: true; transmision: Transmision } | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(
    PERMISOS.transmisionVer,
    ({ token }) => obtenerTransmision(token, id),
  );
  return resultado.ok
    ? { ok: true, transmision: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function guardarPasoTransmisionAction(
  id: string,
  estadoTramite: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tramiteEditar,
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

export async function guardarDatosBienTransmisionAction(
  id: string,
  datos: DatosBienTransmisionDto,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tramiteEditar,
    async ({ token }) => {
      const resultado = await actualizarDatosBienTransmision(token, id, datos);
      return (
        resultado.message || "Datos del bien y de la transmisión guardados."
      );
    },
    ["/tributaria/transmision", "/tributaria/atencion"],
  );
}

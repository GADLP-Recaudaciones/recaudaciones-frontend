"use server";

import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type {
  ParametrosListado,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";
import { ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import { listarTransmisiones } from "./services/servicio-transmisiones";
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

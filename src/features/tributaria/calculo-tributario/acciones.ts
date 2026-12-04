"use server";

import { ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { listarCalculosTributarios, simularCalculoTributario } from "./services/servicio-calculos-tributarios";
import type { SimularCalculoTributarioDto, SimulacionCalculoTributario } from "./services/servicio-calculos-tributarios";
import type { CalculoTributario } from "./tipos";

export async function listarCalculosTributariosAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<CalculoTributario>> {
  const resultado = await ejecutarLectura(PERMISOS.transmisionVer, ({ token }) =>
    listarCalculosTributarios(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function simularCalculoTributarioAction(datos: SimularCalculoTributarioDto): Promise<
  | { ok: true; simulacion: SimulacionCalculoTributario }
  | { ok: false; mensaje: string }
> {
  const resultado = await ejecutarLectura(PERMISOS.transmisionVer, ({ token }) =>
    simularCalculoTributario(token, datos),
  );
  return resultado.ok
    ? { ok: true, simulacion: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

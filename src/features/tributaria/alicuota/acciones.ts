"use server";

import {
  ejecutarAccion,
  ejecutarLectura,
} from "@/features/seguridad/auth/services/accion-protegida";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type {
  ParametrosListado,
  ResultadoAccion,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { fechaOpcional, texto } from "@/features/shared/schemas/campos";
import { validarFormulario } from "@/features/shared/schemas/zod";
import { alicuotaSchema } from "./schemas/alicuota.schema";
import type { AlicuotaTributaria, AlicuotaTributariaDto } from "./tipos";
import {
  actualizarAlicuota,
  cambiarEstadoAlicuota,
  crearAlicuota,
  listarAlicuotas,
} from "./services/servicio-alicuotas";

type ParametrosAlicuotas = ParametrosListado & { tipo_tramite_id?: string };

function construirDto(
  valores: Record<string, ValorFormulario>,
): AlicuotaTributariaDto {
  return {
    tipo_tramite_id: texto(valores.tipo_tramite_id),
    parentesco: texto(valores.parentesco),
    porcentaje: texto(valores.porcentaje).replace(",", "."),
    vigente_desde: texto(valores.vigente_desde),
    vigente_hasta: fechaOpcional(valores.vigente_hasta),
  };
}

export async function listarAlicuotasAction(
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

export async function crearAlicuotaAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(alicuotaSchema, valores);
  if (!validacion.ok)
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  return ejecutarAccion(
    PERMISOS.tipoTramiteTributarioCrear,
    async ({ token }) => {
      const resultado = await crearAlicuota(token, construirDto(valores));
      return resultado.message || "Alícuota registrada correctamente.";
    },
    [RUTAS.tributariaAlicuota],
  );
}

export async function actualizarAlicuotaAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(alicuotaSchema, valores);
  if (!validacion.ok)
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  return ejecutarAccion(
    PERMISOS.tipoTramiteTributarioEditar,
    async ({ token }) => {
      const resultado = await actualizarAlicuota(
        token,
        id,
        construirDto(valores),
      );
      return resultado.message || "Alícuota actualizada correctamente.";
    },
    [RUTAS.tributariaAlicuota],
  );
}

export async function cambiarEstadoAlicuotaAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tipoTramiteTributarioEstado,
    async ({ token }) => {
      const resultado = await cambiarEstadoAlicuota(token, id);
      return (
        resultado.message || "Estado de la alícuota actualizado correctamente."
      );
    },
    [RUTAS.tributariaAlicuota],
  );
}

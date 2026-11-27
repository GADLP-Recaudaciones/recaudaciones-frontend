"use server";

import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { validarFormulario } from "@/features/shared/schemas/zod";
import { numero, texto } from "@/features/shared/schemas/campos";
import {
  actualizarRequisitoTributarioSchema,
  requisitoTributarioSchema,
} from "./schemas/requisito-tributario.schema";
import type {
  ActualizarRequisitoTributarioDto,
  CrearRequisitoTributarioDto,
  RequisitoTributario,
} from "./tipos";
import {
  actualizarRequisitoTributario,
  cambiarEstadoRequisitoTributario,
  crearRequisitoTributario,
  listarRequisitosTributarios,
} from "./services/servicio-requisitos-tributarios";

type ParametrosRequisitos = ParametrosListado & { tipo_tramite_id?: string };

function construirDtoEdicion(valores: Record<string, ValorFormulario>): ActualizarRequisitoTributarioDto {
  return {
    tipo_tramite_id: texto(valores.tipo_tramite_id),
    requisito_id: texto(valores.requisito_id),
    orden: numero(valores.orden),
  };
}

export async function listarRequisitosTributariosAction(
  parametros: ParametrosRequisitos,
): Promise<ResultadoListado<RequisitoTributario>> {
  const resultado = await ejecutarLectura(PERMISOS.requisitoVer, ({ token }) =>
    listarRequisitosTributarios(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearRequisitoTributarioAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(requisitoTributarioSchema, valores);
  if (!validacion.ok) {
    return { ok: false, mensaje: validacion.mensaje, errores: validacion.errores };
  }
  return ejecutarAccion(
    PERMISOS.requisitoGestionar,
    async ({ token }) => {
      const resultado = await crearRequisitoTributario(token, {
        tipo_tramite_id: texto(valores.tipo_tramite_id),
        requisito_ids: Array.isArray(valores.requisito_ids)
          ? valores.requisito_ids.filter((id): id is string => typeof id === "string")
          : [],
        orden: numero(valores.orden),
      } satisfies CrearRequisitoTributarioDto);
      return resultado.message || "Requisito tributario registrado correctamente.";
    },
    [RUTAS.tributariaRequisitos],
  );
}

export async function actualizarRequisitoTributarioAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(actualizarRequisitoTributarioSchema, valores);
  if (!validacion.ok) {
    return { ok: false, mensaje: validacion.mensaje, errores: validacion.errores };
  }
  return ejecutarAccion(
    PERMISOS.requisitoGestionar,
    async ({ token }) => {
      const resultado = await actualizarRequisitoTributario(token, id, construirDtoEdicion(valores));
      return resultado.message || "Requisito tributario actualizado correctamente.";
    },
    [RUTAS.tributariaRequisitos],
  );
}

export async function cambiarEstadoRequisitoTributarioAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.requisitoGestionar,
    async ({ token }) => {
      const resultado = await cambiarEstadoRequisitoTributario(token, id);
      return resultado.message || "Estado del requisito tributario actualizado correctamente.";
    },
    [RUTAS.tributariaRequisitos],
  );
}

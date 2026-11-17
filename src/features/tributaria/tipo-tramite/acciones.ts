"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { tipoTramiteTributarioSchema } from "./schemas/tipo-tramite.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type {
  ParametrosListado,
  ResultadoAccion,
  ResultadoListado,
} from "@/features/seguridad/comun/tipos";
import {
  ejecutarAccion,
  ejecutarLectura,
} from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto } from "@/features/shared/schemas/campos";
import type {
  TipoTramiteTributario,
  TipoTramiteTributarioDto,
} from "./tipos";
import {
  actualizarTipoTramite,
  cambiarEstadoTipoTramite,
  crearTipoTramite,
  listarTiposTramite,
} from "./services/servicio-tipos-tramite";

function construirDto(
  valores: Record<string, ValorFormulario>,
): TipoTramiteTributarioDto {
  return {
    codigo: texto(valores.codigo),
    nombre: texto(valores.nombre),
    ocurrencia: valores.ocurrencia === true,
    descripcion: texto(valores.descripcion) || null,
  };
}

export async function listarTiposTramiteAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<TipoTramiteTributario>> {
  const r = await ejecutarLectura(
    PERMISOS.tipoTramiteTributarioVer,
    ({ token }) => listarTiposTramite(token, parametros),
  );
  return r.ok
    ? { ok: true, pagina: r.datos }
    : { ok: false, mensaje: r.mensaje };
}

export async function crearTipoTramiteAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const v = validarFormulario(tipoTramiteTributarioSchema, valores);
  if (!v.ok) return { ok: false, mensaje: v.mensaje, errores: v.errores };
  return ejecutarAccion(
    PERMISOS.tipoTramiteTributarioCrear,
    async ({ token }) => {
      const r = await crearTipoTramite(token, construirDto(valores));
      return r.message || "Tipo de trámite registrado correctamente.";
    },
    [RUTAS.tributariaTipoTramite],
  );
}

export async function actualizarTipoTramiteAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const v = validarFormulario(tipoTramiteTributarioSchema, valores);
  if (!v.ok) return { ok: false, mensaje: v.mensaje, errores: v.errores };
  return ejecutarAccion(
    PERMISOS.tipoTramiteTributarioEditar,
    async ({ token }) => {
      const r = await actualizarTipoTramite(token, id, construirDto(valores));
      return r.message || "Tipo de trámite actualizado correctamente.";
    },
    [RUTAS.tributariaTipoTramite],
  );
}

export async function cambiarEstadoTipoTramiteAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tipoTramiteTributarioEstado,
    async ({ token }) => {
      const r = await cambiarEstadoTipoTramite(token, id);
      return r.message || "Estado del tipo de trámite actualizado.";
    },
    [RUTAS.tributariaTipoTramite],
  );
}
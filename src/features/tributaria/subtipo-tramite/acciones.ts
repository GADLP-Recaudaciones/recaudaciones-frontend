"use server";

import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { validarFormulario } from "@/features/shared/schemas/zod";
import { texto } from "@/features/shared/schemas/campos";
import { subtipoTramiteSchema } from "./schemas/subtipo-tramite.schema";
import type { ResultadoTiposTramite, SubtipoTramite, SubtipoTramiteDto, TipoTramiteOpcion } from "./tipos";
import {
  actualizarSubtipoTramite,
  cambiarEstadoSubtipoTramite,
  crearSubtipoTramite,
  listarSubtiposTramite,
  listarTiposTramiteTributaria,
} from "./services/servicio-subtipos-tramite";

type ParametrosSubtipos = ParametrosListado & { tipo_tramite_id?: string };

function construirDto(valores: Record<string, ValorFormulario>): SubtipoTramiteDto {
  return {
    tipo_tramite_id: texto(valores.tipo_tramite_id),
    nombre: texto(valores.nombre),
  };
}

export async function listarTiposTramiteTributariaAction(): Promise<ResultadoTiposTramite> {
  const resultado = await ejecutarLectura(PERMISOS.tipoTramiteVer, ({ token }) =>
    listarTiposTramiteTributaria(token),
  );
  return resultado.ok
    // `/tipos-tramite?grupo=TRIBUTARIO` ya filtra el catálogo oficial
    // tramite.tipo_tramite por grupo y estado activo en el backend.
    ? { ok: true, tipos: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function listarSubtiposTramiteAction(
  parametros: ParametrosSubtipos,
): Promise<ResultadoListado<SubtipoTramite>> {
  const resultado = await ejecutarLectura(
    PERMISOS.tipoTramiteTributarioVer,
    ({ token }) => listarSubtiposTramite(token, parametros),
  );
  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearSubtipoTramiteAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(subtipoTramiteSchema, valores);
  if (!validacion.ok) return { ok: false, mensaje: validacion.mensaje, errores: validacion.errores };
  return ejecutarAccion(
    PERMISOS.tipoTramiteTributarioCrear,
    async ({ token }) => {
      const resultado = await crearSubtipoTramite(token, construirDto(valores));
      return resultado.message || "Subtipo de trámite registrado correctamente.";
    },
    [RUTAS.tributariaSubtipoTramite],
  );
}

export async function actualizarSubtipoTramiteAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(subtipoTramiteSchema, valores);
  if (!validacion.ok) return { ok: false, mensaje: validacion.mensaje, errores: validacion.errores };
  return ejecutarAccion(
    PERMISOS.tipoTramiteTributarioEditar,
    async ({ token }) => {
      const resultado = await actualizarSubtipoTramite(token, id, construirDto(valores));
      return resultado.message || "Subtipo de trámite actualizado correctamente.";
    },
    [RUTAS.tributariaSubtipoTramite],
  );
}

export async function cambiarEstadoSubtipoTramiteAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.tipoTramiteTributarioEstado,
    async ({ token }) => {
      const resultado = await cambiarEstadoSubtipoTramite(token, id);
      return resultado.message || "Estado del subtipo actualizado correctamente.";
    },
    [RUTAS.tributariaSubtipoTramite],
  );
}

export type { TipoTramiteOpcion };

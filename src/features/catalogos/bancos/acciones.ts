"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { bancoSchema } from "./schemas/banco.schema";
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
import type { Banco } from "./tipos";
import {
  listarBancos,
  crearBanco,
  actualizarBanco,
  cambiarEstadoBanco,
} from "./services/servicio-bancos";

/* --------------------------------------------------------------- Bancos */

export async function listarBancosAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<Banco>> {
  const resultado = await ejecutarLectura(PERMISOS.bancoVer, ({ token }) =>
    listarBancos(token, parametros),
  );

  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearBancoAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(bancoSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  const nombre = texto(valores.nombre);

  if (!nombre) {
    return {
      ok: false,
      mensaje: "El nombre del banco es obligatorio.",
    };
  }

  // Crear banco
  return ejecutarAccion(
    PERMISOS.bancoCrear,
    async ({ token }) => {
      const respuesta = await crearBanco(token, {
        nombre,
        codigo_bc: texto(valores.codigo_bc) || undefined,
      });

      return respuesta.message || "Banco registrado correctamente.";
    },
    [RUTAS.catalogoBancos],
  );
}

export async function actualizarBancoAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const validacion = validarFormulario(bancoSchema, valores);

  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }

  // Editar banco
  return ejecutarAccion(
    PERMISOS.bancoEditar,
    async ({ token }) => {
      const respuesta = await actualizarBanco(token, id, {
        nombre: texto(valores.nombre),
        codigo_bc: texto(valores.codigo_bc) || undefined,
      });

      return respuesta.message || "Banco actualizado correctamente.";
    },
    [RUTAS.catalogoBancos],
  );
}

export async function cambiarEstadoBancoAction(
  id: string,
  accion: "ACTIVAR" | "INACTIVAR",
): Promise<ResultadoAccion> {
  const permiso =
    accion === "ACTIVAR" ? PERMISOS.bancoActivar : PERMISOS.bancoEliminar;

  return ejecutarAccion(
    permiso,
    async ({ token }) => {
      const respuesta = await cambiarEstadoBanco(token, id);

      return respuesta.message || "Estado del banco actualizado.";
    },
    [RUTAS.catalogoBancos],
  );
}

"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { cuentaBancariaSchema } from "./schemas/cuenta-bancaria.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import type { ParametrosListado, ResultadoAccion, ResultadoListado } from "@/features/seguridad/comun/tipos";
import { ejecutarAccion, ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { texto, opcional } from "@/features/shared/schemas/campos";
import type { CuentaBancaria } from "./tipos";
import {
  listarCuentasBancarias,
  crearCuentaBancaria,
  actualizarCuentaBancaria,
  cambiarEstadoCuentaBancaria,
} from "./services/servicio-cuentas-bancarias";

/* -------------------------------------------------------------- Cuentas */
export async function listarCuentasBancariasAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<CuentaBancaria>> {
  const resultado = await ejecutarLectura(
    PERMISOS.cuentaBancariaVer,
    ({ token }) => listarCuentasBancarias(token, {
      ...parametros,
      status: parametros.status || "TODOS",
    }),
  );

  return resultado.ok
    ? { ok: true, pagina: resultado.datos }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function crearCuentaBancariaAction(
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(cuentaBancariaSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  const datos = {
    banco_id: texto(valores.banco_id),
    unidad_organizacional_id: texto(valores.unidad_organizacional_id),
    nro_cuenta: texto(valores.nro_cuenta),
    nombre_cuenta: texto(valores.nombre_cuenta),
    tipo: texto(valores.tipo),
  };
  if (!datos.banco_id || !datos.unidad_organizacional_id || !datos.nro_cuenta || !datos.nombre_cuenta || !datos.tipo) {
    return { ok: false, mensaje: "Banco, unidad organizacional, número, nombre y tipo son obligatorios." };
  }
  return ejecutarAccion(
    PERMISOS.cuentaBancariaGestionar,
    async ({ token }) => {
      const respuesta = await crearCuentaBancaria(token, datos);
      return respuesta.message || "Cuenta bancaria registrada correctamente.";
    },
    [RUTAS.catalogoCuentas],
  );
}

export async function actualizarCuentaBancariaAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {

  const validacion = validarFormulario(cuentaBancariaSchema, valores);
  if (!validacion.ok) {
    return {
      ok: false,
      mensaje: validacion.mensaje,
      errores: validacion.errores,
    };
  }
  return ejecutarAccion(
    PERMISOS.cuentaBancariaGestionar,
    async ({ token }) => {
      const respuesta = await actualizarCuentaBancaria(token, id, {
        banco_id: texto(valores.banco_id),
        unidad_organizacional_id: texto(valores.unidad_organizacional_id),
        nro_cuenta: texto(valores.nro_cuenta),
        nombre_cuenta: texto(valores.nombre_cuenta),
        tipo: texto(valores.tipo),
      });
      return respuesta.message || "Cuenta bancaria actualizada correctamente.";
    },
    [RUTAS.catalogoCuentas],
  );
}

export async function cambiarEstadoCuentaBancariaAction(id: string): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.cuentaBancariaGestionar,
    async ({ token }) => {
      const respuesta = await cambiarEstadoCuentaBancaria(token, id);
      return respuesta.message || "Estado de la cuenta actualizado.";
    },
    [RUTAS.catalogoCuentas],
  );
}


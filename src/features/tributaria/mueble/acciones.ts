"use server";

import { validarFormulario } from "@/features/shared/schemas/zod";
import { muebleSchema } from "./schemas/mueble.schema";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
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
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import { numero, texto } from "@/features/shared/schemas/campos";
import type { Mueble, MuebleDto } from "./tipos";
import {
  actualizarMueble,
  cambiarEstadoMueble,
  crearMueble,
  listarMuebles,
} from "./services/servicio-muebles";

function construirDto(valores: Record<string, ValorFormulario>): MuebleDto {
  const anioTexto = texto(valores.anio);
  const detalleTexto = texto(valores.detalle);
  let detalle: Record<string, unknown> | null = null;
  if (detalleTexto) {
    const parseado: unknown = JSON.parse(detalleTexto);
    if (typeof parseado === "object" && parseado !== null && !Array.isArray(parseado)) {
      detalle = parseado as Record<string, unknown>;
    }
  }
  return {
    numero_mueble: texto(valores.numero_mueble),
    tipo_bien: texto(valores.tipo_bien),
    descripcion: texto(valores.descripcion),
    matricula: texto(valores.matricula) || null,
    marca: texto(valores.marca) || null,
    modelo: texto(valores.modelo) || null,
    anio: anioTexto ? numero(anioTexto) : null,
    placa: texto(valores.placa) || null,
    valor: texto(valores.valor) || null,
    detalle,
    eslora: texto(valores.eslora) || null,
    material_construccion: texto(valores.material_construccion) || null,
    potencia_motor: texto(valores.potencia_motor) || null,
    cilindrada: texto(valores.cilindrada) || null,
    procedencia: texto(valores.procedencia) || null,
    tipo_casco: texto(valores.tipo_casco) || null,
    tipo_vehiculo: texto(valores.tipo_vehiculo) || null,
  };
}

export async function listarMueblesAction(
  parametros: ParametrosListado,
): Promise<ResultadoListado<Mueble>> {
  const r = await ejecutarLectura(PERMISOS.muebleVer, ({ token }) =>
    listarMuebles(token, parametros),
  );
  return r.ok
    ? { ok: true, pagina: r.datos }
    : { ok: false, mensaje: r.mensaje };
}

export async function buscarMueblePorNumeroAction(numeroMueble: string) {
  const r = await ejecutarLectura(PERMISOS.muebleVer, ({ token }) =>
    listarMuebles(token, {
      page: 1,
      limit: 1,
      status: "ACTIVO",
      numero_mueble: numeroMueble.trim(),
    }),
  );
  return r.ok
    ? { ok: true as const, mueble: r.datos.items[0] ?? null }
    : { ok: false as const, mensaje: r.mensaje };
}

export async function crearMuebleAction(
  valores: Record<string, ValorFormulario>,
): Promise<{ ok: true; mensaje: string; id: string } | { ok: false; mensaje: string; errores?: Record<string, string> }> {
  const v = validarFormulario(muebleSchema, valores);
  if (!v.ok) return { ok: false, mensaje: v.mensaje, errores: v.errores };
  const resultado = await ejecutarAccionConDato(
    PERMISOS.muebleCrear,
    async ({ token }) => {
      const r = await crearMueble(token, construirDto(valores));
      return { dato: r.id, mensaje: r.message || "Mueble registrado correctamente." };
    },
    [RUTAS.tributariaMueble],
  );
  return resultado.ok
    ? { ok: true, mensaje: resultado.mensaje, id: resultado.dato }
    : { ok: false, mensaje: resultado.mensaje };
}

export async function actualizarMuebleAction(
  id: string,
  valores: Record<string, ValorFormulario>,
): Promise<ResultadoAccion> {
  const v = validarFormulario(muebleSchema, valores);
  if (!v.ok) return { ok: false, mensaje: v.mensaje, errores: v.errores };
  return ejecutarAccion(
    PERMISOS.muebleEditar,
    async ({ token }) => {
      const r = await actualizarMueble(token, id, construirDto(valores));
      return r.message || "Mueble actualizado correctamente.";
    },
    [RUTAS.tributariaMueble],
  );
}

export async function cambiarEstadoMuebleAction(
  id: string,
): Promise<ResultadoAccion> {
  return ejecutarAccion(
    PERMISOS.muebleEstado,
    async ({ token }) => {
      const r = await cambiarEstadoMueble(token, id);
      return r.message || "Estado del mueble actualizado.";
    },
    [RUTAS.tributariaMueble],
  );
}

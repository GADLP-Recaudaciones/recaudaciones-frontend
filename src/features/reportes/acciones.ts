"use server";

import { Buffer } from "node:buffer";
import { ejecutarLectura } from "@/features/seguridad/auth/services/accion-protegida";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { solicitar } from "@/lib/http/cliente-seguridad";
import type {
  ArchivoReporte,
  ArancelDetalleReporte,
  CuentaBancariaReporte,
  FiltrosReporte,
  ModuloReporte,
  VistaPreviaReporte,
  FormatoReporte,
  UsuarioFiltroReporte,
} from "./tipos";

function permisoDe(modulo: ModuloReporte) {
  return modulo === "tributaria"
    ? PERMISOS.TributariaTransmisionVer
    : PERMISOS.tramiteArancelTramiteVer;
}

function consulta(filtros: FiltrosReporte, rolActivo?: string) {
  const conRol = rolActivo ? { ...filtros, rol_activo: rolActivo } : filtros;
  return Object.fromEntries(
    Object.entries(conRol)
      .filter(([, valor]) =>
        Array.isArray(valor) ? valor.length > 0 : Boolean(valor),
      )
      .map(([clave, valor]) => [
        clave,
        Array.isArray(valor) ? valor.join(",") : valor,
      ]),
  );
}

export async function listarReporteAction(
  modulo: ModuloReporte,
  filtros: FiltrosReporte,
  rolActivo?: string,
) {
  return ejecutarLectura(permisoDe(modulo), ({ token }) =>
    solicitar<VistaPreviaReporte>(`/reportes/${modulo}`, {
      token,
      query: consulta(filtros, rolActivo),
    }),
  );
}

export async function listarCuentasBancariasReporteAction(
  modulo: ModuloReporte,
  rolActivo?: string,
) {
  return ejecutarLectura(permisoDe(modulo), ({ token }) =>
    solicitar<CuentaBancariaReporte[]>("/reportes/cuentas-bancarias", {
      token,
      query: {
        modulo,
        ...(rolActivo ? { rol_activo: rolActivo } : {}),
      },
    }),
  );
}

export async function listarArancelesDetalleReporteAction(
  modulo: ModuloReporte,
) {
  return ejecutarLectura(permisoDe(modulo), ({ token }) =>
    solicitar<ArancelDetalleReporte[]>("/reportes/aranceles-detalle", {
      token,
    }),
  );
}

export async function listarUsuariosFiltroReporteAction(modulo: ModuloReporte) {
  return ejecutarLectura(permisoDe(modulo), ({ token }) =>
    solicitar<UsuarioFiltroReporte[]>("/reportes/usuarios-filtro", { token }),
  );
}

export async function exportarReporteAction(
  modulo: ModuloReporte,
  formato: FormatoReporte,
  filtros: FiltrosReporte,
  rolActivo?: string,
): Promise<
  { ok: true; datos: ArchivoReporte } | { ok: false; mensaje: string }
> {
  return ejecutarLectura(permisoDe(modulo), async ({ token }) => {
    const base =
      process.env.SECURITY_API_URL ??
      process.env.NEXT_PUBLIC_RECAUDACIONES_API_URL;
    if (!base)
      throw new Error("No se configuró la dirección del servicio de reportes.");
    const parametros = new URLSearchParams(
      consulta(filtros, rolActivo) as Record<string, string>,
    );
    const qs = parametros.size ? `?${parametros.toString()}` : "";
    const respuesta = await fetch(
      `${base.replace(/\/+$/, "")}/reportes/${modulo}/exportar/${formato}${qs}`,
      { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
    );
    if (!respuesta.ok) {
      const error = (await respuesta.json().catch(() => null)) as {
        message?: string | string[];
      } | null;
      const mensaje = Array.isArray(error?.message)
        ? error.message.join(" ")
        : error?.message;
      throw new Error(mensaje || "No se pudo generar el reporte.");
    }
    const disposicion = respuesta.headers.get("content-disposition") ?? "";
    const nombre = disposicion.match(/filename="?([^";]+)"?/i)?.[1];
    return {
      filename: nombre || `${modulo}.${formato === "excel" ? "xlsx" : "pdf"}`,
      contentType:
        respuesta.headers.get("content-type") || "application/octet-stream",
      base64: Buffer.from(await respuesta.arrayBuffer()).toString("base64"),
    };
  });
}

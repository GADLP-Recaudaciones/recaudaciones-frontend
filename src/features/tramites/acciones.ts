'use server';

import { PERMISOS, RUTAS } from '@/features/seguridad/comun/constantes';
import type { ParametrosListado, ResultadoListado } from '@/features/seguridad/comun/tipos';
import { ejecutarAccion, ejecutarLectura } from '@/features/seguridad/auth/services/accion-protegida';
import { crearTipoTramite, listarTiposTramite, listarTramites } from './services/servicio-tramites';
import type { ResultadoTiposTramite, TipoTramite, Tramite } from './tipos';

export async function listarTramitesAction(params: ParametrosListado): Promise<ResultadoListado<Tramite>> {
  const result = await ejecutarLectura(PERMISOS.tramiteVer, ({ token }) => listarTramites(token, params));
  return result.ok ? { ok: true, pagina: result.datos } : { ok: false, mensaje: result.mensaje };
}

export async function listarTiposTramiteAction(grupo?: TipoTramite['grupo']): Promise<ResultadoTiposTramite> {
  const result = await ejecutarLectura(PERMISOS.tipoTramiteVer, ({ token }) => listarTiposTramite(token, grupo));
  return result.ok ? { ok: true, tipos: result.datos } : { ok: false, mensaje: result.mensaje };
}

export async function crearTipoTramiteAction(data: { nombre: string; grupo: TipoTramite['grupo']; descripcion?: string }) {
  const nombre = data.nombre.trim();
  if (!nombre) return { ok: false as const, mensaje: 'El nombre del tipo de trámite es obligatorio.' };
  return ejecutarAccion(PERMISOS.tipoTramiteCrear, async ({ token }) => {
    const tipo = await crearTipoTramite(token, { nombre, grupo: data.grupo, descripcion: data.descripcion?.trim() || undefined });
    return `Tipo de trámite ${tipo.nombre} registrado correctamente.`;
  }, [RUTAS.tramiteTipos]);
}

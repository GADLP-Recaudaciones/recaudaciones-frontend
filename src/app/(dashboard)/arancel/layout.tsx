import { redirect } from "next/navigation";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { puedeAlguno } from "@/features/seguridad/auth/contexto";
import { exigirSesion } from "@/features/seguridad/auth/services/sesion";
import { opcionesCuentasBancarias } from "@/features/catalogos/cuentas-bancarias/services/servicio-cuentas-bancarias";
import { opcionesUnidadesOrganizacionales } from "@/features/seguridad/unidad-organizacional/services/servicios.unidad-organizacional";
import { opcionesRequisitosCatalogo } from "@/features/catalogos/requisitos/services/servicio-requisitos";
import { opcionesArancelesDetalle } from "@/features/aranceles/detalles/services/servicio-detalles";
import { opcionesArancelesGenerales } from "@/features/aranceles/aranceles-generales/services/servicio-aranceles-generales";
import { opcionesTarifas } from "@/features/aranceles/tarifas/services/servicio-tarifas";
import { opcionesTiposTramite } from "@/features/aranceles/tipos-tramite/services/servicio-tipos-tramite";
import { ArancelOpcionesProvider } from "@/features/aranceles/comun/components/ArancelOpciones";

/**
 * Módulo: Aranceles
 * Archivo: arancel/layout.tsx
 *
 * Puerta del área de aranceles. Precarga las opciones que usan las tablas
 * y formularios de tipos de trámite, aranceles, tarifas y rangos.
 */
export const instant = false;

const PERMISOS_AREA = [
  PERMISOS.tipoTramiteVer,
  PERMISOS.arancelGeneralVer,
  PERMISOS.arancelDetalleVer,
  PERMISOS.tarifaVer,
  PERMISOS.arancelRangoVer,
  PERMISOS.arancelRequisitoVer,
];

export default async function ArancelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token, contexto } = await exigirSesion();
  if (!puedeAlguno(contexto, PERMISOS_AREA)) redirect(RUTAS.denegado);

  const [
    unidadesOrganizacionales,
    cuentas,
    tiposTramite,
    arancelesGenerales,
    arancelesDetalle,
    tarifas,
    requisitos,
  ] = await Promise.all([
    opcionesUnidadesOrganizacionales(token),
    opcionesCuentasBancarias(token),
    opcionesTiposTramite(token),
    opcionesArancelesGenerales(token),
    opcionesArancelesDetalle(token),
    opcionesTarifas(token),
    opcionesRequisitosCatalogo(token),
  ]);

  return (
    <ArancelOpcionesProvider
      unidadesOrganizacionales={unidadesOrganizacionales}
      cuentas={cuentas}
      tiposTramite={tiposTramite}
      arancelesGenerales={arancelesGenerales}
      arancelesDetalle={arancelesDetalle}
      tarifas={tarifas}
      requisitos={requisitos}
    >
      {children}
    </ArancelOpcionesProvider>
  );
}

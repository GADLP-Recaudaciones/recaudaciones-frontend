import { redirect } from "next/navigation";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { puedeAlguno } from "@/features/seguridad/auth/contexto";
import { exigirSesion } from "@/features/seguridad/auth/services/sesion";
import { opcionesCuentasBancarias } from "@/features/catalogos/cuentas-bancarias/services/servicio-cuentas-bancarias";
import { opcionesUnidadesOrganizacionales } from "@/features/seguridad/unidad-organizacional/services/servicios.unidad-organizacional";
import { opcionesRequisitosCatalogo } from "@/features/catalogos/requisitos/services/servicio-requisitos";
import { opcionesArancelesDetalle } from "@/features/aranceles/detalles/services/servicio-detalles";
import { opcionesArancelesGenerales } from "@/features/aranceles/arancel-general/services/servicio-aranceles-generales";
import { ArancelOpcionesProvider } from "@/features/aranceles/comun/components/ArancelOpciones";
import { opcionesTiposArancel } from "@/features/aranceles/arancel-tipo/services/arancel-tipo.service";
import { opcionesUnidadOrganizacional } from "@/features/seguridad/unidad-organizacional/services/servicios.unidad-organizacional";
import { opcionesUnidadEjecutora } from "@/features/aranceles/unidad-ejecutora/service/unidad-ejecutora.service";
/**
 * Módulo: Aranceles
 * Archivo: arancel/layout.tsx
 *
 * Puerta del área de aranceles. Precarga las opciones que usan las tablas
 * y formularios de tipos de trámite, aranceles, tarifas y rangos.
 */
export const instant = false;

const PERMISOS_AREA = [
  PERMISOS.arancelTipoVer,
  PERMISOS.arancelGeneralVer,
  PERMISOS.arancelDetalleVer,
  PERMISOS.arancelTarifaVer,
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
    arancelesTipo,
    arancelesGenerales,
    arancelesDetalle,
    requisitosCatalogo,
    unidadOrganizacional,
    unidadEjecutora,
  ] = await Promise.all([
    opcionesUnidadesOrganizacionales(token),
    opcionesCuentasBancarias(token),
    opcionesTiposArancel(token),
    opcionesArancelesGenerales(token),
    opcionesArancelesDetalle(token),
    opcionesUnidadOrganizacional(token),
    opcionesUnidadEjecutora(token),
    opcionesRequisitosCatalogo(token),
  ]);

  return (
    <ArancelOpcionesProvider
      unidadesOrganizacionales={unidadesOrganizacionales}
      cuentas={cuentas}
      arancelTipo={arancelesTipo}
      arancelesGenerales={arancelesGenerales}
      arancelesDetalle={arancelesDetalle}
      requisitosCatalogo={requisitosCatalogo}
      unidadOrganizacional={unidadOrganizacional}
      unidadEjecutora={unidadEjecutora}
    >
      {children}
    </ArancelOpcionesProvider>
  );
}

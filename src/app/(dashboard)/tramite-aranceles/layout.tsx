import { ModuleTabs } from "@/common/components/ModuleTabs";
import {
  MODULOS,
  PERMISOS,
  RUTAS,
} from "@/features/seguridad/comun/constantes";
import { puedePermiso } from "@/features/seguridad/auth/contexto";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";

export const instant = false;

const SECCIONES_TABS = [
  { href: RUTAS.tramiteVutAtencion, label: "Atención" },
  { href: RUTAS.tramiteVutExpedientes, label: "Expedientes" },
  {
    href: RUTAS.tramiteVutReportes,
    label: "Reportes",
    permiso: PERMISOS.tramiteArancelTramiteVer,
  },
];

export default async function TramiteArancelesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { contexto } = await exigirModulo(MODULOS.tramitesVutCodigos);

  return (
    <>
      <ModuleTabs
        basePath={RUTAS.tramitesVut}
        items={SECCIONES_TABS.filter(
          (item) => !item.permiso || puedePermiso(contexto, item.permiso),
        )}
        ariaLabel="Secciones de Liquidación de Aranceles"
      />
      {children}
    </>
  );
}

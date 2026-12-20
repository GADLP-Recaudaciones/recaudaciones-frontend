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
  { href: "/tramites/registro", label: "Registro", permiso: PERMISOS.tramiteVer },
  { href: "/tramites/pagos", label: "Pagos", permiso: PERMISOS.pagoVer },
  { href: RUTAS.tramiteTipos, label: "Tipos", permiso: PERMISOS.tipoTramiteVer },
];

export default async function TramitesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { contexto } = await exigirModulo(MODULOS.tramites);

  return (
    <>
      <ModuleTabs
        basePath={RUTAS.tramites}
        items={SECCIONES_TABS.filter((item) => puedePermiso(contexto, item.permiso))}
        ariaLabel="Secciones de Gestión de Trámites"
      />
      {children}
    </>
  );
}

import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaUnidadesOrganizacionales } from "@/features/seguridad/unidad-organizacional/components/TablaUnidad-Organizacional";

/**
 * Módulo: Seguridad / Unidad Organizacional
 * Archivo: unidad-organizacional/page.tsx
 *
 * Página protegida por `UNIDADORGANIZACIONAL_VER` en el servidor. La tabla y sus
 * acciones se renderizan en cliente, pero cada Server Action revalida el
 * permiso antes de escribir.
 */
export const instant = false;

export default async function UnidadOrganizacionalPages() {
  await exigirPermiso(PERMISOS.unidadOrganizacionalVer);

  return (
    <>
      <PageHeader
        title="Unidad Organizacional"
        subtitle="Organigrama habilitado en el sistema."
      />
      <TablaUnidadesOrganizacionales />
    </>
  );
}

import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaPermisos } from "@/features/seguridad/permisos/components/TablaPermisos";

/**
 * Módulo: Seguridad / Permisos
 * Archivo: permisos/page.tsx
 *
 * Página protegida por `PERMISO_VER`.
 */
export const instant = false;

export default async function PermisosPage() {
  await exigirPermiso(PERMISOS.permisoVer);

  return (
    <>
      <PageHeader
        title="Permisos"
        subtitle="Acciones autorizables que se asignan a los roles por módulo."
      />
      <TablaPermisos />
    </>
  );
}

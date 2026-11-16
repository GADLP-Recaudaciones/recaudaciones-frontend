import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaModulos } from "@/features/seguridad/modulos/components/TablaModulos";

/**
 * Módulo: Seguridad / Módulos
 * Archivo: modulos/page.tsx
 *
 * Página protegida por `MODULO_VER`.
 */
export const instant = false;

export default async function ModulosPage() {
  await exigirPermiso(PERMISOS.moduloVer);

  return (
    <>
      <PageHeader
        title="Módulos"
        subtitle="Catálogo de módulos funcionales y su ruta de navegación."
      />
      <TablaModulos />
    </>
  );
}

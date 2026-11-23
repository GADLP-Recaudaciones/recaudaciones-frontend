import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaUnidadesEjecutoras } from "@/features/aranceles/unidad-ejecutora/components/TablaUnidadEjecutora";

export const instant = false;

export default async function UnidadEjecutoraPage() {
  await exigirPermiso(PERMISOS.unidadEjecutoraVer);
  return (
    <>
      <PageHeader
        title="Unidades ejecutoras"
        subtitle="Administración de las unidades responsables de ejecutar los trámites, vinculadas a un tipo de arancel y una unidad organizacional."
      />
      <TablaUnidadesEjecutoras />
    </>
  );
}

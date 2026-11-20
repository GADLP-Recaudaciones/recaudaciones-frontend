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
        title="Unidades Ejecutoras"
        subtitle="Gestión y administración de las dependencias responsables de ejecutar los trámites."
      />
      <TablaUnidadesEjecutoras />
    </>
  );
}

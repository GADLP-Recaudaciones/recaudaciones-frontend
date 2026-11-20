import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaArancelesGenerales } from "@/features/aranceles/aranceles-generales/components/TablaArancelesGenerales";

export const instant = false;

export default async function ArancelesPage() {
  await exigirPermiso(PERMISOS.arancelGeneralVer);
  return (
    <>
      <PageHeader
        title="Aranceles"
        subtitle="Aranceles generales por unidad organizacional y cuenta bancaria de destino."
      />
      <TablaArancelesGenerales />
    </>
  );
}

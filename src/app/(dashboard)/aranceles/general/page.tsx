import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaArancelGeneral } from "@/features/aranceles/arancel-general/components/TablaArancelGeneral";

export const instant = false;

export default async function ArancelesPage() {
  await exigirPermiso(PERMISOS.arancelGeneralVer);
  return (
    <>
      <PageHeader
        title="Aranceles"
        subtitle="Aranceles generales por unidad organizacional y cuenta bancaria de destino."
      />
      <TablaArancelGeneral />
    </>
  );
}

import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaArancelesRequisito } from "@/features/aranceles/requisitos/components/TablaArancelesRequisito";

export const instant = false;

export default async function RequisitosTramitePage() {
  await exigirPermiso(PERMISOS.arancelRequisitoVer);
  return (
    <>
      <PageHeader
        title="Requisitos de arancel"
        subtitle="Gestión de los documentos y requisitos exigidos para cada detalle de arancel, estableciendo el orden de presentación."
      />
      <TablaArancelesRequisito />
    </>
  );
}

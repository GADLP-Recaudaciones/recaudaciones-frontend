import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaRequisitos } from "@/features/catalogos/requisitos/components/TablaRequisitos";

export const instant = false;

export default async function RequisitosPage() {
  await exigirPermiso(PERMISOS.requisitoVer);
  return (
    <>
      <PageHeader
        title="Requisitos"
        subtitle="Documentos exigidos que luego se asocian a cada tipo de trámite."
      />
      <TablaRequisitos />
    </>
  );
}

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
        title="Requisitos del trámite"
        subtitle="Documentos exigidos por el detalle del tramite y su orden."
      />
      <TablaArancelesRequisito />
    </>
  );
}

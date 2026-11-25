import { PageHeader } from "@/common/components/PageHeader";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { TablaSubtiposTramite } from "@/features/tributaria/subtipo-tramite/components/TablaSubtiposTramite";

export const instant = false;

export default async function SubtiposTramitePage() {
  await exigirPermiso(PERMISOS.tipoTramiteTributarioVer);

  return (
    <>
      <PageHeader
        title="Subtipos de trámite"
        subtitle="Asocie los subtipos a los tipos de trámite del área Tributaria."
      />
      <TablaSubtiposTramite />
    </>
  );
}

import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaTiposArancel } from "@/features/aranceles/arancel-tipo/components/TablaArancelTipo";

export const instant = false;

export default async function ArancelTipoPage() {
  await exigirPermiso(PERMISOS.arancelTipoVer);
  return (
    <>
      <PageHeader
        title="Tipos de arancel"
        subtitle="Configuración de los tipos de arancel y sus grupos de clasificación para organizar los trámites según su naturaleza."
      />
      <TablaTiposArancel />
    </>
  );
}

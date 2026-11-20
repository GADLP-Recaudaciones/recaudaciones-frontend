import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaTiposTramite } from "@/features/aranceles/tipos-tramite/components/TablaTiposTramite";

export const instant = false;

export default async function TiposTramitePage() {
  await exigirPermiso(PERMISOS.tipoTramiteVer);
  return (
    <>
      <PageHeader
        title="Tipos de trámite"
        subtitle="Catálogo de trámites con su tipo VUT, unidad organizacional ejecutora y reglas de flujo."
      />
      <TablaTiposTramite />
    </>
  );
}

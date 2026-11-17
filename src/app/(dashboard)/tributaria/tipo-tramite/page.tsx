import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaTiposTramite } from "@/features/tributaria/tipo-tramite/components/TablaTiposTramite";

export const instant = false;

export default async function TiposTramitePage() {
  await exigirPermiso(PERMISOS.tipoTramiteTributarioVer);
  return (
    <>
      <PageHeader
        title="Tipos de trámite tributario"
        subtitle="Clasificación de los trámites tributarios del sistema."
      />
      <TablaTiposTramite />
    </>
  );
}
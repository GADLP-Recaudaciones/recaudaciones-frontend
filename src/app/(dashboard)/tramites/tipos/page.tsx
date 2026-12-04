import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import { GestionTiposTramite } from "@/features/tramites/components/GestionTiposTramite";

export const instant = false;

export default async function TiposTramitePage() {
  await exigirModulo(MODULOS.tramites);
  return (
    <>
      <PageHeader
        title="Tipos de trámite"
        subtitle="Administración y configuración de los tipos de trámite."
      />
      <GestionTiposTramite />
    </>
  );
}

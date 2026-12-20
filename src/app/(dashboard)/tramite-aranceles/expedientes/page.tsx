import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import { TablaTramites } from "@/features/tramite-vut/components/TablaTramites";

export const instant = false;

export default async function TramitesVutPage() {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  return (
    <>
      <PageHeader
        title="Atenciones de trámites de aranceles"
        subtitle="Gestione las atenciones y consulte los trámites registrados. La lista se ordena por fecha de ingreso más reciente y se puede acotar por etapa o fecha."
      />
      <TablaTramites />
    </>
  );
}

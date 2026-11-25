import { PageHeader } from "@/common/components/PageHeader";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { TablaAlicuotas } from "@/features/tributaria/alicuota/components/TablaAlicuotas";

export const instant = false;

export default async function AlicuotasPage() {
  await exigirPermiso(PERMISOS.tipoTramiteTributarioVer);

  return (
    <>
      <PageHeader
        title="Alícuotas tributarias"
        subtitle="Administre los porcentajes por parentesco y tipo de trámite, junto con sus periodos de vigencia."
      />
      <TablaAlicuotas />
    </>
  );
}

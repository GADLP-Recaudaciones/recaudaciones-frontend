import { PageHeader } from "@/common/components/PageHeader";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { TablaCalculosTributarios } from "@/features/tributaria/calculo-tributario/components/TablaCalculosTributarios";

export default async function CalculosTributariosPage() {
  await exigirPermiso(PERMISOS.transmisionVer);

  return (
    <>
      <PageHeader
        title="Cálculos tributarios"
        subtitle="Consulte las liquidaciones calculadas, su base imponible, alícuota y total a pagar."
      />
      <TablaCalculosTributarios />
    </>
  );
}

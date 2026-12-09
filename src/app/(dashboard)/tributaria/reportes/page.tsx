import { PageHeader } from "@/common/components/PageHeader";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { ReportesPageClient } from "@/features/reportes/components/ReportesPageClient";

export const instant = false;

export default async function ReportesTributariosPage() {
  await exigirPermiso(PERMISOS.transmisionVer);

  return (
    <>
      <PageHeader
        title="Reportes tributarios"
        subtitle="Consulte las transmisiones, liquidaciones y pagos registrados."
      />
      <ReportesPageClient modulo="tributaria" />
    </>
  );
}

import { PageHeader } from "@/common/components/PageHeader";
import {
  exigirModulo,
  exigirPermiso,
} from "@/features/seguridad/auth/services/guardias";
import { MODULOS, PERMISOS } from "@/features/seguridad/comun/constantes";
import { ReportesPageClient } from "@/features/reportes/components/ReportesPageClient";

export const instant = false;

export default async function ReportesTramitesArancelesPage() {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  await exigirPermiso(PERMISOS.tramiteArancelTramiteVer);

  return (
    <>
      <PageHeader
        title="Reportes de trámites aranceles"
        subtitle="Consulte ingresos, liquidaciones, pagos y entregas de trámites arancelarios."
      />
      <ReportesPageClient modulo="tramite-aranceles" />
    </>
  );
}

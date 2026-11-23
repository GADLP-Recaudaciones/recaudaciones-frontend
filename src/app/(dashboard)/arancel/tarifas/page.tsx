import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaTarifas } from "@/features/aranceles/arancel-tarifa/components/TablaTarifas";

export const instant = false;

export default async function TarifasPage() {
  await exigirPermiso(PERMISOS.arancelTarifaVer);
  return (
    <>
      <PageHeader
        title="Tarifas de arancel"
        subtitle="Administración de los montos económicos asignados a cada detalle de arancel y sus referencias de aprobación."
      />
      <TablaTarifas />
    </>
  );
}

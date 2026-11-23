import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaArancelesDetalle } from "@/features/aranceles/detalles/components/TablaArancelesDetalle";

export const instant = false;

export default async function DetallesPage() {
  await exigirPermiso(PERMISOS.arancelDetalleVer);
  return (
    <>
      <PageHeader
        title="Detalles de arancel"
        subtitle="Gestión de los conceptos específicos asociados a cada arancel general, que definen los servicios sujetos a cobro."
      />
      <TablaArancelesDetalle />
    </>
  );
}

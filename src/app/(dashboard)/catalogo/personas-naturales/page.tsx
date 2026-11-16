import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaPersonasNaturales } from "@/features/catalogos/personas-naturales/components/TablaPersonasNaturales";

export const instant = false;

export default async function PersonasNaturalesPage() {
  await exigirPermiso(PERMISOS.personaNaturalVer);
  return (
    <>
      <PageHeader
        title="Personas naturales"
        subtitle="Registro de contribuyentes y ciudadanos que realizan trámites."
      />
      <TablaPersonasNaturales />
    </>
  );
}

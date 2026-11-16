import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaUfv } from "@/features/catalogos/ufv/components/TablaUfv";

export const instant = false;

export default async function UfvPage() {
  await exigirPermiso(PERMISOS.ufvVer);
  return (
    <>
      <PageHeader
        title="UFV"
        subtitle="Valores diarios de la Unidad de Fomento a la Vivienda."
      />
      <TablaUfv />
    </>
  );
}

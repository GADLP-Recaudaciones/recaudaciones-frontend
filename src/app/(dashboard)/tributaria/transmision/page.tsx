import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaTransmisiones } from "@/features/tributaria/transmision/components/TablaTransmisiones";

export const instant = false;

export default async function TransmisionesPage() {
  await exigirPermiso(PERMISOS.transmisionVer);
  return (
    <>
      <PageHeader
        title="Transmisiones"
        subtitle="Consulta las transmisiones patrimoniales registradas."
      />
      <TablaTransmisiones />
    </>
  );
}

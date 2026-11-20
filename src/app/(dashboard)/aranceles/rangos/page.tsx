import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaArancelesRango } from "@/features/aranceles/rangos/components/TablaArancelesRango";

export const instant = false;

export default async function RangosPage() {
  await exigirPermiso(PERMISOS.arancelRangoVer);
  return (
    <>
      <PageHeader
        title="Rangos de tarifa"
        subtitle="Base fija, porcentaje y excedente para tarifas de monto variable."
      />
      <TablaArancelesRango />
    </>
  );
}

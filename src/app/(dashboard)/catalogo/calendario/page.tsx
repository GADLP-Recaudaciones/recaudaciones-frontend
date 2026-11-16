import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaCalendario } from "@/features/catalogos/calendario/components/TablaCalendario";

export const instant = false;

export default async function CalendarioPage() {
  await exigirPermiso(PERMISOS.calendarioVer);
  return (
    <>
      <PageHeader
        title="Calendario"
        subtitle="Días hábiles, feriados y fechas no laborables para el cómputo de plazos."
      />
      <TablaCalendario />
    </>
  );
}

import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaIntereses } from "@/features/catalogos/intereses/components/TablaIntereses";

export const instant = false;

export default async function InteresesPage() {
  await exigirPermiso(PERMISOS.interesVer);
  return (
    <>
      <PageHeader
        title="Intereses"
        subtitle="Valores de interés publicados por fecha para el cálculo de moras."
      />
      <TablaIntereses />
    </>
  );
}

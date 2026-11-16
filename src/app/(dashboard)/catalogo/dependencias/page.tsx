import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaDependencias } from "@/features/catalogos/dependencias/components/TablaDependencias";

export const instant = false;

export default async function DependenciasPage() {
  await exigirPermiso(PERMISOS.dependenciaVer);
  return (
    <>
      <PageHeader
        title="Dependencias"
        subtitle="Unidades organizacionales que ejecutan trámites y recaudan."
      />
      <TablaDependencias />
    </>
  );
}

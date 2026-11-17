import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaMuebles } from "@/features/tributaria/mueble/components/TablaMuebles";

export const instant = false;

export default async function MueblesPage() {
  await exigirPermiso(PERMISOS.muebleVer);
  return (
    <>
      <PageHeader
        title="Muebles"
        subtitle="Registro de bienes muebles para trámites tributarios."
      />
      <TablaMuebles />
    </>
  );
}
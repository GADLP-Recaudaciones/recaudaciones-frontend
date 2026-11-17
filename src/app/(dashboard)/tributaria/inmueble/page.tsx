import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaInmuebles } from "@/features/tributaria/inmueble/components/TablaInmuebles";

export const instant = false;

export default async function InmueblesPage() {
  await exigirPermiso(PERMISOS.inmuebleVer);
  return (
    <>
      <PageHeader
        title="Inmuebles"
        subtitle="Registro de bienes inmuebles para trámites tributarios."
      />
      <TablaInmuebles />
    </>
  );
}
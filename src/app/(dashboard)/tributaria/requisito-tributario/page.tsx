import { PageHeader } from "@/common/components/PageHeader";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { TablaRequisitosTributarios } from "@/features/tributaria/requisitos/components/TablaRequisitosTributarios";

export const instant = false;

export default async function RequisitosTributariosPage() {
  await exigirPermiso(PERMISOS.requisitoVer);

  return (
    <>
      <PageHeader
        title="Requisitos tributarios"
        subtitle="Configure los requisitos del catálogo para cada tipo de trámite Tributario."
      />
      <TablaRequisitosTributarios />
    </>
  );
}

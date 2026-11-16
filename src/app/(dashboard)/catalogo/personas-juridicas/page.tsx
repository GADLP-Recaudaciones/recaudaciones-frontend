import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaPersonasJuridicas } from "@/features/catalogos/personas-juridicas/components/TablaPersonasJuridicas";

export const instant = false;

export default async function PersonasJuridicasPage() {
  await exigirPermiso(PERMISOS.personaJuridicaVer);
  return (
    <>
      <PageHeader
        title="Personas jurídicas"
        subtitle="Empresas y entidades con NIT que realizan trámites."
      />
      <TablaPersonasJuridicas />
    </>
  );
}

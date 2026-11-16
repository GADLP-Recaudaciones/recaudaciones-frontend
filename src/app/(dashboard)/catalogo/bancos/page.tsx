import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaBancos } from "@/features/catalogos/bancos/components/TablaBancos";

export const instant = false;

export default async function BancosPage() {
  await exigirPermiso(PERMISOS.bancoVer);
  return (
    <>
      <PageHeader title="Bancos" subtitle="Entidades financieras registradas en el sistema." />
      <TablaBancos />
    </>
  );
}

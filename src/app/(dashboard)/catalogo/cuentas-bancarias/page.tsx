import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaCuentasBancarias } from "@/features/catalogos/cuentas-bancarias/components/TablaCuentasBancarias";

export const instant = false;

export default async function CuentasPage() {
  await exigirPermiso(PERMISOS.cuentaBancariaVer);
  return (
    <>
      <PageHeader
        title="Cuentas bancarias"
        subtitle="Cuentas recaudadoras asociadas a un banco y, opcionalmente, a una dependencia."
      />
      <TablaCuentasBancarias />
    </>
  );
}

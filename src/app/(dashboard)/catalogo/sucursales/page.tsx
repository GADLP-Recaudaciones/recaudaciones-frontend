import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { TablaSucursales } from "@/features/catalogos/sucursales/components/TablaSucursales";

export const instant = false;

export default async function SucursalesPage() {
  await exigirPermiso(PERMISOS.sucursalVer);
  return (
    <>
      <PageHeader
        title="Sucursales"
        subtitle="Sedes operativas de la institución y sus ventanillas."
      />
      <TablaSucursales />
    </>
  );
}
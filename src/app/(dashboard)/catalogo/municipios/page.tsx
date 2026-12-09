import { PageHeader } from "@/common/components/PageHeader";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { listarProvinciasMunicipio } from "@/features/catalogos/municipios/services/servicio-municipios";
import { TablaMunicipios } from "@/features/catalogos/municipios/components/TablaMunicipios";

export const instant = false;

export default async function MunicipiosPage() {
  const { token } = await exigirPermiso(PERMISOS.municipioVer);
  const provincias = await listarProvinciasMunicipio(token).catch(() => []);

  return (
    <>
      <PageHeader title="Municipios" subtitle="Administre los municipios y su relación geográfica con provincias y departamentos." />
      <TablaMunicipios provincias={provincias} />
    </>
  );
}

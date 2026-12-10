import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import { SolicitudTramiteVut } from "@/features/tramite-vut/components/SolicitudTramiteVut";

export const instant = false;

export default async function SolicitudVutPage({
  searchParams,
}: {
  searchParams: Promise<{ nuevo?: string; id?: string }>;
}) {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  const { nuevo, id } = await searchParams;

  return (
    <>
      <PageHeader
        title={id ? "Editar solicitud" : "Atender un Trámite de Arancel"}
        subtitle={
          id
            ? "Actualice el tipo de atención, el servicio y las personas vinculadas."
            : "Recorra la atención paso a paso y consulte qué falta para continuar."
        }
      />
      <SolicitudTramiteVut key={id ?? nuevo ?? "inicial"} tramiteId={id} />
    </>
  );
}

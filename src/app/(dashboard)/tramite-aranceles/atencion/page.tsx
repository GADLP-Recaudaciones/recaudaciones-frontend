import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import { SolicitudTramiteVut } from "@/features/tramite-vut/components/SolicitudTramiteVut";

export const instant = false;

export default async function SolicitudVutPage({
  searchParams,
}: {
  searchParams: Promise<{ nuevo?: string }>;
}) {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  const { nuevo } = await searchParams;
  return (
    <>
      <PageHeader
        title="Atender un Trámite de Arancel"
        subtitle="Recorra la atención paso a paso y consulte qué falta para continuar."
      />
      <SolicitudTramiteVut key={nuevo ?? "inicial"} />
    </>
  );
}

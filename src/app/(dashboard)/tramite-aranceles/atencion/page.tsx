import { Alert } from "@mui/material";
import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import { obtenerAtencionVutActionTA } from "@/features/tramite-vut/acciones";
import { DetalleAtencionVut } from "@/features/tramite-vut/components/DetalleAtencionVut";
import { SolicitudTramiteVut } from "@/features/tramite-vut/components/SolicitudTramiteVut";

export const instant = false;

export default async function SolicitudVutPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; nuevo?: string }>;
}) {
  await exigirModulo(MODULOS.tramitesVutCodigos);

  const { id, nuevo } = await searchParams;

  if (id) {
    const resultado = await obtenerAtencionVutActionTA(id);

    if (!resultado.ok) {
      return (
        <>
          <PageHeader title="Atender un Trámite de Arancel" />
          <Alert severity="error">{resultado.mensaje}</Alert>
        </>
      );
    }

    return (
      <>
        <PageHeader
          title="Atender un Trámite de Arancel"
          subtitle="Continúe con la información del trámite."
        />
        <SolicitudTramiteVut key={id} atencionInicial={resultado.atencion} />
      </>
    );
  }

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

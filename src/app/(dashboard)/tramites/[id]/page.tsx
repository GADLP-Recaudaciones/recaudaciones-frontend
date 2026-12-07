import { redirect } from 'next/navigation';
import { Alert } from '@mui/material';
import { PageHeader } from '@/common/components/PageHeader';
import { exigirModulo } from '@/features/seguridad/auth/services/guardias';
import { MODULOS } from '@/features/seguridad/comun/constantes';
import { DetalleTransmisionPage } from '@/features/tributaria/transmision/components/DetalleTransmisionPage';
import { resolverDetalleTramiteAction } from '@/features/tramites/acciones';

export const instant = false;

export default async function TramiteDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await exigirModulo(MODULOS.tramites);
  const { id } = await params;

  const resultado = await resolverDetalleTramiteAction(id);

  if (!resultado.ok) {
    return (
      <>
        <PageHeader
          title="Detalle del trámite"
          subtitle="Consulta integral del expediente."
        />
        <Alert severity="error">{resultado.mensaje}</Alert>
      </>
    );
  }

  if (resultado.grupo === 'ARANCEL') {
    redirect(`/tramite-aranceles/expedientes/${encodeURIComponent(id)}/resumen`);
  }

  return <DetalleTransmisionPage transmisionId={resultado.transmisionId} />;
}
import { Alert } from '@mui/material';
import { PageHeader } from '@/common/components/PageHeader';
import { exigirModulo } from '@/features/seguridad/auth/services/guardias';
import { MODULOS } from '@/features/seguridad/comun/constantes';
import { DetallePagoTramite } from '@/features/tramites/components/DetallePagoTramite';
import { obtenerPagoDetalleAction } from '@/features/tramites/acciones';

export const instant = false;

export default async function DetallePagoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await exigirModulo(MODULOS.tramites);
  const { id } = await params;
  const resultado = await obtenerPagoDetalleAction(id);
  if (!resultado.ok) {
    return (
      <>
        <PageHeader title="Detalle de pago" subtitle="Consulta del comprobante y su trámite." />
        <Alert severity="error">{resultado.mensaje}</Alert>
      </>
    );
  }
  return <DetallePagoTramite pago={resultado.pago} />;
}
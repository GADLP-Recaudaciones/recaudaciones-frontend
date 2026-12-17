import { PageHeader } from '@/common/components/PageHeader';
import { exigirModulo } from '@/features/seguridad/auth/services/guardias';
import { MODULOS } from '@/features/seguridad/comun/constantes';
import { TablaPagos } from '@/features/tramites/components/TablaPagos';

export const instant = false;

export default async function PagosTramitesPage() {
  await exigirModulo(MODULOS.tramites);
  return (
    <>
      <PageHeader
        title="Pagos de trámites"
        subtitle="Consulta de pagos registrados en pago.pago, ordenados por fecha más reciente. Use los filtros para acotar por estado o fecha."
      />
      <TablaPagos />
    </>
  );
}
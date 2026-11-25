import { PageHeader } from '@/common/components/PageHeader';
import { exigirModulo } from '@/features/seguridad/auth/services/guardias';
import { MODULOS } from '@/features/seguridad/comun/constantes';
import { TablaRegistroTramites } from '@/features/tramites/components/TablaRegistroTramites';

export const instant = false;

export default async function RegistroTramitesPage() {
  await exigirModulo(MODULOS.tramites);
  return <>
    <PageHeader title="Trámites registrados" subtitle="Consulta de registros principales en tramite.tramite, generados automáticamente al iniciar una atención." />
    <TablaRegistroTramites />
  </>;
}

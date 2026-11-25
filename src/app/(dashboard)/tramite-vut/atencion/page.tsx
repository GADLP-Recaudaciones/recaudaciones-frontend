import { PageHeader } from '@/common/components/PageHeader';
import { exigirModulo } from '@/features/seguridad/auth/services/guardias';
import { MODULOS } from '@/features/seguridad/comun/constantes';
import { SolicitudTramiteVut } from '@/features/tramite-vut/components/SolicitudTramiteVut';

export const instant = false;

export default async function SolicitudVutPage() {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  return <>
    <PageHeader title="Iniciar atención VUT" subtitle="Complete la solicitud para registrar el trámite y comenzar la atención." />
    <SolicitudTramiteVut />
  </>;
}

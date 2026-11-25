import { Alert } from '@mui/material';
import { PageHeader } from '@/common/components/PageHeader';
import { exigirModulo } from '@/features/seguridad/auth/services/guardias';
import { MODULOS } from '@/features/seguridad/comun/constantes';
import { obtenerAtencionVutAction } from '@/features/tramite-vut/acciones';
import { DetalleAtencionVut } from '@/features/tramite-vut/components/DetalleAtencionVut';

export const instant = false;

export default async function AtencionVutPage({ params }: { params: Promise<{ id: string }> }) {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  const { id } = await params;
  const resultado = await obtenerAtencionVutAction(id);

  return <>
    <PageHeader title="Atención VUT" subtitle="Consulte los requisitos documentales asociados al trámite." />
    {resultado.ok
      ? <DetalleAtencionVut atencion={resultado.atencion} />
      : <Alert severity="error">{resultado.mensaje}</Alert>}
  </>;
}

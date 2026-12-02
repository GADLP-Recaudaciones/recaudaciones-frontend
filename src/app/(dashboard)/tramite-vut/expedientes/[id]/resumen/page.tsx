import { Alert } from '@mui/material';
import { PageHeader } from '@/common/components/PageHeader';
import { exigirModulo } from '@/features/seguridad/auth/services/guardias';
import { MODULOS } from '@/features/seguridad/comun/constantes';
import { obtenerAtencionVutAction } from '@/features/tramite-vut/acciones';
import { ResumenExpedienteVut } from '@/features/tramite-vut/components/ResumenExpedienteVut';

export const instant = false;

export default async function ResumenExpedienteVutPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ingreso?: string }> }) {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  const { id } = await params;
  const { ingreso } = await searchParams;
  const resultado = await obtenerAtencionVutAction(id, ingreso);

  return <>
    <PageHeader title="Expediente VUT" subtitle="Resumen del trámite, personas vinculadas y avance por pasos." />
    {resultado.ok
      ? <ResumenExpedienteVut atencion={resultado.atencion} />
      : <Alert severity="error">{resultado.mensaje}</Alert>}
  </>;
}

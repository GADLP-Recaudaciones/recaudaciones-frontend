import { Button, Stack } from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { PageHeader } from '@/common/components/PageHeader';
import { exigirModulo } from '@/features/seguridad/auth/services/guardias';
import { MODULOS, RUTAS } from '@/features/seguridad/comun/constantes';
import { TablaTramites } from '@/features/tramite-vut/components/TablaTramites';

export const instant = false;

export default async function TramitesVutPage() {
  await exigirModulo(MODULOS.tramites);
  return <>
    <PageHeader title="Trámites VUT" subtitle="Busque un trámite y consulte el seguimiento de sus documentos." />
    <Stack direction="row" sx={{ mb: 2, justifyContent: 'flex-end' }}>
      <Button href={RUTAS.tramiteVutAtencion} variant="contained" startIcon={<AddOutlinedIcon />}>Iniciar atención</Button>
    </Stack>
    <TablaTramites />
  </>;
}

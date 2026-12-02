import { DashboardCardGrid } from '@/common/components/DashboardCardGrid';
import { PageHeader } from '@/common/components/PageHeader';
import { exigirModulo } from '@/features/seguridad/auth/services/guardias';
import { MODULOS, RUTAS } from '@/features/seguridad/comun/constantes';
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';

export const instant = false;

const SECCIONES = [
  {
    href: RUTAS.tramiteVutAtencion,
    reiniciarFormulario: true,
    title: 'Iniciar atención VUT',
    description: 'Registre la solicitud, el servicio arancelario y la persona solicitante.',
    icon: <AssignmentTurnedInOutlinedIcon fontSize="large" />,
  },
  {
    href: RUTAS.tramiteVutExpedientes,
    title: 'Trámites VUT',
    description: 'Consulte solicitudes y continúe con la revisión de documentos.',
    icon: <FolderOpenOutlinedIcon fontSize="large" />,
  },
];

export default async function TramiteVutPage() {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  return <>
    <PageHeader title="Trámites VUT" subtitle="Esquema tramite_vut: registre atenciones y consulte su seguimiento." />
    <DashboardCardGrid items={SECCIONES} />
  </>;
}

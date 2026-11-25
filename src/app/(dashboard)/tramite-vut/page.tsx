import { DashboardCardGrid } from '@/common/components/DashboardCardGrid';
import { PageHeader } from '@/common/components/PageHeader';
import { exigirModulo } from '@/features/seguridad/auth/services/guardias';
import { MODULOS, RUTAS } from '@/features/seguridad/comun/constantes';
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';

export const instant = false;

const SECCIONES = [
  {
    href: RUTAS.tramiteVutAtencion,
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
  {
    href: RUTAS.tramiteVutTipos,
    title: 'Tipos de atención',
    description: 'Consulte y administre los tipos disponibles para las atenciones VUT.',
    icon: <CategoryOutlinedIcon fontSize="large" />,
  },
];

export default async function TramiteVutPage() {
  await exigirModulo(MODULOS.tramites);
  return <>
    <PageHeader title="Trámite VUT" subtitle="Seleccione una opción para registrar y dar seguimiento a las atenciones." />
    <DashboardCardGrid items={SECCIONES} />
  </>;
}

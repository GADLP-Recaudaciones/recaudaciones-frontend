import { DashboardCardGrid } from "@/common/components/DashboardCardGrid";
import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS, RUTAS } from "@/features/seguridad/comun/constantes";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";

export const instant = false;

const SECCIONES = [
  {
    href: RUTAS.tramiteVutAtencion,
    reiniciarFormulario: true,
    title: "Iniciar atención - Trámite Aranceles",
    description:
      "Registre la solicitud, el servicio arancelario y la persona solicitante.",
    icon: <AssignmentTurnedInOutlinedIcon fontSize="large" />,
  },
  {
    href: RUTAS.tramiteVutExpedientes,
    title: "Trámites de aranceles",
    description:
      "Consulte solicitudes y continúe con la revisión de documentos.",
    icon: <FolderOpenOutlinedIcon fontSize="large" />,
  },
  {
    href: RUTAS.tramiteVutReportes,
    title: "Reportes de trámites aranceles",
    description:
      "Filtre y exporte liquidaciones, pagos y entregas a Excel o PDF.",
    icon: <AssessmentOutlinedIcon fontSize="large" />,
  },
];

export default async function TramiteVutPage() {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  return (
    <>
      <PageHeader
        title="Trámites Aranceles"
        subtitle="Administre las atenciones, aranceles y seguimiento de trámites."
      />
      <DashboardCardGrid items={SECCIONES} />
    </>
  );
}

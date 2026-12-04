import { DashboardCardGrid } from "@/common/components/DashboardCardGrid";
import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import ListAltOutlinedIcon from "@mui/icons-material/ListAltOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";

export const instant = false;

export default async function TramitesPage() {
  await exigirModulo(MODULOS.tramites);
  return (
    <>
      <PageHeader
        title="Gestión de Trámites"
        subtitle="Administre los tipos de trámite y gestione los registros generados para su atención y seguimiento."
      />
      <DashboardCardGrid
        items={[
          {
            href: "/tramites/tipos",
            title: "Tipos de trámite",
            description:
              "Administre los tipos registrados en tramite.tipo_tramite.",
            icon: <ListAltOutlinedIcon fontSize="large" />,
          },
          {
            href: "/tramites/registro",
            title: "Trámites registrados",
            description:
              "Consulte los registros principales de tramite.tramite. Se crean desde sus flujos de atención.",
            icon: <AssignmentOutlinedIcon fontSize="large" />,
          },
          {
            href: "/tramites/pagos",
            title: "Pagos",
            description: "Consulte los pagos registrados por trámite.",
            icon: <PaymentsOutlinedIcon fontSize="large" />,
          },
        ]}
      />
    </>
  );
}

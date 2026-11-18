
import { DashboardCardGrid } from "@/common/components/DashboardCardGrid";

import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import AltRouteOutlinedIcon from "@mui/icons-material/AltRouteOutlined";
import PercentOutlinedIcon from "@mui/icons-material/PercentOutlined";
import SwapHorizOutlinedIcon from "@mui/icons-material/SwapHorizOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ChecklistOutlinedIcon from "@mui/icons-material/ChecklistOutlined";
import RuleOutlinedIcon from "@mui/icons-material/RuleOutlined";
import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import PlaylistAddCheckOutlinedIcon from "@mui/icons-material/PlaylistAddCheckOutlined";

import { PageHeader } from "@/common/components/PageHeader";

type Submodulo = {
  href: string;
  titulo: string;
  descripcion: string;
  icono: React.ReactNode;
};

const SUBMODULOS: Submodulo[] = [
  {
    href: "/tributaria/atencion",
    titulo: "Atender en Tributaria",
    descripcion: "Recorrido guiado para registrar el bien y la transmisión.",
    icono: <PlaylistAddCheckOutlinedIcon fontSize="large" />,
  },
  {
    href: "/tributaria/inmueble",
    titulo: "Inmuebles",
    descripcion: "Registro de bienes inmuebles para trámites tributarios.",
    icono: <HomeWorkOutlinedIcon fontSize="large" />,
  },
  {
    href: "/tributaria/mueble",
    titulo: "Muebles",
    descripcion: "Registro de vehículos, maquinaria y otros bienes muebles.",
    icono: <DirectionsCarOutlinedIcon fontSize="large" />,
  },
  {
    href: "/tributaria/tipo-tramite",
    titulo: "Tipos de trámite",
    descripcion: "Clasificación de los trámites tributarios del sistema.",
    icono: <AssignmentOutlinedIcon fontSize="large" />,
  },
  {
    href: "/tributaria/subtipo-tramite",
    titulo: "Subtipos de trámite",
    descripcion: "Subtipos asociados a cada tipo de trámite tributario.",
    icono: <AltRouteOutlinedIcon fontSize="large" />,
  },
  {
    href: "/tributaria/alicuota",
    titulo: "Alícuotas",
    descripcion: "Porcentajes aplicables al cálculo tributario.",
    icono: <PercentOutlinedIcon fontSize="large" />,
  },
  {
    href: "/tributaria/transmision",
    titulo: "Transmisiones",
    descripcion: "Transmisiones patrimoniales de bienes.",
    icono: <SwapHorizOutlinedIcon fontSize="large" />,
  },
  {
    href: "/tributaria/sujeto-transmision",
    titulo: "Sujetos de transmisión",
    descripcion: "Personas intervinientes en una transmisión.",
    icono: <PeopleAltOutlinedIcon fontSize="large" />,
  },
  {
    href: "/tributaria/requisito-transmision",
    titulo: "Requisitos de transmisión",
    descripcion: "Documentos exigidos por transmisión.",
    icono: <ChecklistOutlinedIcon fontSize="large" />,
  },
  {
    href: "/tributaria/requisito-tributario",
    titulo: "Requisitos tributarios",
    descripcion: "Requisitos documentales del área tributaria.",
    icono: <RuleOutlinedIcon fontSize="large" />,
  },
  {
    href: "/tributaria/calculo-tributario",
    titulo: "Cálculos tributarios",
    descripcion: "Determinación del monto tributario.",
    icono: <CalculateOutlinedIcon fontSize="large" />,
  },
  {
    href: "/tributaria/tributario-adjunto",
    titulo: "Adjuntos tributarios",
    descripcion: "Documentos adjuntos al expediente tributario.",
    icono: <AttachFileOutlinedIcon fontSize="large" />,
  },
];

export default function TributariaPage() {
  return (
    <>
      <PageHeader
        title="Tributaria"
        subtitle="Selecciona un submódulo para comenzar."
      />

      <DashboardCardGrid
        items={SUBMODULOS.map((item) => ({
          href: item.href,
          title: item.titulo,
          description: item.descripcion,
          icon: item.icono,
        }))}
      />
    </>
  );
}

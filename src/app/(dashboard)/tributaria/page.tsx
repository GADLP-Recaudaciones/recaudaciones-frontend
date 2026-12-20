import { DashboardCardGrid } from "@/common/components/DashboardCardGrid";
import { PageHeader } from "@/common/components/PageHeader";

import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import AltRouteOutlinedIcon from "@mui/icons-material/AltRouteOutlined";
import PercentOutlinedIcon from "@mui/icons-material/PercentOutlined";
import SwapHorizOutlinedIcon from "@mui/icons-material/SwapHorizOutlined";
import RuleOutlinedIcon from "@mui/icons-material/RuleOutlined";
import FunctionsOutlinedIcon from "@mui/icons-material/FunctionsOutlined";
import PlaylistAddCheckOutlinedIcon from "@mui/icons-material/PlaylistAddCheckOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";

import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { puedeAlguno } from "@/features/seguridad/auth/contexto";
import { exigirSesion } from "@/features/seguridad/auth/services/sesion";

type Submodulo = {
  href: string;
  titulo: string;
  descripcion: string;
  icono: React.ReactNode;
  permiso: string;
};

const SUBMODULOS: Submodulo[] = [
  {
    href: "/tributaria/atencion?nuevo=1",
    titulo: "Atender en Tributaria",
    descripcion: "Recorrido guiado para registrar el bien y la transmisión.",
    icono: <PlaylistAddCheckOutlinedIcon fontSize="large" />,
    permiso: PERMISOS.tributariaCrear,
  },
  {
    href: "/tributaria/inmueble",
    titulo: "Inmuebles",
    descripcion: "Registro de bienes inmuebles para trámites tributarios.",
    icono: <HomeWorkOutlinedIcon fontSize="large" />,
    permiso: PERMISOS.inmuebleVer,
  },
  {
    href: "/tributaria/mueble",
    titulo: "Muebles",
    descripcion: "Registro de vehículos, maquinaria y otros bienes muebles.",
    icono: <DirectionsCarOutlinedIcon fontSize="large" />,
    permiso: PERMISOS.muebleVer,
  },
  {
    href: "/tributaria/subtipo-tramite",
    titulo: "Subtipos de trámite",
    descripcion: "Subtipos asociados a cada tipo de trámite tributario.",
    icono: <AltRouteOutlinedIcon fontSize="large" />,
    permiso: PERMISOS.subtipoTramiteVer,
  },
  {
    href: "/tributaria/alicuota",
    titulo: "Alícuotas",
    descripcion: "Alícuotas por parentesco y tipo de trámite tributario.",
    icono: <PercentOutlinedIcon fontSize="large" />,
    permiso: PERMISOS.alicuotaVer,
  },
  {
    href: "/tributaria/transmision",
    titulo: "Transmisiones",
    descripcion:
      "Consulte y continúe las transmisiones tributarias registradas.",
    icono: <SwapHorizOutlinedIcon fontSize="large" />,
    permiso: PERMISOS.transmisionVer,
  },
  {
    href: "/tributaria/requisito-tributario",
    titulo: "Requisitos tributarios",
    descripcion:
      "Requisitos documentales configurados para cada tipo de trámite.",
    icono: <RuleOutlinedIcon fontSize="large" />,
    permiso: PERMISOS.requisitoTributarioVer,
  },
  {
    href: "/tributaria/calculadora",
    titulo: "Calculadora tributaria",
    descripcion: "Simule el impuesto estimado antes de iniciar una atención.",
    icono: <FunctionsOutlinedIcon fontSize="large" />,
    permiso: PERMISOS.calculadoraVer,
  },
  {
    href: "/tributaria/reportes",
    titulo: "Reportes tributarios",
    descripcion: "Consulte y exporte liquidaciones tributarias a Excel o PDF.",
    icono: <AssessmentOutlinedIcon fontSize="large" />,
    permiso: PERMISOS.tributariaVer,
  },
];

export default async function TributariaPage() {
  const { contexto } = await exigirSesion();

  // Mostrar solamente los submódulos permitidos
  const submodulosPermitidos = SUBMODULOS.filter((item) =>
    puedeAlguno(contexto, [item.permiso]),
  );

  return (
    <>
      <PageHeader
        title="Tributaria"
        subtitle="Selecciona un submódulo para comenzar."
      />

      <DashboardCardGrid
        items={submodulosPermitidos.map((item) => ({
          href: item.href,
          title: item.titulo,
          description: item.descripcion,
          icon: item.icono,
        }))}
      />
    </>
  );
}

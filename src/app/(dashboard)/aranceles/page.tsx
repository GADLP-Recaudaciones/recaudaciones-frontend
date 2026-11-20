import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import ChecklistOutlinedIcon from "@mui/icons-material/ChecklistOutlined";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ViewListOutlinedIcon from "@mui/icons-material/ViewListOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import { PageHeader } from "@/common/components/PageHeader";
import { DashboardCardGrid } from "@/common/components/DashboardCardGrid";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { puedePermiso } from "@/features/seguridad/auth/contexto";
import { exigirSesion } from "@/features/seguridad/auth/services/sesion";

/**
 * Módulo: Aranceles
 * Archivo: arancel/page.tsx
 *
 * Portada del área. Muestra solo los recursos habilitados.
 */
export const instant = false;

const SECCIONES = [
  {
    ruta: RUTAS.arancelTipos,
    titulo: "Tipos de trámite",
    descripcion: "Catálogo de trámites, su tipo VUT y dependencia ejecutora.",
    permiso: PERMISOS.arancelTipoVer,
    icono: <ViewListOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.arancelGeneral,
    titulo: "Aranceles",
    descripcion: "Aranceles generales por unidad organizacional y cuenta destino.",
    permiso: PERMISOS.arancelGeneralVer,
    icono: <ReceiptLongOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.arancelDetalles,
    titulo: "Detalles de arancel",
    descripcion: "Conceptos específicos asociados a un arancel y trámite.",
    permiso: PERMISOS.arancelDetalleVer,
    icono: <AccountTreeOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.arancelTarifas,
    titulo: "Tarifas",
    descripcion: "Montos vigentes por detalle de arancel.",
    permiso: PERMISOS.arancelTarifaVer,
    icono: <PaidOutlinedIcon fontSize="large" />,
  },
  /*{ NO EXISTE ARANCEL RANGOS
    ruta: RUTAS.arancelRangos,
    titulo: "Rangos",
    descripcion: "Base fija, porcentaje y excedente para montos variables.",
    permiso: PERMISOS.arancelRangoVer,
    icono: <TuneOutlinedIcon fontSize="large" />,
  },*/
  {
    ruta: RUTAS.arancelRequisitos,
    titulo: "Requisitos del trámite",
    descripcion: "Documentos exigidos por cada tipo de trámite.",
    permiso: PERMISOS.arancelRequisitoVer,
    icono: <ChecklistOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.unidadesEjecutoras,
    titulo: "Unidades ejecutoras",
    descripcion:
      "Administración de las unidades ejecutoras responsables de los trámites.",
    permiso: PERMISOS.unidadEjecutoraVer,
    icono: <BusinessOutlinedIcon fontSize="large" />,
  },
];

export default async function ArancelPage() {
  const { contexto } = await exigirSesion();
  const visibles = SECCIONES.filter((seccion) =>
    puedePermiso(contexto, seccion.permiso),
  );

  return (
    <>
      <PageHeader
        title="Aranceles"
        subtitle="Tipos de trámite, aranceles, tarifas y requisitos del sistema."
      />
      <DashboardCardGrid
        items={visibles.map((seccion) => ({
          href: seccion.ruta,
          title: seccion.titulo,
          description: seccion.descripcion,
          icon: seccion.icono,
        }))}
      />
    </>
  );
}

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
 * Portada del módulo de administración de aranceles.
 * Muestra únicamente las secciones habilitadas según los permisos.
 */
export const instant = false;

const SECCIONES = [
  {
    ruta: RUTAS.arancelTipos,
    titulo: "Tipos de arancel",
    descripcion:
      "Administra los tipos de arancel y sus grupos de clasificación.",
    permiso: PERMISOS.arancelTipoVer,
    icono: <ViewListOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.unidadesEjecutoras,
    titulo: "Unidades ejecutoras",
    descripcion: "Gestiona las unidades responsables de ejecutar los trámites.",
    permiso: PERMISOS.unidadEjecutoraVer,
    icono: <BusinessOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.arancelGeneral,
    titulo: "Aranceles generales",
    descripcion:
      "Registra y administra los aranceles por número, código y descripción.",
    permiso: PERMISOS.arancelGeneralVer,
    icono: <ReceiptLongOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.arancelDetalles,
    titulo: "Detalles de arancel",
    descripcion: "Gestiona los conceptos y servicios asociados a cada arancel.",
    permiso: PERMISOS.arancelDetalleVer,
    icono: <AccountTreeOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.arancelRequisitos,
    titulo: "Requisitos de arancel",
    descripcion:
      "Asocia los requisitos documentales a cada detalle de arancel.",
    permiso: PERMISOS.arancelRequisitoVer,
    icono: <ChecklistOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.arancelTarifas,
    titulo: "Tarifas de arancel",
    descripcion:
      "Registra y administra los montos correspondientes a cada arancel.",
    permiso: PERMISOS.arancelTarifaVer,
    icono: <PaidOutlinedIcon fontSize="large" />,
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
        subtitle="Administra los tipos, unidades ejecutoras, aranceles, requisitos y tarifas."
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

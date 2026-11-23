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
      "Administra los tipos de arancel y sus grupos de clasificación para organizar los trámites según su naturaleza.",
    permiso: PERMISOS.arancelTipoVer,
    icono: <ViewListOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.unidadesEjecutoras,
    titulo: "Unidades ejecutoras",
    descripcion:
      "Gestiona las unidades responsables de ejecutar los trámites, vinculándolas con un tipo de arancel y una unidad organizacional.",
    permiso: PERMISOS.unidadEjecutoraVer,
    icono: <BusinessOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.arancelGeneral,
    titulo: "Aranceles generales",
    descripcion:
      "Registra y administra los aranceles identificados por número, código, grupo y descripción, que sirven como base para definir sus conceptos específicos.",
    permiso: PERMISOS.arancelGeneralVer,
    icono: <ReceiptLongOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.arancelDetalles,
    titulo: "Detalles de arancel",
    descripcion:
      "Define los conceptos específicos de cada arancel general, detallando los servicios o conceptos sujetos a cobro.",
    permiso: PERMISOS.arancelDetalleVer,
    icono: <AccountTreeOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.arancelRequisitos,
    titulo: "Requisitos de arancel",
    descripcion:
      "Asocia los documentos y requisitos exigidos a cada detalle de arancel, estableciendo el orden en que deben presentarse.",
    permiso: PERMISOS.arancelRequisitoVer,
    icono: <ChecklistOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.arancelTarifas,
    titulo: "Tarifas de arancel",
    descripcion:
      "Registra y administra los montos y valores económicos correspondientes a cada detalle de arancel.",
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
        subtitle="Administra la clasificación de trámites, unidades ejecutoras, aranceles, conceptos, requisitos y tarifas."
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

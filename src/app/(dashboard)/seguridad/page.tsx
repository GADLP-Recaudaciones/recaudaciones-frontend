import { Box } from "@mui/material";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import DevicesOutlinedIcon from "@mui/icons-material/DevicesOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import ViewModuleOutlinedIcon from "@mui/icons-material/ViewModuleOutlined";
import VpnKeyOutlinedIcon from "@mui/icons-material/VpnKeyOutlined";
import SchemaOutlinedIcon from "@mui/icons-material/SchemaOutlined";

import { DashboardCardGrid } from "@/common/components/DashboardCardGrid";
import { PageHeader } from "@/common/components/PageHeader";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { puedePermiso } from "@/features/seguridad/auth/contexto";
import { exigirSesion } from "@/features/seguridad/auth/services/sesion";

/**
 * Módulo: Seguridad / Inicio
 * Archivo: (dashboard)/seguridad/page.tsx
 *
 * Resumen del módulo. Cada tarjeta se muestra solo si el usuario tiene el
 * permiso de consulta correspondiente.
 */
export const instant = false;

const SECCIONES = [
  {
    ruta: RUTAS.unidadesOrganizacionales,
    titulo: "Unidades Organizacionales",
    descripcion: "Administra las unidades y dependencias de la institución.",
    permiso: PERMISOS.unidadOrganizacionalVer,
    icono: <AdminPanelSettingsOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.usuarios,
    titulo: "Usuarios",
    descripcion: "Datos de las personas habilitadas y sus roles.",
    permiso: PERMISOS.usuarioVer,
    icono: <PeopleAltOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.roles,
    titulo: "Roles",
    descripcion: "Agrupa permisos por función y asígnalos a usuarios.",
    permiso: PERMISOS.rolVer,
    icono: <AdminPanelSettingsOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.modulos,
    titulo: "Módulos",
    descripcion: "Catálogo de módulos y sus rutas de navegación.",
    permiso: PERMISOS.moduloVer,
    icono: <ViewModuleOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.permisos,
    titulo: "Permisos",
    descripcion: "Acciones autorizables que se combinan con módulos.",
    permiso: PERMISOS.permisoVer,
    icono: <VpnKeyOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.sesiones,
    titulo: "Sesiones",
    descripcion: "Historial de accesos del usuario autenticado.",
    permiso: PERMISOS.sesionVer,
    icono: <DevicesOutlinedIcon fontSize="large" />,
  },
];

export default async function SeguridadPage() {
  const { contexto } = await exigirSesion();
  const visibles = SECCIONES.filter((seccion) =>
    puedePermiso(contexto, seccion.permiso),
  );

  return (
    <>
      <PageHeader
        title="Seguridad"
        subtitle="Administra usuarios, unidades organizacionales, roles, módulos, permisos y sesiones."
      />

      <DashboardCardGrid
        items={visibles.map((seccion) => ({
          href: seccion.ruta,
          title: seccion.titulo,
          description: seccion.descripcion,
          icon: seccion.icono,
        }))}
      />

      {visibles.length === 0 ? (
        <Box
          sx={{
            color: "text.secondary",
            display: "flex",
            gap: 1,
            alignItems: "center",
          }}
        >
          <ShieldOutlinedIcon /> No tienes permisos para administrar la
          seguridad.
        </Box>
      ) : null}
    </>
  );
}
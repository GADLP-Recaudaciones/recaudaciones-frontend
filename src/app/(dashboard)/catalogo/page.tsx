import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import QueryStatsOutlinedIcon from "@mui/icons-material/QueryStatsOutlined";
import SavingsOutlinedIcon from "@mui/icons-material/SavingsOutlined";
import LocationCityOutlinedIcon from "@mui/icons-material/LocationCityOutlined";
import { PageHeader } from "@/common/components/PageHeader";
import { DashboardCardGrid } from "@/common/components/DashboardCardGrid";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { puedePermiso } from "@/features/seguridad/auth/contexto";
import { exigirSesion } from "@/features/seguridad/auth/services/sesion";

/**
 * Módulo: Catálogos
 * Archivo: catalogo/page.tsx
 *
 * Portada del área. Muestra solo los catálogos habilitados para el usuario.
 */
export const instant = false;

const SECCIONES = [
  {
    ruta: RUTAS.catalogoBancos,
    titulo: "Bancos",
    descripcion: "Entidades financieras y su código BC.",
    permiso: PERMISOS.bancoVer,
    icono: <AccountBalanceOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.catalogoSucursales,
    titulo: "Sucursales",
    descripcion: "Sedes operativas de la institución y sus ventanillas.",
    permiso: PERMISOS.sucursalVer,
    icono: <StorefrontOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.catalogoCuentas,
    titulo: "Cuentas bancarias",
    descripcion: "Cuentas recaudadoras asociadas a bancos y unidades organizacionales.",
    permiso: PERMISOS.cuentaBancariaVer,
    icono: <SavingsOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.catalogoCalendario,
    titulo: "Calendario",
    descripcion: "Días hábiles, feriados y fechas no laborables.",
    permiso: PERMISOS.calendarioVer,
    icono: <CalendarMonthOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.catalogoPersonasNaturales,
    titulo: "Personas naturales",
    descripcion: "Registro de contribuyentes y ciudadanos.",
    permiso: PERMISOS.personaNaturalVer,
    icono: <PersonOutlineOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.catalogoPersonasJuridicas,
    titulo: "Personas jurídicas",
    descripcion: "Empresas y entidades con NIT.",
    permiso: PERMISOS.personaJuridicaVer,
    icono: <GroupsOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.catalogoRequisitos,
    titulo: "Requisitos",
    descripcion: "Documentos exigidos en los trámites.",
    permiso: PERMISOS.requisitoVer,
    icono: <DescriptionOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.catalogoUfv,
    titulo: "UFV",
    descripcion: "Valores de la Unidad de Fomento a la Vivienda.",
    permiso: PERMISOS.ufvVer,
    icono: <QueryStatsOutlinedIcon fontSize="large" />,
  },
  {
    ruta: RUTAS.catalogoMunicipios,
    titulo: "Municipios",
    descripcion: "Municipios asociados a provincias y departamentos.",
    permiso: PERMISOS.municipioVer,
    icono: <LocationCityOutlinedIcon fontSize="large" />,
  },
];

export default async function CatalogoPage() {
  const { contexto } = await exigirSesion();
  const visibles = SECCIONES.filter((seccion) =>
    puedePermiso(contexto, seccion.permiso),
  );

  return (
    <>
      <PageHeader
        title="Catálogos"
        subtitle="Datos maestros que alimentan los trámites, aranceles y recaudaciones."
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

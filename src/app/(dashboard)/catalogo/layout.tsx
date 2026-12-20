import { redirect } from "next/navigation";
import { ModuleTabs } from "@/common/components/ModuleTabs";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { puedeAlguno, puedePermiso } from "@/features/seguridad/auth/contexto";
import { exigirSesion } from "@/features/seguridad/auth/services/sesion";
import { CatalogoOpcionesProvider } from "@/features/catalogos/comun/components/CatalogoOpciones";
import { opcionesBancos } from "@/features/catalogos/bancos/services/servicio-bancos";
import { opcionesUnidadesOrganizacionales } from "@/features/seguridad/unidad-organizacional/services/servicios.unidad-organizacional";

/**
 * Módulo: Catálogos
 * Archivo: catalogo/layout.tsx
 *
 * Puerta del área de catálogos. Valida que el usuario tenga al menos un
 * permiso de consulta y precarga las opciones de bancos y unidades organizacionales.
 */
export const instant = false;

const PERMISOS_AREA = [
  PERMISOS.bancoVer,
  PERMISOS.cuentaBancariaVer,
  PERMISOS.calendarioVer,
  PERMISOS.personaNaturalVer,
  PERMISOS.personaJuridicaVer,
  PERMISOS.requisitoVer,
  PERMISOS.ufvVer,
  PERMISOS.municipioVer,
];

const SECCIONES_TABS = [
  { href: RUTAS.catalogoBancos, label: "Bancos", permiso: PERMISOS.bancoVer },
  { href: RUTAS.catalogoSucursales, label: "Sucursales", permiso: PERMISOS.sucursalVer },
  { href: RUTAS.catalogoCuentas, label: "Cuentas", permiso: PERMISOS.cuentaBancariaVer },
  { href: RUTAS.catalogoCalendario, label: "Calendario", permiso: PERMISOS.calendarioVer },
  {
    href: RUTAS.catalogoPersonasNaturales,
    label: "Personas naturales",
    permiso: PERMISOS.personaNaturalVer,
  },
  {
    href: RUTAS.catalogoPersonasJuridicas,
    label: "Personas jurídicas",
    permiso: PERMISOS.personaJuridicaVer,
  },
  { href: RUTAS.catalogoRequisitos, label: "Requisitos", permiso: PERMISOS.requisitoVer },
  { href: RUTAS.catalogoUfv, label: "UFV", permiso: PERMISOS.ufvVer },
  { href: RUTAS.catalogoMunicipios, label: "Municipios", permiso: PERMISOS.municipioVer },
];

export default async function CatalogoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token, contexto } = await exigirSesion();
  if (!puedeAlguno(contexto, PERMISOS_AREA)) redirect(RUTAS.denegado);

  const [bancos, unidadesOrganizacionales] = await Promise.all([
    opcionesBancos(token),
    opcionesUnidadesOrganizacionales(token),
  ]);

  return (
    <CatalogoOpcionesProvider bancos={bancos} unidadesOrganizacionales={unidadesOrganizacionales}>
      <ModuleTabs
        basePath={RUTAS.catalogo}
        items={SECCIONES_TABS.filter((item) => puedePermiso(contexto, item.permiso))}
        ariaLabel="Secciones de Catálogos"
      />
      {children}
    </CatalogoOpcionesProvider>
  );
}

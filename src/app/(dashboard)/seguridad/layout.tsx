import { redirect } from "next/navigation";
import { ModuleTabs } from "@/common/components/ModuleTabs";
import { MODULOS, PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { puedePermiso } from "@/features/seguridad/auth/contexto";
import { exigirSesion } from "@/features/seguridad/auth/services/sesion";

/**
 * Módulo: Seguridad / Layout
 * Archivo: (dashboard)/seguridad/layout.tsx
 *
 * Puerta de entrada al área de seguridad. Si el usuario no tiene ningún
 * módulo de seguridad (ni es superusuario), se lo redirige a la pantalla
 * de acceso denegado. Cada página vuelve a exigir su permiso específico.
 */
export const instant = false;

const MODULOS_SEGURIDAD: string[] = [
  MODULOS.usuarios,
  MODULOS.roles,
  MODULOS.modulos,
  MODULOS.permisos,
  MODULOS.sesiones,
];

const SECCIONES_TABS = [
  { href: RUTAS.usuarios, label: "Usuarios", permiso: PERMISOS.usuarioVer },
  { href: RUTAS.roles, label: "Roles", permiso: PERMISOS.rolVer },
  { href: RUTAS.modulos, label: "Módulos", permiso: PERMISOS.moduloVer },
  { href: RUTAS.permisos, label: "Permisos", permiso: PERMISOS.permisoVer },
  { href: RUTAS.sesiones, label: "Sesiones", permiso: PERMISOS.sesionVer },
  {
    href: RUTAS.unidadesOrganizacionales,
    label: "Unidades organizacionales",
    permiso: PERMISOS.unidadOrganizacionalVer,
  },
];

export default async function SeguridadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { contexto } = await exigirSesion();

  const permitido =
    contexto.permisos.includes("*") ||
    contexto.modulos.some((modulo) =>
      MODULOS_SEGURIDAD.includes(modulo.codigo),
    );

  if (!permitido) redirect(RUTAS.denegado);

  return (
    <>
      <ModuleTabs
        basePath={RUTAS.seguridad}
        items={SECCIONES_TABS.filter((item) => puedePermiso(contexto, item.permiso))}
        ariaLabel="Secciones de Seguridad"
      />
      {children}
    </>
  );
}

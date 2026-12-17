import { ModuleTabs } from "@/common/components/ModuleTabs";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { puedePermiso } from "@/features/seguridad/auth/contexto";
import { exigirSesion } from "@/features/seguridad/auth/services/sesion";

export const instant = false;

const SECCIONES_TABS = [
  {
    href: "/tributaria/atencion?nuevo=1",
    label: "Atender",
    permiso: PERMISOS.tributariaCrear,
  },
  { href: RUTAS.tributariaInmueble, label: "Inmuebles", permiso: PERMISOS.inmuebleVer },
  { href: RUTAS.tributariaMueble, label: "Muebles", permiso: PERMISOS.muebleVer },
  {
    href: RUTAS.tributariaSubtipoTramite,
    label: "Subtipos",
    permiso: PERMISOS.subtipoTramiteVer,
  },
  { href: RUTAS.tributariaAlicuota, label: "Alícuotas", permiso: PERMISOS.alicuotaVer },
  {
    href: "/tributaria/transmision",
    label: "Transmisiones",
    permiso: PERMISOS.transmisionVer,
  },
  {
    href: RUTAS.tributariaRequisitos,
    label: "Requisitos",
    permiso: PERMISOS.requisitoTributarioVer,
  },
  {
    href: "/tributaria/calculadora",
    label: "Calculadora",
    permiso: PERMISOS.calculadoraVer,
  },
  {
    href: RUTAS.tributariaReportes,
    label: "Reportes",
    permiso: PERMISOS.tributariaVer,
  },
];

export default async function TributariaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { contexto } = await exigirSesion();

  return (
    <>
      <ModuleTabs
        basePath={RUTAS.tributaria}
        items={SECCIONES_TABS.filter((item) => puedePermiso(contexto, item.permiso))}
        ariaLabel="Secciones de Tributaria"
      />
      {children}
    </>
  );
}

import { redirect } from "next/navigation";
import { PERMISOS, RUTAS } from "@/features/seguridad/comun/constantes";
import { puedeAlguno } from "@/features/seguridad/auth/contexto";
import { exigirSesion } from "@/features/seguridad/auth/services/sesion";

export const instant = false;

const PERMISOS_AREA = [
  PERMISOS.inmuebleVer,
];

export default async function TributariaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { contexto } = await exigirSesion();
  if (!puedeAlguno(contexto, PERMISOS_AREA)) redirect(RUTAS.denegado);
  return <>{children}</>;
}
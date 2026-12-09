import { exigirSesion } from "@/features/seguridad/auth/services/sesion";

export const instant = false;

export default async function TributariaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await exigirSesion();

  return <>{children}</>;
}

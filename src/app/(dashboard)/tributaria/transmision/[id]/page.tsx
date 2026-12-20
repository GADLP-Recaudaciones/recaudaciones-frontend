import { DetalleTransmisionPage } from "@/features/tributaria/transmision/components/DetalleTransmisionPage";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { PERMISOS } from "@/features/seguridad/comun/constantes";

export const instant = false;

export default async function DetalleTransmisionRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await exigirPermiso(PERMISOS.transmisionVer);
  const { id } = await params;

  return <DetalleTransmisionPage transmisionId={id} />;
}
import { PageHeader } from "@/common/components/PageHeader";
import { exigirPermiso } from "@/features/seguridad/auth/services/guardias";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { DetalleTransmisionPage } from "@/features/tributaria/transmision/components/DetalleTransmisionPage";

export default async function DetalleTransmisionRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await exigirPermiso(PERMISOS.transmisionVer);
  const { id } = await params;

  return (
    <>
      <PageHeader title="Transmisión tributaria" subtitle="Detalle del expediente y seguimiento de la atención." />
      <DetalleTransmisionPage transmisionId={id} />
    </>
  );
}

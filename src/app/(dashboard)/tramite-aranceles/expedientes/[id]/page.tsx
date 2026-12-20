import { Alert } from "@mui/material";
import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import { obtenerAtencionVutActionTA } from "@/features/tramite-vut/acciones";
import { DetalleAtencionVut } from "@/features/tramite-vut/components/DetalleAtencionVut";
import { verificarEdicionIngresoVut } from "@/features/tramite-vut/servicios/bloqueo-pago";

export const instant = false;

export default async function AtencionVutPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ingreso?: string }>;
}) {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  const { id } = await params;
  const { ingreso } = await searchParams;
  const resultado = await obtenerAtencionVutActionTA(id, ingreso);
  if (resultado.ok) {
    const error = await verificarEdicionIngresoVut(
      resultado.atencion.tramite.id, resultado.atencion.ingreso_tramite_id,
    );
    if (error) return <Alert severity="error">{error}</Alert>;
  }

  return (
    <>
      <PageHeader
        title="Atención Trámite Aranceles"
        subtitle="Consulte los requisitos documentales asociados al trámite."
      />
      {resultado.ok ? (
        <DetalleAtencionVut atencion={resultado.atencion} />
      ) : (
        <Alert severity="error">{resultado.mensaje}</Alert>
      )}
    </>
  );
}

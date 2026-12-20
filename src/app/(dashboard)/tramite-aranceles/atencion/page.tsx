import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import { SolicitudTramiteVut } from "@/features/tramite-vut/components/SolicitudTramiteVut";
import { Alert } from "@mui/material";
import { obtenerAtencionVutActionTA } from "@/features/tramite-vut/acciones";
import { verificarEdicionIngresoVut } from "@/features/tramite-vut/servicios/bloqueo-pago";

export const instant = false;

export default async function SolicitudVutPage({
  searchParams,
}: {
  searchParams: Promise<{ nuevo?: string; id?: string }>;
}) {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  const { nuevo, id } = await searchParams;
  if (id) {
    const resultado = await obtenerAtencionVutActionTA(id);
    if (!resultado.ok) return <Alert severity="error">{resultado.mensaje}</Alert>;
    const error = await verificarEdicionIngresoVut(
      resultado.atencion.tramite.id, resultado.atencion.ingreso_tramite_id,
    );
    if (error) return <Alert severity="error">{error}</Alert>;
  }

  return (
    <>
      <PageHeader
        title={id ? "Editar solicitud" : "Atender un Trámite de Arancel"}
        subtitle={
          id
            ? "Actualice el tipo de atención, el servicio y las personas vinculadas."
            : "Recorra la atención paso a paso y consulte qué falta para continuar."
        }
      />
      <SolicitudTramiteVut key={id ?? nuevo ?? "inicial"} tramiteId={id} />
    </>
  );
}

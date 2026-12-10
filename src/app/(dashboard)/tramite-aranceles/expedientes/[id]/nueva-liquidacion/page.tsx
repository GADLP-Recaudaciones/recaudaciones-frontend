import { Alert, Button, Stack } from "@mui/material";
import Link from "next/link";
import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import {
  obtenerAtencionVutActionTA,
  obtenerHijosPorPadreActionTA,
} from "@/features/tramite-vut/acciones";
import { NuevaLiquidacionVut } from "@/features/tramite-vut/components/NuevaLiquidacionVut";

export const instant = false;

export default async function NuevaLiquidacionVutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  const { id } = await params;
  const atencion = await obtenerAtencionVutActionTA(id);
  if (!atencion.ok)
    return (
      <>
        <PageHeader
          title="Nueva liquidación"
          subtitle="Inicie otra liquidación vinculada al mismo trámite."
        />
        <Alert severity="error">{atencion.mensaje}</Alert>
      </>
    );
  if (atencion.atencion.tramite.estado_tramite === "FINALIZADO")
    return (
      <>
        <PageHeader
          title="Nueva liquidación"
          subtitle="Inicie otra liquidación vinculada al mismo trámite."
        />
        <Alert severity="warning">
          El trámite está finalizado y no admite nuevas liquidaciones.
        </Alert>
        <Stack sx={{ mt: 2 }}>
          <Button component={Link} href="/tramite-aranceles/expedientes">
            Volver a trámites
          </Button>
        </Stack>
      </>
    );
  if (atencion.atencion.tramite.estado_tramite !== "CONCLUIDO")
    return (
      <>
        <PageHeader
          title="Nueva liquidación"
          subtitle="Inicie otra liquidación vinculada al mismo trámite."
        />
        <Alert severity="warning">
          La atención anterior debe estar concluida y pagada antes de iniciar
          otra liquidación.
        </Alert>
        <Stack sx={{ mt: 2 }}>
          <Button component={Link} href="/tramite-aranceles/expedientes">
            Volver a trámites
          </Button>
        </Stack>
      </>
    );

  const tramiteId = atencion.atencion.tramite.id;

  const [secundarios, opcionales] = await Promise.all([
    obtenerHijosPorPadreActionTA(
      atencion.atencion.servicio_origen_id,
      "SECUNDARIO",
      tramiteId,
    ),
    obtenerHijosPorPadreActionTA(
      atencion.atencion.servicio_origen_id,
      "OPCIONAL",
      tramiteId,
    ),
  ]);

  const error = !secundarios.ok
    ? secundarios.mensaje
    : !opcionales.ok
      ? opcionales.mensaje
      : null;
  const opciones = error
    ? []
    : [
        ...(secundarios.ok ? secundarios.datos : []),
        ...(opcionales.ok ? opcionales.datos : []),
      ]
        .filter((item) => item.estado === "ACTIVO")
        .filter(
          (item, index, all) =>
            all.findIndex((otra) => otra.id === item.id) === index,
        );

  return (
    <>
      <PageHeader
        title="Nueva liquidación"
        subtitle={`Trámite ${atencion.atencion.tramite.nro_tramite} · seleccione un arancel secundario u opcional del servicio original.`}
      />
      {error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <NuevaLiquidacionVut tramiteId={id} opciones={opciones} />
      )}
    </>
  );
}

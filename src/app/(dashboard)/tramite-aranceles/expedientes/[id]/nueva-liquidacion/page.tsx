import { Alert, Stack } from "@mui/material";
import LinkButton from "@/common/components/LinkButton";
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
          <LinkButton href="/tramite-aranceles/expedientes">
            Volver a trámites
          </LinkButton>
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
          <LinkButton href="/tramite-aranceles/expedientes">
            Volver a trámites
          </LinkButton>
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
  const hayDisponibles = opciones.some((item) => item.disponible);

  return (
    <>
      <PageHeader
        title="Nueva liquidación"
        subtitle={`Trámite ${atencion.atencion.tramite.nro_tramite} · seleccione un arancel secundario u opcional del servicio original.`}
      />
      {error ? (
        <Alert severity="error">{error}</Alert>
      ) : !opciones.length || !hayDisponibles ? (
        <>
          <Alert severity="info">
            Este trámite no tiene aranceles secundarios u opcionales pendientes
            de liquidar. No es posible iniciar una nueva liquidación.
          </Alert>
          <Stack sx={{ mt: 2 }}>
            <LinkButton href="/tramite-aranceles/expedientes">
              Volver a trámites
            </LinkButton>
          </Stack>
        </>
      ) : (
        <NuevaLiquidacionVut tramiteId={id} opciones={opciones} />
      )}
    </>
  );
}

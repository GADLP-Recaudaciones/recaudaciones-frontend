import { Alert, Stack } from "@mui/material";
import LinkButton from "@/common/components/LinkButton";
import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import {
  listarArancelesValoresActionTA,
  obtenerAtencionVutActionTA,
  obtenerLiquidacionVutActionTA,
} from "@/features/tramite-vut/acciones";
import { LiquidacionAtencionVut } from "@/features/tramite-vut/components/LiquidacionAtencionVut";
import { verificarEdicionIngresoVut } from "@/features/tramite-vut/servicios/bloqueo-pago";

export const instant = false;

export default async function LiquidacionVutPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ingreso?: string }>;
}) {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  const { id } = await params;
  const { ingreso } = await searchParams;
  const atencionResult = await obtenerAtencionVutActionTA(id, ingreso);

  if (!atencionResult.ok) {
    return (
      <>
        <PageHeader
          title="Liquidación"
          subtitle="Generación de la liquidación del trámite VUT."
        />
        <Alert severity="error">{atencionResult.mensaje}</Alert>
      </>
    );
  }

  const atencion = atencionResult.atencion;
  const errorPago = await verificarEdicionIngresoVut(atencion.tramite.id, atencion.ingreso_tramite_id);
  if (errorPago) return <Alert severity="error">{errorPago}</Alert>;
  const liquidacionResult = await obtenerLiquidacionVutActionTA(
    atencion.ingreso_tramite_id,
  );
  if (!liquidacionResult.ok) {
    return (
      <>
        <PageHeader
          title="Liquidación"
          subtitle="Generación de la liquidación del trámite VUT."
        />
        <Alert severity="error">{liquidacionResult.mensaje}</Alert>
        <Stack sx={{ mt: 2 }}>
          <LinkButton
            href={`/tramite-aranceles/expedientes/${encodeURIComponent(id)}`}
          >
            Volver a documentos
          </LinkButton>
        </Stack>
      </>
    );
  }

  const conceptosResult = liquidacionResult.liquidacion
    ? { ok: true as const, conceptos: [] }
    : await listarArancelesValoresActionTA();
  if (!conceptosResult.ok) {
    return (
      <>
        <PageHeader
          title="Liquidación"
          subtitle="Revise los conceptos con tarifa vigente para el trámite."
        />
        <Alert severity="error">{conceptosResult.mensaje}</Alert>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Liquidación"
        subtitle="Revise el importe y genere la liquidación después de verificar los requisitos."
      />
      <LiquidacionAtencionVut
        atencion={atencion}
        liquidacionInicial={liquidacionResult.liquidacion}
        conceptos={conceptosResult.conceptos}
      />
    </>
  );
}

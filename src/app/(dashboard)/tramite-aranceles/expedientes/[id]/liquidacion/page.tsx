import Link from "next/link";
import { Alert, Button, Stack } from "@mui/material";
import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import {
  listarConceptosLiquidacionVutActionTA,
  obtenerAtencionVutActionTA,
  obtenerLiquidacionVutActionTA,
} from "@/features/tramite-vut/acciones";
import { LiquidacionAtencionVut } from "@/features/tramite-vut/components/LiquidacionAtencionVut";

export const instant = false;

export default async function LiquidacionVutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  const { id } = await params;
  const atencionResult = await obtenerAtencionVutActionTA(id);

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
          <Button
            component={Link}
            href={`/tramite-aranceles/expedientes/${encodeURIComponent(id)}`}
          >
            Volver a documentos
          </Button>
        </Stack>
      </>
    );
  }

  const conceptosResult = liquidacionResult.liquidacion
    ? { ok: true as const, conceptos: [] }
    : await listarConceptosLiquidacionVutActionTA(
        atencion.ingreso_tramite_id,
        "VALORES",
      );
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

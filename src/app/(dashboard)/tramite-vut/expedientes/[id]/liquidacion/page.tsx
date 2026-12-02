import Link from 'next/link';
import { Alert, Button, Stack } from '@mui/material';
import { PageHeader } from '@/common/components/PageHeader';
import { exigirModulo } from '@/features/seguridad/auth/services/guardias';
import { MODULOS } from '@/features/seguridad/comun/constantes';
import { listarConceptosLiquidacionVutAction, obtenerAtencionVutAction, obtenerLiquidacionVutAction } from '@/features/tramite-vut/acciones';
import { obtenerHijosPorPadreAction } from '@/features/aranceles/detalles/acciones';
import { LiquidacionAtencionVut } from '@/features/tramite-vut/components/LiquidacionAtencionVut';

export const instant = false;

export default async function LiquidacionVutPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ingreso?: string }> }) {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  const { id } = await params;
  const { ingreso } = await searchParams;
  const atencionResult = await obtenerAtencionVutAction(id, ingreso);

  if (!atencionResult.ok) {
    return <><PageHeader title="Liquidación" subtitle="Generación de la liquidación del trámite VUT." /><Alert severity="error">{atencionResult.mensaje}</Alert></>;
  }

  const atencion = atencionResult.atencion;
  const liquidacionResult = await obtenerLiquidacionVutAction(atencion.ingreso_tramite_id);
  if (!liquidacionResult.ok) {
    return <><PageHeader title="Liquidación" subtitle="Generación de la liquidación del trámite VUT." /><Alert severity="error">{liquidacionResult.mensaje}</Alert><Stack sx={{ mt: 2 }}><Button component={Link} href={`/tramite-vut/expedientes/${encodeURIComponent(id)}`}>Volver a documentos</Button></Stack></>;
  }

  let conceptosResult = liquidacionResult.liquidacion
    ? { ok: true as const, conceptos: [] }
    : await listarConceptosLiquidacionVutAction(atencion.ingreso_tramite_id);
  if (!conceptosResult.ok) {
    return <><PageHeader title="Liquidación" subtitle="Revise los conceptos con tarifa vigente para el trámite." /><Alert severity="error">{conceptosResult.mensaje}</Alert></>;
  }

  if (!liquidacionResult.liquidacion) {
    const hijosResult = await obtenerHijosPorPadreAction(atencion.servicio.id, 'VALORES');
    if (!hijosResult.ok) {
      return <><PageHeader title="Liquidación" subtitle="Revise los conceptos con tarifa vigente para el trámite." /><Alert severity="error">{hijosResult.mensaje}</Alert></>;
    }

    const idsHijosActivos = new Set(
      hijosResult.datos
        .filter((hijo) => hijo.estado === 'ACTIVO' && hijo.tipo_relacion === 'VALORES')
        .map((hijo) => hijo.id),
    );
    conceptosResult = {
      ok: true,
      conceptos: conceptosResult.conceptos.filter((concepto) => idsHijosActivos.has(concepto.arancel_detalle_id)),
    };
  }

  return <>
    <PageHeader title="Liquidación" subtitle="Revise el importe y genere la liquidación después de verificar los requisitos." />
    <LiquidacionAtencionVut atencion={atencion} liquidacionInicial={liquidacionResult.liquidacion} conceptos={conceptosResult.conceptos} />
  </>;
}

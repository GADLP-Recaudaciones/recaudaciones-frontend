import Link from 'next/link';
import { Alert, Button, Stack } from '@mui/material';
import { PageHeader } from '@/common/components/PageHeader';
import { exigirModulo } from '@/features/seguridad/auth/services/guardias';
import { MODULOS } from '@/features/seguridad/comun/constantes';
import { listarCuentasBancariasAction } from '@/features/catalogos/cuentas-bancarias/acciones';
import { obtenerAtencionVutAction, obtenerLiquidacionVutAction, obtenerPagoVutAction } from '@/features/tramite-vut/acciones';
import { PagoAtencionVut } from '@/features/tramite-vut/components/PagoAtencionVut';

export const instant = false;

export default async function PagoVutPage({ params }: { params: Promise<{ id: string }> }) {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  const { id } = await params;
  const atencionResultado = await obtenerAtencionVutAction(id);
  if (!atencionResultado.ok) {
    return <><PageHeader title="Pago" subtitle="Registro del pago de la liquidación VUT." /><Alert severity="error">{atencionResultado.mensaje}</Alert></>;
  }
  const atencion = atencionResultado.atencion;
  const liquidacionResultado = await obtenerLiquidacionVutAction(atencion.ingreso_tramite_id);
  if (!liquidacionResultado.ok || !liquidacionResultado.liquidacion) {
    const mensaje = liquidacionResultado.ok
      ? 'Primero debe generar la liquidación del trámite.'
      : liquidacionResultado.mensaje;
    return <><PageHeader title="Pago" subtitle="Registro del pago de la liquidación VUT." /><Alert severity="warning">{mensaje}</Alert><Stack sx={{ mt: 2 }}><Button component={Link} href={`/tramite-vut/expedientes/${encodeURIComponent(id)}/liquidacion`}>Ir a liquidación</Button></Stack></>;
  }

  const [pagoResultado, cuentasResultado] = await Promise.all([
    obtenerPagoVutAction(id),
    listarCuentasBancariasAction({ page: 1, limit: 100, status: 'ACTIVO' }),
  ]);
  if (!pagoResultado.ok) {
    return <><PageHeader title="Pago" subtitle="Registro del pago de la liquidación VUT." /><Alert severity="error">{pagoResultado.mensaje}</Alert></>;
  }
  if (!cuentasResultado.ok) {
    return <><PageHeader title="Pago" subtitle="Registro del pago de la liquidación VUT." /><Alert severity="error">{cuentasResultado.mensaje}</Alert></>;
  }

  return <>
    <PageHeader title="Pago" subtitle="Registre el pago correspondiente a la liquidación del trámite." />
    <PagoAtencionVut
      atencion={atencion}
      liquidacion={liquidacionResultado.liquidacion}
      cuentas={cuentasResultado.pagina.items.filter((cuenta) => cuenta.estado === 'ACTIVO')}
      pagoInicial={pagoResultado.pago}
    />
  </>;
}

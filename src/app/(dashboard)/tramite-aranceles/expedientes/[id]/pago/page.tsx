import Link from "next/link";
import { Alert, Button, Stack } from "@mui/material";
import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import {
  obtenerAtencionVutActionTA,
  obtenerLiquidacionVutActionTA,
  obtenerPagoVutActionTA,
  listarCuentasBancariasActionTA,
  listarTiposTramitePorUnidadActionTA, // Añadimos esta
} from "@/features/tramite-vut/acciones";
import { PagoAtencionVut } from "@/features/tramite-vut/components/PagoAtencionVut";

export const instant = false;

export default async function PagoVutPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ingreso?: string }>;
}) {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  const { id } = await params;
  const { ingreso } = await searchParams;
  const atencionResultado = await obtenerAtencionVutActionTA(id, ingreso);
  if (!atencionResultado.ok) {
    return (
      <>
        <PageHeader
          title="Pago"
          subtitle="Registro del pago de la liquidación de un Arancel."
        />
        <Alert severity="error">{atencionResultado.mensaje}</Alert>
      </>
    );
  }
  const atencion = atencionResultado.atencion;
  const liquidacionResultado = await obtenerLiquidacionVutActionTA(
    atencion.ingreso_tramite_id,
  );
  if (!liquidacionResultado.ok || !liquidacionResultado.liquidacion) {
    const mensaje = liquidacionResultado.ok
      ? "Primero debe generar la liquidación del trámite."
      : liquidacionResultado.mensaje;
    return (
      <>
        <PageHeader
          title="Pago"
          subtitle="Registro del pago de la liquidación de un Arancel."
        />
        <Alert severity="warning">{mensaje}</Alert>
        <Stack sx={{ mt: 2 }}>
          <Button
            component={Link}
            href={`/tramite-aranceles/expedientes/${encodeURIComponent(id)}/liquidacion`}
          >
            Ir a liquidación
          </Button>
        </Stack>
      </>
    );
  }
  // Enviamos el tramite_id para que el backend resuelva la unidad organizacional
  const [pagoResultado, cuentasResultado] = await Promise.all([
    obtenerPagoVutActionTA(id, atencion.ingreso_tramite_id),
    listarCuentasBancariasActionTA({
      page: 1,
      limit: 100,
      status: "ACTIVO",
      tramite_id: atencion.tramite.id, // <-- Enviamos el ID del trámite
    }),
  ]);
  if (!pagoResultado.ok) {
    return (
      <>
        <PageHeader
          title="Pago"
          subtitle="Registro del pago de la liquidación de un Arancel."
        />
        <Alert severity="error">{pagoResultado.mensaje}</Alert>
      </>
    );
  }
  if (!cuentasResultado.ok) {
    return (
      <>
        <PageHeader
          title="Pago"
          subtitle="Registro del pago de la liquidación de un Arancel."
        />
        <Alert severity="error">{cuentasResultado.mensaje}</Alert>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Pago"
        subtitle="Registre el pago correspondiente a la liquidación del trámite."
      />
      <PagoAtencionVut
        atencion={atencion}
        liquidacion={liquidacionResultado.liquidacion}
        cuentas={cuentasResultado.pagina.items.filter(
          (cuenta) => cuenta.estado === "ACTIVO",
        )}
        pagoInicial={pagoResultado.pago}
      />
    </>
  );
}

import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import {
  obtenerAtencionVutAction,
  obtenerLiquidacionVutAction,
  obtenerPagoVutAction,
} from "@/features/tramite-vut/acciones";
import { CerrarAtencionVut } from "@/features/tramite-vut/components/CerrarAtencionVut";

export const instant = false;

const PASOS = [
  "Solicitud y persona",
  "Documentos",
  "Liquidación",
  "Pago",
  "Finalización",
];

function moneda(valor: string) {
  return new Intl.NumberFormat("es-BO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(valor) || 0);
}

export default async function FinalizacionVutPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ingreso?: string }>;
}) {
  await exigirModulo(MODULOS.tramitesVutCodigos);
  const { id } = await params;
  const { ingreso } = await searchParams;
  const atencionResultado = await obtenerAtencionVutAction(id, ingreso);
  if (!atencionResultado.ok) {
    return (
      <>
        <PageHeader
          title="Finalización"
          subtitle="Cierre del flujo de atención VUT."
        />
        <Alert severity="error">{atencionResultado.mensaje}</Alert>
      </>
    );
  }
  const atencion = atencionResultado.atencion;
  const liquidacionResultado = await obtenerLiquidacionVutAction(
    atencion.ingreso_tramite_id,
  );
  const pagoResultado = await obtenerPagoVutAction(
    id,
    atencion.ingreso_tramite_id,
    ["FINALIZACION", "CONCLUIDO", "FINALIZADO"].includes(
      atencion.tramite.estado_tramite,
    ),
  );
  if (
    !liquidacionResultado.ok ||
    !liquidacionResultado.liquidacion ||
    !pagoResultado.ok ||
    !pagoResultado.pago
  ) {
    const mensaje = !liquidacionResultado.ok
      ? liquidacionResultado.mensaje
      : !liquidacionResultado.liquidacion
        ? "El trámite aún no tiene liquidación."
        : !pagoResultado.ok
          ? pagoResultado.mensaje
          : "Registre el pago antes de finalizar la atención.";
    return (
      <>
        <PageHeader
          title="Finalización"
          subtitle="Cierre del flujo de atención VUT."
        />
        <Alert severity="warning">{mensaje}</Alert>
        <Stack sx={{ mt: 2 }}>
          <Button
            href={`/tramite-aranceles/expedientes/${encodeURIComponent(id)}/pago`}
          >
            Volver al pago
          </Button>
        </Stack>
      </>
    );
  }

  const pago = pagoResultado.pago;
  if (pago.estado_pago !== "PAGADO") {
    return (
      <>
        <PageHeader
          title="Finalización"
          subtitle="El trámite podrá concluir cuando el pago figure como pagado."
        />
        <Alert severity="warning">
          El pago todavía está pendiente. Vuelva al paso Pago para simular la
          respuesta de Banco Unión.
        </Alert>
        <Stack sx={{ mt: 2 }}>
          <Button
            href={`/tramite-aranceles/expedientes/${encodeURIComponent(id)}/pago`}
          >
            Volver al pago
          </Button>
        </Stack>
      </>
    );
  }
  return (
    <>
      <PageHeader
        title="Finalización"
        subtitle="El flujo de atención de aranceles concluye después de registrar el pago."
      />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "220px minmax(0, 1fr)" },
          gap: 2,
        }}
      >
        <Paper
          variant="outlined"
          sx={{ p: 2, alignSelf: "start", borderRadius: 2 }}
        >
          <Typography sx={{ mb: 1.5, fontWeight: 700 }}>
            Pasos de esta atención
          </Typography>
          <Stack spacing={0.5}>
            {PASOS.map((paso, indice) => (
              <Stack
                key={paso}
                direction="row"
                spacing={1}
                sx={{
                  alignItems: "center",
                  p: 1,
                  borderRadius: 1,
                  bgcolor: indice === 4 ? "action.selected" : "transparent",
                  color: indice === 4 ? "primary.main" : "text.secondary",
                }}
              >
                {indice < 4 ? (
                  <CheckCircleOutlineOutlinedIcon
                    fontSize="small"
                    color="success"
                  />
                ) : (
                  <Typography
                    variant="caption"
                    sx={{ width: 24, textAlign: "center", fontWeight: 700 }}
                  >
                    5
                  </Typography>
                )}
                <Typography
                  variant="body2"
                  sx={{ fontWeight: indice === 4 ? 700 : 500 }}
                >
                  {paso}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Paper>
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
          <Typography
            variant="overline"
            color="primary.main"
            sx={{ fontWeight: 800 }}
          >
            PASO 5 DE 5
          </Typography>
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", mt: 1 }}
          >
            <CheckCircleOutlineOutlinedIcon color="success" />
            <Typography variant="h5" sx={{ fontWeight: 750 }}>
              Atención finalizada
            </Typography>
          </Stack>
          <Typography color="text.secondary" sx={{ mt: 1, mb: 2 }}>
            {atencion.tramite.estado_tramite === "CONCLUIDO"
              ? `El trámite ${atencion.tramite.nro_tramite} ha sido concluido.`
              : `El trámite ${atencion.tramite.nro_tramite} completó la solicitud, los documentos, la liquidación y el registro de pago.`}
          </Typography>
          <Alert severity="warning" sx={{ mb: 2 }}>
            El estado PAGADO proviene del modo demostración; no se consultó ni
            se realizó una transacción con Banco Unión.
          </Alert>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
              },
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary">
                LIQUIDACIÓN
              </Typography>
              <Typography>
                {liquidacionResultado.liquidacion.nro_liquidacion}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                TOTAL LIQUIDADO
              </Typography>
              <Typography>
                Bs {moneda(liquidacionResultado.liquidacion.monto_total)}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                COMPROBANTE
              </Typography>
              <Typography>{pago.nro_comprobante || "—"}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                ESTADO DEL PAGO
              </Typography>
              <Chip
                size="small"
                label={pago.estado_pago}
                color={pago.estado_pago === "PAGADO" ? "success" : "default"}
              />
            </Box>
          </Box>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            sx={{ justifyContent: "flex-end", mt: 3, gap: 1 }}
          >
            <Button href="/tramite-aranceles/expedientes" variant="contained">
              Volver a trámites
            </Button>
          </Stack>
          <CerrarAtencionVut
            tramiteId={atencion.tramite.id}
            estado={atencion.tramite.estado_tramite}
          />
        </Paper>
      </Box>
    </>
  );
}

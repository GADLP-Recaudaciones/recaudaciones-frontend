import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import { PageHeader } from "@/common/components/PageHeader";
import { exigirModulo } from "@/features/seguridad/auth/services/guardias";
import { MODULOS } from "@/features/seguridad/comun/constantes";
import {
  obtenerAtencionVutActionTA,
  obtenerLiquidacionVutActionTA,
  obtenerPagoVutActionTA,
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

/* ─────────── Tarjeta de dato (reutilizable) ─────────── */
function DatoResumen({
  etiqueta,
  valor,
  icono,
  chip,
}: {
  etiqueta: string;
  valor?: string;
  icono: React.ReactNode;
  chip?: React.ReactNode;
}) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.75,
        borderRadius: 2,
        display: "flex",
        gap: 1.5,
        alignItems: "flex-start",
        height: "100%",
      }}
    >
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 1.5,
          bgcolor: "action.selected",
          color: "primary.main",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
        }}
      >
        {icono}
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            display: "block",
            fontSize: 11,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 0.4,
            mb: 0.25,
          }}
        >
          {etiqueta}
        </Typography>
        {chip ?? (
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: 14,
              overflowWrap: "anywhere",
              lineHeight: 1.3,
            }}
          >
            {valor || "—"}
          </Typography>
        )}
      </Box>
    </Paper>
  );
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
  const atencionResultado = await obtenerAtencionVutActionTA(id, ingreso);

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
  const liquidacionResultado = await obtenerLiquidacionVutActionTA(
    atencion.ingreso_tramite_id,
  );
  const pagoResultado = await obtenerPagoVutActionTA(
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
          width: "100%",
          minWidth: 0,
          mx: "auto",
        }}
      >
        {/* Stepper horizontal */}
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 1, sm: 1.5, md: 2 },
            mb: { xs: 2, md: 3 },
            borderRadius: 2,
            overflowX: "auto",
          }}
        >
          <Stepper
            activeStep={4}
            alternativeLabel
            sx={{ minWidth: { xs: 520, sm: "auto" } }}
          >
            {PASOS.map((paso) => (
              <Step key={paso}>
                <StepLabel>{paso}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Paper>

        {/* Header de contexto */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="h5" sx={{ fontWeight: 750, mt: 0.5 }}>
            Trámite {atencion.tramite.nro_tramite}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {atencion.tramite.estado_tramite === "CONCLUIDO"
              ? "El trámite ha sido concluido."
              : "Todos los pasos de la atención fueron completados."}
          </Typography>
        </Box>

        {/* Hero de éxito */}
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 2.5, sm: 3, md: 4 },
            borderRadius: 2,
            mb: 2,
            borderColor: "success.main",
            bgcolor: "rgba(46, 125, 50, 0.06)",
            textAlign: "center",
          }}
        >
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              bgcolor: "success.main",
              color: "common.white",
              display: "grid",
              placeItems: "center",
              mx: "auto",
              mb: 2,
              boxShadow: 3,
            }}
          >
            <CheckCircleOutlineOutlinedIcon sx={{ fontSize: 38 }} />
          </Box>
          <Typography
            variant="h4"
            sx={{ fontWeight: 800, color: "success.dark", lineHeight: 1.2 }}
          >
            Atención finalizada
          </Typography>
          <Typography
            color="text.secondary"
            sx={{ mt: 1, maxWidth: 560, mx: "auto" }}
          >
            {atencion.tramite.estado_tramite === "CONCLUIDO"
              ? `El trámite ${atencion.tramite.nro_tramite} ha sido concluido correctamente.`
              : `El trámite ${atencion.tramite.nro_tramite} completó la solicitud, los documentos, la liquidación y el registro de pago.`}
          </Typography>

          <Alert
            severity="info"
            icon={false}
            sx={{
              mt: 2.5,
              maxWidth: 560,
              mx: "auto",
              textAlign: "left",
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: "info.light",
            }}
          >
            <Typography variant="body2">
              El estado <strong>PAGADO</strong> proviene del modo demostración;
              no se consultó ni se realizó una transacción con Banco Unión.
            </Typography>
          </Alert>
          {/* Cierre de atención (mismo componente, sin tocar) */}
          <Box sx={{ mt: 2 }}>
            <CerrarAtencionVut
              tramiteId={atencion.tramite.id}
              estado={atencion.tramite.estado_tramite}
            />
          </Box>
        </Paper>

        {/* Resumen de datos */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              md: "repeat(4, minmax(0, 1fr))",
            },
            gap: 1.5,
            mb: 2,
          }}
        >
          <DatoResumen
            etiqueta="Liquidación"
            valor={liquidacionResultado.liquidacion.nro_liquidacion}
            icono={<ReceiptLongOutlinedIcon fontSize="small" />}
          />
          <DatoResumen
            etiqueta="Total liquidado"
            valor={`Bs ${moneda(liquidacionResultado.liquidacion.monto_total)}`}
            icono={<PaymentsOutlinedIcon fontSize="small" />}
          />
          <DatoResumen
            etiqueta="Comprobante"
            valor={pago.nro_comprobante || "—"}
            icono={<ConfirmationNumberOutlinedIcon fontSize="small" />}
          />
          <DatoResumen
            etiqueta="Estado del pago"
            icono={<CheckCircleOutlineOutlinedIcon fontSize="small" />}
            chip={
              <Chip
                size="small"
                label={pago.estado_pago}
                color={pago.estado_pago === "PAGADO" ? "success" : "default"}
                sx={{ fontWeight: 700 }}
              />
            }
          />
        </Box>

        {/* Acciones */}
        <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
          <Stack
            direction={{ xs: "column-reverse", sm: "row" }}
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Button
              href="/tramite-aranceles/expedientes"
              color="inherit"
              size="small"
              startIcon={<ArrowBackOutlinedIcon />}
              sx={{ textTransform: "none" }}
            >
              Volver a trámites
            </Button>
            <Button
              href="/tramite-aranceles/expedientes"
              variant="contained"
              sx={{ textTransform: "none", fontWeight: 700, px: 3 }}
            >
              Ir al listado
            </Button>
          </Stack>
        </Paper>
      </Box>
    </>
  );
}

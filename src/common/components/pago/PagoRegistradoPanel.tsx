import type { ReactNode } from "react";
import { Alert, Box, Chip, Paper, Stack, Typography } from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import { formatearMontoConMoneda } from "@/common/lib/money";
import { estadoEstilo } from "@/theme/tokens";
import { PagoDato, type PagoDatoItem } from "./PagoDato";

interface Props {
  estadoPago: string;
  monto: number | string | null | undefined;
  descripcionPagado: string;
  descripcionPendiente: string;
  datos: PagoDatoItem[];
  columnasDetalle?: 2 | 3;
  accionesPendiente?: ReactNode;
  accionesPagado?: ReactNode;
  avisoDemo?: string;
  mostrarAvisoDemo?: boolean;
}

/**
 * Estado posterior al registro de un pago.
 *
 * Unifica el panel de éxito y de verificación pendiente de los flujos de
 * aranceles y tributaria. Las acciones propias de cada flujo se reciben como
 * nodos para no mezclar su lógica con la presentación.
 */
export function PagoRegistradoPanel({
  estadoPago,
  monto,
  descripcionPagado,
  descripcionPendiente,
  datos,
  columnasDetalle = 2,
  accionesPendiente,
  accionesPagado,
  avisoDemo = "Modo demostración: la confirmación genera referencias ficticias. No se conecta con Banco Unión ni acredita un pago real.",
  mostrarAvisoDemo,
}: Props) {
  const esPagado = estadoPago === "PAGADO";
  const esPendiente = estadoPago === "PENDIENTE";
  const estilo = estadoEstilo(estadoPago);
  const mostrarAviso =
    esPendiente && (mostrarAvisoDemo ?? true);

  return (
    <Paper
      variant="outlined"
      sx={{ p: { xs: 1.5, sm: 2, md: 2.5 }, borderRadius: 2 }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{
          alignItems: { sm: "center" },
          justifyContent: "space-between",
          gap: 1,
          mb: 2,
        }}
      >
        <Box>
          <Typography
            variant="h6"
            sx={{ fontWeight: 750, fontSize: 16 }}
          >
            {esPagado ? "Pago confirmado" : "Pago registrado"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {esPagado ? descripcionPagado : descripcionPendiente}
          </Typography>
        </Box>
        <Chip
          label={estilo.label}
          icon={
            esPagado ? (
              <CheckCircleOutlineOutlinedIcon />
            ) : (
              <ReceiptLongOutlinedIcon />
            )
          }
          sx={{
            color: estilo.color,
            bgcolor: estilo.background,
            fontWeight: 700,
          }}
        />
      </Stack>

      <Paper
        variant="outlined"
        sx={{
          p: 2,
          mb: 2,
          borderRadius: 2,
          borderColor: esPagado ? "success.main" : "warning.main",
          bgcolor: esPagado ? "success.light" : "warning.light",
        }}
      >
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            fontSize: 12,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 0.4,
          }}
        >
          Importe registrado
        </Typography>
        <Typography
          variant="h4"
          sx={{
            color: esPagado ? "success.dark" : "warning.dark",
            fontWeight: 800,
            lineHeight: 1.2,
            mb: 2,
            overflowWrap: "anywhere",
          }}
        >
          {formatearMontoConMoneda(monto ?? 0)}
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr 1fr",
              sm: `repeat(${columnasDetalle}, minmax(0, 1fr))`,
            },
            gap: 1.5,
          }}
        >
          {datos.map((dato) => (
            <PagoDato key={dato.etiqueta} {...dato} />
          ))}
        </Box>
      </Paper>

      {mostrarAviso ? (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {avisoDemo}
        </Alert>
      ) : null}
      {esPendiente
        ? accionesPendiente
        : esPagado
          ? accionesPagado
          : null}
    </Paper>
  );
}

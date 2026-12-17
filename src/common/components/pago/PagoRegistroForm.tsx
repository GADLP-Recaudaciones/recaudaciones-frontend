"use client";

import type { ReactNode } from "react";
import {
  Alert,
  Box,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import { CurrencyField } from "../CurrencyField";
import { DateField } from "../DateField";
import {
  MetodoPagoSelector,
  type MetodoPago,
} from "../MetodoPagoSelector";
import { formatearMontoConMoneda } from "@/common/lib/money";
import type { CuentaBancaria } from "@/features/catalogos/cuentas-bancarias/tipos";

interface Props {
  totalLiquidado: number | string | null | undefined;
  etiquetaSecundaria: string;
  valorSecundario: string;
  modoPago: MetodoPago;
  onModoPagoChange: (modo: MetodoPago) => void;
  cuentas: CuentaBancaria[];
  cuenta: string;
  onCuentaChange: (valor: string) => void;
  errorCuenta?: string;
  fecha: string;
  onFechaChange: (valor: string) => void;
  errorFecha?: string;
  monto: number | null;
  onMontoChange: (valor: number | null) => void;
  onMontoValidityChange: (valido: boolean) => void;
  errorMonto?: string;
  comprobante: string;
  onComprobanteChange: (valor: string) => void;
  transaccion: string;
  onTransaccionChange: (valor: string) => void;
  observacion: string;
  onObservacionChange: (valor: string) => void;
  qrBlock?: ReactNode;
}

/**
 * Formulario visual compartido para registrar un pago.
 *
 * No administra estados ni llama servicios: recibe valores y callbacks de cada
 * flujo. Así aranceles y tributaria conservan sus acciones y validaciones, pero
 * presentan la misma jerarquía, los mismos campos y la misma respuesta visual.
 */
export function PagoRegistroForm({
  totalLiquidado,
  etiquetaSecundaria,
  valorSecundario,
  modoPago,
  onModoPagoChange,
  cuentas,
  cuenta,
  onCuentaChange,
  errorCuenta,
  fecha,
  onFechaChange,
  errorFecha,
  monto,
  onMontoChange,
  onMontoValidityChange,
  errorMonto,
  comprobante,
  onComprobanteChange,
  transaccion,
  onTransaccionChange,
  observacion,
  onObservacionChange,
  qrBlock,
}: Props) {
  const total = formatearMontoConMoneda(totalLiquidado ?? 0);

  return (
    <Stack spacing={2}>
      {/* Total de la liquidación */}
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 1.75, sm: 2.25 },
          borderRadius: 2,
          borderColor: "primary.main",
          bgcolor: "primary.light",
          position: { md: "sticky" },
          top: { md: 96 },
          zIndex: 1,
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          sx={{
            alignItems: { sm: "center" },
            justifyContent: "space-between",
            gap: 1.5,
          }}
        >
          <Box>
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
              Total liquidado
            </Typography>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                color: "primary.main",
                lineHeight: 1.15,
                overflowWrap: "anywhere",
              }}
            >
              {total}
            </Typography>
          </Box>
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center" }}
          >
            <ReceiptLongOutlinedIcon color="action" />
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", fontSize: 12 }}
              >
                {etiquetaSecundaria}
              </Typography>
              <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                {valorSecundario || "—"}
              </Typography>
            </Box>
          </Stack>
        </Stack>
      </Paper>

      {/* Modo de pago */}
      <Paper
        variant="outlined"
        sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2 }}
      >
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 700, mb: 1.5, fontSize: 14 }}
        >
          Elija cómo registrará el pago
        </Typography>
        <MetodoPagoSelector value={modoPago} onChange={onModoPagoChange} />
      </Paper>

      {/* Datos del pago */}
      <Paper
        variant="outlined"
        sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2 }}
      >
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 700, mb: 1.5, fontSize: 14 }}
        >
          Datos del pago
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
            gap: 2,
          }}
        >
          <TextField
            select
            fullWidth
            size="small"
            required
            label="Cuenta bancaria destino"
            value={cuenta}
            error={Boolean(errorCuenta)}
            helperText={errorCuenta}
            onChange={(event) => onCuentaChange(event.target.value)}
          >
            {cuentas.map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.nro_cuenta} · {item.nombre_cuenta}
              </MenuItem>
            ))}
          </TextField>
          <DateField
            required
            size="small"
            label="Fecha de pago"
            value={fecha}
            error={Boolean(errorFecha)}
            helperText={errorFecha}
            onChange={onFechaChange}
          />
          {modoPago === "MANUAL" ? (
            <>
              <CurrencyField
                required
                fullWidth
                size="small"
                label="Monto pagado"
                value={monto}
                min={0.01}
                onValueChange={onMontoChange}
                onValidityChange={onMontoValidityChange}
                error={Boolean(errorMonto)}
                helperText={errorMonto ?? `Total liquidado: ${total}`}
              />
              <TextField
                fullWidth
                size="small"
                label="N.º de comprobante"
                value={comprobante}
                onChange={(event) => onComprobanteChange(event.target.value)}
              />
              <TextField
                fullWidth
                size="small"
                label="N.º de transacción"
                value={transaccion}
                onChange={(event) => onTransaccionChange(event.target.value)}
              />
              <TextField
                fullWidth
                size="small"
                label="Observaciones"
                value={observacion}
                onChange={(event) => onObservacionChange(event.target.value)}
              />
            </>
          ) : modoPago === "SIMULACION" ? (
            <Alert severity="warning" sx={{ gridColumn: { sm: "1 / -1" } }}>
              Se simulará el total de {total}. La demostración genera
              referencias ficticias y no acredita un pago real.
            </Alert>
          ) : null}
        </Box>

        {modoPago === "QR" && qrBlock ? (
          <Box sx={{ mt: 2 }}>{qrBlock}</Box>
        ) : null}

        {!cuentas.length ? (
          <Alert severity="warning" sx={{ mt: 2 }}>
            No hay cuentas bancarias activas para registrar el pago.
          </Alert>
        ) : null}
      </Paper>
    </Stack>
  );
}

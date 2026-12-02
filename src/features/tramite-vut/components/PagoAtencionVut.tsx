"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { useToast } from "@/common/components/ToastProvider";
import type { CuentaBancaria } from "@/features/catalogos/cuentas-bancarias/tipos";
import type { AtencionVut, LiquidacionVut } from "../tipos";
import {
  registrarPagoVutAction,
  simularConfirmacionPagoVutAction,
} from "../acciones";
import type { PagoVut } from "../services/servicio-pago-vut";

const PASOS = [
  "Solicitud y persona",
  "Documentos",
  "Liquidación",
  "Pago",
  "Finalización",
];

function hoyLocal() {
  const fecha = new Date();
  const desfase = fecha.getTimezoneOffset() * 60000;
  return new Date(fecha.getTime() - desfase).toISOString().slice(0, 10);
}

function moneda(valor: number | string) {
  return new Intl.NumberFormat("es-BO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(valor) || 0);
}

export function PagoAtencionVut({
  atencion,
  liquidacion,
  cuentas,
  pagoInicial,
}: {
  atencion: AtencionVut;
  liquidacion: LiquidacionVut;
  cuentas: CuentaBancaria[];
  pagoInicial: PagoVut | null;
}) {
  const toast = useToast();
  const consultaIngreso = `?ingreso=${encodeURIComponent(atencion.ingreso_tramite_id)}`;
  const [pago, setPago] = useState(pagoInicial);
  const [cuenta, setCuenta] = useState("");
  const [fecha, setFecha] = useState(hoyLocal);
  const [monto, setMonto] = useState(liquidacion.monto_total);
  const [comprobante, setComprobante] = useState("");
  const [transaccion, setTransaccion] = useState("");
  const [observacion, setObservacion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [simulando, setSimulando] = useState(false);
  const [error, setError] = useState("");
  const [modoPago, setModoPago] = useState<"MANUAL" | "SIMULACION">("MANUAL");

  async function registrar() {
    if (
      !cuenta ||
      !fecha ||
      !Number.isFinite(Number(monto)) ||
      Number(monto) <= 0
    ) {
      setError(
        "Seleccione la cuenta bancaria e ingrese una fecha y un importe válidos.",
      );
      return;
    }
    setGuardando(true);
    setError("");
    const resultado = await registrarPagoVutAction({
      tramite_id: atencion.tramite.id,
      ingreso_tramite_id: atencion.ingreso_tramite_id,
      cuenta_bancaria_id: cuenta,
      monto: Number(monto).toFixed(2),
      fecha,
      tipo_pago: "TRANSFERENCIA",
      nro_comprobante: comprobante.trim() || undefined,
      nro_transaccion: transaccion.trim() || undefined,
      observacion: observacion.trim() || undefined,
    });
    setGuardando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      toast.error(resultado.mensaje);
      return;
    }
    setPago(resultado.pago);
    toast.success("El pago fue registrado para verificación.");
  }

  async function simularConfirmacion() {
    if (!pago) return;
    setSimulando(true);
    setError("");
    const resultado = await simularConfirmacionPagoVutAction(pago.id);
    setSimulando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      toast.error(resultado.mensaje);
      return;
    }
    setPago(resultado.pago);
    toast.success(resultado.mensaje);
  }

  async function simularPagoCompleto() {
    if (!cuenta || !fecha) {
      setError("Seleccione la cuenta bancaria para simular el pago.");
      return;
    }
    setGuardando(true);
    setError("");
    const registro = await registrarPagoVutAction({
      tramite_id: atencion.tramite.id,
      ingreso_tramite_id: atencion.ingreso_tramite_id,
      cuenta_bancaria_id: cuenta,
      monto: Number(liquidacion.monto_total).toFixed(2),
      fecha,
      tipo_pago: "TRANSFERENCIA",
      observacion: "Pago registrado mediante simulación de Banco Unión.",
    });
    setGuardando(false);
    if (!registro.ok) {
      setError(registro.mensaje);
      toast.error(registro.mensaje);
      return;
    }

    setPago(registro.pago);
    setSimulando(true);
    const confirmacion = await simularConfirmacionPagoVutAction(
      registro.pago.id,
    );
    setSimulando(false);
    if (!confirmacion.ok) {
      setError(confirmacion.mensaje);
      toast.error(
        `El pago quedó registrado y pendiente: ${confirmacion.mensaje}`,
      );
      return;
    }
    setPago(confirmacion.pago);
    toast.success(confirmacion.mensaje);
  }

  return (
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
          {PASOS.map((paso, indice) => {
            const numero = indice + 1;
            const activo = numero === 4;
            const completado = numero < 4;
            const href =
              numero === 5 && pago
                ? `/tramite-vut/expedientes/${encodeURIComponent(atencion.tramite.id)}/finalizacion${consultaIngreso}`
                : undefined;
            return (
              <Stack
                key={paso}
                component={href ? Link : "div"}
                href={href}
                direction="row"
                spacing={1}
                sx={{
                  alignItems: "center",
                  p: 1,
                  borderRadius: 1,
                  bgcolor: activo ? "action.selected" : "transparent",
                  color: activo ? "primary.main" : "text.secondary",
                  cursor: href ? "pointer" : "default",
                  textDecoration: "none",
                }}
              >
                {completado ? (
                  <CheckCircleOutlineOutlinedIcon
                    fontSize="small"
                    color="success"
                  />
                ) : (
                  <Typography
                    variant="caption"
                    sx={{ width: 24, textAlign: "center" }}
                  >
                    {numero}
                  </Typography>
                )}
                <Typography
                  variant="body2"
                  sx={{ fontWeight: activo ? 700 : 500 }}
                >
                  {paso}
                </Typography>
              </Stack>
            );
          })}
        </Stack>
      </Paper>

      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="overline"
          color="primary.main"
          sx={{ fontWeight: 800 }}
        >
          PASO 4 DE 5
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: 750, mb: 1.5 }}>
          Pago
        </Typography>
        {pago ? (
          <Paper
            variant="outlined"
            sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}
          >
            <Alert
              severity={pago.estado_pago === "PAGADO" ? "success" : "warning"}
            >
              {pago.estado_pago === "PAGADO"
                ? "Pago confirmado en modo demostración."
                : `Estado del pago: ${pago.estado_pago}`}
            </Alert>
            <Typography variant="h6">Pago registrado</Typography>
            <Typography sx={{ mt: 1 }}>
              Monto: Bs {moneda(pago.monto)}
            </Typography>
            <Typography>Fecha: {pago.fecha}</Typography>
            <Typography>Comprobante: {pago.nro_comprobante || "—"}</Typography>
            <Typography>Transacción: {pago.nro_transaccion || "—"}</Typography>
            <Typography>Estado del pago: {pago.estado_pago}</Typography>
            <Typography>Estado del registro: {pago.estado}</Typography>
            {pago.estado_pago === "PENDIENTE" ? (
              <>
                <Alert severity="info" sx={{ mt: 2 }}>
                  Modo demostración: genera referencias ficticias y no contacta
                  a Banco Unión.
                </Alert>
                <Stack
                  direction="row"
                  sx={{ justifyContent: "flex-end", mt: 2 }}
                >
                  <Button
                    variant="outlined"
                    onClick={() => void simularConfirmacion()}
                    disabled={simulando}
                  >
                    {simulando
                      ? "Simulando confirmación…"
                      : "Simular confirmación Banco Unión (demo)"}
                  </Button>
                </Stack>
              </>
            ) : pago.estado_pago === "PAGADO" ? (
              <Stack direction="row" sx={{ justifyContent: "flex-end", mt: 2 }}>
                <Button
                  component={Link}
                  href={`/tramite-vut/expedientes/${encodeURIComponent(atencion.tramite.id)}/finalizacion${consultaIngreso}`}
                  variant="contained"
                >
                  Continuar a finalización →
                </Button>
              </Stack>
            ) : null}
            {error ? (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            ) : null}
          </Paper>
        ) : (
          <Paper
            variant="outlined"
            sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}
          >
            <Typography variant="h6" sx={{ mb: 0.5 }}>
              Pago de la liquidación
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              Liquidación {liquidacion.nro_liquidacion} · Trámite{" "}
              {atencion.tramite.nro_tramite}
            </Typography>
            <Alert severity="info" sx={{ mb: 2 }}>
              Total liquidado: Bs {moneda(liquidacion.monto_total)}. El pago
              quedará pendiente de verificación.
            </Alert>
            {error ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            ) : null}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 1.5,
                mb: 2,
              }}
            >
              <Card
                variant="outlined"
                sx={{
                  borderColor:
                    modoPago === "MANUAL" ? "primary.main" : "divider",
                  bgcolor:
                    modoPago === "MANUAL"
                      ? "action.selected"
                      : "background.paper",
                }}
              >
                <CardActionArea onClick={() => setModoPago("MANUAL")}>
                  <CardContent sx={{ p: 1.5 }}>
                    <Typography sx={{ fontWeight: 700 }}>
                      Registrar pago manual
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Ingrese la cuenta, fecha, importe y datos del comprobante.
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
              <Card
                variant="outlined"
                sx={{
                  borderColor:
                    modoPago === "SIMULACION" ? "primary.main" : "divider",
                  bgcolor:
                    modoPago === "SIMULACION"
                      ? "action.selected"
                      : "background.paper",
                }}
              >
                <CardActionArea onClick={() => setModoPago("SIMULACION")}>
                  <CardContent sx={{ p: 1.5 }}>
                    <Typography sx={{ fontWeight: 700 }}>
                      Simular pago
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Genera una confirmación demo de Banco Unión para probar el
                      flujo.
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Box>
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
              <TextField
                select
                required
                label="Cuenta bancaria destino"
                value={cuenta}
                onChange={(event) => setCuenta(event.target.value)}
              >
                {cuentas.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.nro_cuenta} · {item.nombre_cuenta}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                required
                type="date"
                label="Fecha de pago"
                value={fecha}
                onChange={(event) => setFecha(event.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              {modoPago === "MANUAL" ? (
                <>
                  <TextField
                    required
                    type="number"
                    label="Monto pagado (Bs)"
                    value={monto}
                    onChange={(event) => setMonto(event.target.value)}
                    slotProps={{ htmlInput: { min: 0.01, step: "0.01" } }}
                  />
                  <TextField
                    label="N.º de comprobante"
                    value={comprobante}
                    onChange={(event) => setComprobante(event.target.value)}
                  />
                  <TextField
                    label="N.º de transacción"
                    value={transaccion}
                    onChange={(event) => setTransaccion(event.target.value)}
                  />
                  <TextField
                    label="Observaciones"
                    value={observacion}
                    onChange={(event) => setObservacion(event.target.value)}
                  />
                </>
              ) : (
                <Alert severity="warning" sx={{ gridColumn: { sm: "1 / -1" } }}>
                  La simulación usa el total liquidado y crea referencias
                  ficticias. No se conecta con Banco Unión ni acredita un pago
                  real.
                </Alert>
              )}
            </Box>
            {!cuentas.length ? (
              <Alert severity="warning" sx={{ mt: 2 }}>
                No hay cuentas bancarias activas para registrar el pago.
              </Alert>
            ) : null}
            <Stack
              direction={{ xs: "column-reverse", sm: "row" }}
              sx={{ justifyContent: "space-between", mt: 3, gap: 1 }}
            >
              <Button
                component={Link}
                href={`/tramite-vut/expedientes/${encodeURIComponent(atencion.tramite.id)}/liquidacion${consultaIngreso}`}
                variant="outlined"
                startIcon={<ArrowBackOutlinedIcon />}
              >
                Volver a liquidación
              </Button>
              <Button
                variant="contained"
                onClick={() =>
                  void (modoPago === "MANUAL"
                    ? registrar()
                    : simularPagoCompleto())
                }
                disabled={guardando || simulando || !cuentas.length}
              >
                {guardando || simulando
                  ? modoPago === "MANUAL"
                    ? "Registrando…"
                    : "Simulando pago…"
                  : modoPago === "MANUAL"
                    ? "Registrar pago manual"
                    : "Simular pago Banco Unión"}
              </Button>
            </Stack>
          </Paper>
        )}
      </Box>
    </Box>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from "@mui/material";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { DateField } from "@/common/components/DateField";
import { PagoQrBlock } from "./pago-qr/PagoQrBlock";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import type { CuentaBancaria } from "@/features/catalogos/cuentas-bancarias/tipos";
import type { AtencionVut, LiquidacionVut } from "../tipos";
import {
  registrarPagoVutActionTA,
  simularConfirmacionPagoVutActionTA,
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

function DatoPago({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          display: "block",
          fontSize: 11,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: 0.4,
        }}
      >
        {etiqueta}
      </Typography>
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
    </Box>
  );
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
    const [modoPago, setModoPago] = useState<"MANUAL" | "SIMULACION" | "QR">("MANUAL");
  const [confirmacionAbierta, setConfirmacionAbierta] = useState(false);

  /* ─────────── Handlers (intactos) ─────────── */
  async function registrar() {
    if (
      !cuenta ||
      !fecha ||
      !Number.isFinite(Number(monto)) ||
      Number(monto) <= 0
    ) {
      toast.error(
        "Seleccione la cuenta bancaria e ingrese una fecha y un importe válidos.",
      );
      return;
    }
    setGuardando(true);
    const resultado = await registrarPagoVutActionTA({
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
      toast.error(resultado.mensaje);
      return;
    }
    setPago(resultado.pago);
    toast.success("El pago fue registrado para verificación.");
  }

  async function simularConfirmacion() {
    if (!pago) return;
    setSimulando(true);
    const resultado = await simularConfirmacionPagoVutActionTA(pago.id);
    setSimulando(false);
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      return;
    }
    setPago(resultado.pago);
    toast.success(resultado.mensaje);
  }

  async function simularPagoCompleto() {
    if (!cuenta || !fecha) {
      toast.error("Seleccione la cuenta bancaria para simular el pago.");
      return;
    }
    setGuardando(true);
    const registro = await registrarPagoVutActionTA({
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
      toast.error(registro.mensaje);
      return;
    }

    setPago(registro.pago);
    setSimulando(true);
    const confirmacion = await simularConfirmacionPagoVutActionTA(
      registro.pago.id,
    );
    setSimulando(false);
    if (!confirmacion.ok) {
      toast.error(
        `El pago quedó registrado y pendiente: ${confirmacion.mensaje}`,
      );
      return;
    }
    setPago(confirmacion.pago);
    toast.success(confirmacion.mensaje);
  }

  function solicitarSimulacion() {
    if (!cuenta || !fecha) {
      toast.error("Seleccione la cuenta bancaria para simular el pago.");
      return;
    }
    setConfirmacionAbierta(true);
  }

  /* ─────────── Render ─────────── */
  return (
    <>
      <Box
        sx={{
          width: "100%",
          minWidth: 0,
          mx: "auto",
        }}
      >
        {/* Stepper */}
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
            activeStep={3}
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

        {/* Header */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          sx={{
            justifyContent: "space-between",
            alignItems: { sm: "center" },
            gap: 1.5,
            mb: 2,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h5" sx={{ fontWeight: 750, mt: 0.5 }}>
              Trámite {atencion.tramite.nro_tramite}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Liquidación {liquidacion.nro_liquidacion} · Total Bs{" "}
              {moneda(liquidacion.monto_total)}
            </Typography>
          </Box>
          <Button
            component={Link}
            href={`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}/liquidacion${consultaIngreso}`}
            size="small"
            startIcon={<ArrowBackOutlinedIcon />}
            sx={{
              textTransform: "none",
              alignSelf: { xs: "flex-start", sm: "center" },
            }}
          >
            Ver liquidación
          </Button>
        </Stack>

        {pago ? (
          /* ═══════════════ ESTADO: PAGO YA REGISTRADO ═══════════════ */
          <Paper
            variant="outlined"
            sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2 }}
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
                <Typography variant="h6" sx={{ fontWeight: 700, fontSize: 16 }}>
                  Seguimiento del pago
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {pago.estado_pago === "PAGADO"
                    ? "El pago está confirmado."
                    : "El pago está registrado y pendiente de confirmación."}
                </Typography>
              </Box>
              <Chip
                size="small"
                color={pago.estado_pago === "PAGADO" ? "success" : "warning"}
                icon={
                  pago.estado_pago === "PAGADO" ? (
                    <CheckCircleOutlineOutlinedIcon />
                  ) : (
                    <ReceiptLongOutlinedIcon />
                  )
                }
                label={pago.estado_pago === "PAGADO" ? "Pagado" : "Pendiente"}
                sx={{ fontWeight: 700 }}
              />
            </Stack>

            {/* Card monto */}
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                mb: 2,
                borderRadius: 2,
                borderColor:
                  pago.estado_pago === "PAGADO"
                    ? "success.main"
                    : "warning.main",
                bgcolor:
                  pago.estado_pago === "PAGADO"
                    ? "rgba(46, 125, 50, 0.06)"
                    : "rgba(237, 108, 2, 0.06)",
              }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  fontSize: 11,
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
                  color:
                    pago.estado_pago === "PAGADO"
                      ? "success.dark"
                      : "warning.dark",
                  fontWeight: 800,
                  lineHeight: 1.2,
                  mb: 2,
                }}
              >
                Bs {moneda(pago.monto)}
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr 1fr",
                    sm: "repeat(3, minmax(0, 1fr))",
                  },
                  gap: 1.5,
                }}
              >
                <DatoPago etiqueta="Fecha de pago" valor={pago.fecha} />
                <DatoPago etiqueta="Estado" valor={pago.estado_pago} />
                <DatoPago
                  etiqueta="Comprobante"
                  valor={pago.nro_comprobante || "—"}
                />
                <DatoPago
                  etiqueta="Transacción"
                  valor={pago.nro_transaccion || "—"}
                />
                <DatoPago etiqueta="Registro" valor={pago.estado} />
              </Box>
            </Paper>

            {pago.estado_pago === "PENDIENTE" ? (
              <>
                <Alert severity="info" sx={{ mb: 2 }}>
                  Modo demostración: la confirmación genera referencias
                  ficticias y no acredita un pago real.
                </Alert>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  sx={{ justifyContent: "flex-end", gap: 1 }}
                >
                  <Button
                    variant="contained"
                    onClick={() => void simularConfirmacion()}
                    disabled={simulando}
                    startIcon={
                      simulando ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <ScienceOutlinedIcon />
                      )
                    }
                    sx={{ textTransform: "none", fontWeight: 700 }}
                  >
                    {simulando
                      ? "Confirmando…"
                      : "Simular confirmación de pago"}
                  </Button>
                </Stack>
              </>
            ) : pago.estado_pago === "PAGADO" ? (
              <Button
                component={Link}
                href={`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}/finalizacion${consultaIngreso}`}
                variant="contained"
                endIcon={<ArrowForwardOutlinedIcon />}
                fullWidth
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  py: 1.2,
                  mt: 1,
                }}
              >
                Continuar a finalización
              </Button>
            ) : null}
          </Paper>
        ) : (
          /* ═══════════════ ESTADO: REGISTRAR PAGO ═══════════════ */
          <Stack spacing={2}>
            {/* Resumen liquidación */}
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 1.75, sm: 2.25 },
                borderRadius: 2,
                borderColor: "primary.main",
                bgcolor: "rgba(25, 118, 210, 0.04)",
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
                      fontSize: 11,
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
                    }}
                  >
                    Bs {moneda(liquidacion.monto_total)}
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
                      sx={{ display: "block", fontSize: 11 }}
                    >
                      Estado de la liquidación
                    </Typography>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                      {liquidacion.estado_liquidacion}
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
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "1fr 1fr",
                    md: "1fr 1fr 1fr",
                  },
                  gap: 1.25,
                }}
              >
                {(
                  [
                    {
                      modo: "MANUAL" as const,
                      titulo: "Pago manual",
                      descripcion:
                        "Registre un pago realizado con sus referencias.",
                      icono: <EditNoteOutlinedIcon fontSize="small" />,
                    },
                    {
                      modo: "SIMULACION" as const,
                      titulo: "Simulación de pago",
                      descripcion:
                        "Pruebe el flujo con una confirmación ficticia.",
                      icono: <ScienceOutlinedIcon fontSize="small" />,
                    },
                    {
                      modo: "QR" as const,
                      titulo: "Pago con código QR",
                      descripcion:
                        "Genere un QR y confírmelo desde el celular (demo).",
                      icono: <QrCode2OutlinedIcon fontSize="small" />,
                    },
                  ] as const
                ).map((opcion) => {
                  const activo = modoPago === opcion.modo;
                  return (
                    <Paper
                      key={opcion.modo}
                      variant="outlined"
                      onClick={() => setModoPago(opcion.modo)}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        cursor: "pointer",
                        transition: "all .15s ease",
                        borderColor: activo ? "success.main" : "divider",
                        borderWidth: activo ? 2 : 1,
                        bgcolor: activo
                          ? "rgba(46, 125, 50, 0.08)"
                          : "background.paper",
                        "&:hover": {
                          borderColor: activo ? "success.main" : "primary.main",
                          bgcolor: activo
                            ? "rgba(46, 125, 50, 0.12)"
                            : "action.hover",
                        },
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.25}
                        sx={{ alignItems: "flex-start" }}
                      >
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: 1.5,
                            bgcolor: activo
                              ? "success.main"
                              : "action.selected",
                            color: activo ? "common.white" : "text.secondary",
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                          }}
                        >
                          {activo ? (
                            <CheckCircleOutlineOutlinedIcon fontSize="small" />
                          ) : (
                            opcion.icono
                          )}
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            sx={{
                              fontWeight: 700,
                              fontSize: 14,
                              lineHeight: 1.3,
                            }}
                          >
                            {opcion.titulo}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: "block", mt: 0.25 }}
                          >
                            {opcion.descripcion}
                          </Typography>
                        </Box>
                      </Stack>
                    </Paper>
                  );
                })}
              </Box>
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
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, minmax(0, 1fr))",
                  },
                  gap: 2,
                }}
              >
                <TextField
                  select
                  size="small"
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
                <DateField
                  required
                  label="Fecha de pago"
                  value={fecha}
                  onChange={setFecha}
                />
                {modoPago === "MANUAL" ? (
                  <>
                    <TextField
                      required
                      size="small"
                      type="number"
                      label="Monto pagado (Bs)"
                      value={monto}
                      onChange={(event) => setMonto(event.target.value)}
                      helperText={`Total liquidado: Bs ${moneda(liquidacion.monto_total)}`}
                      slotProps={{ htmlInput: { min: 0.01, step: "0.01" } }}
                    />
                    <TextField
                      size="small"
                      label="N.º de comprobante"
                      value={comprobante}
                      onChange={(event) => setComprobante(event.target.value)}
                    />
                    <TextField
                      size="small"
                      label="N.º de transacción"
                      value={transaccion}
                      onChange={(event) => setTransaccion(event.target.value)}
                    />
                    <TextField
                      size="small"
                      label="Observaciones"
                      value={observacion}
                      onChange={(event) => setObservacion(event.target.value)}
                    />
                  </>
                ) : modoPago === "SIMULACION" ? (
                  <Alert
                    severity="warning"
                    sx={{ gridColumn: { sm: "1 / -1" } }}
                  >
                    Se simulará el total de Bs {moneda(liquidacion.monto_total)}
                    . La demostración genera referencias ficticias y no acredita
                    un pago real.
                  </Alert>
                ) : null}
              </Box>

              {modoPago === "QR" ? (
                <Box sx={{ mt: 2 }}>
                                    <PagoQrBlock
                    tramiteId={atencion.tramite.id}
                    ingresoTramiteId={atencion.ingreso_tramite_id}
                    montoTotal={liquidacion.monto_total}
                    cuentaId={cuenta}
                    fecha={fecha}
                    onPagoConfirmado={(nuevoPago) => setPago(nuevoPago)}
                  />
                </Box>
              ) : null}

              {!cuentas.length ? (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  No hay cuentas bancarias activas para registrar el pago.
                </Alert>
              ) : null}
            </Paper>

            {/* Footer sticky mobile */}
            <Paper
              variant="outlined"
              elevation={0}
              sx={{
                p: 1.25,
                borderRadius: 2,
                position: { xs: "sticky", md: "static" },
                bottom: { xs: 0, md: "auto" },
                bgcolor: "background.paper",
                borderTop: { xs: "1px solid", md: undefined },
                borderColor: "divider",
                zIndex: 2,
                // En modo QR el botón real vive dentro del bloque QR; el
                // footer solo estorba con un botón deshabilitado.
                display: modoPago === "QR" ? "none" : "block",
              }}
            >
              <Stack
                direction={{ xs: "column-reverse", sm: "row" }}
                sx={{
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <Button
                  component={Link}
                  href={`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}/liquidacion${consultaIngreso}`}
                  color="inherit"
                  size="small"
                  startIcon={<ArrowBackOutlinedIcon />}
                  sx={{ textTransform: "none" }}
                >
                  Volver a liquidación
                </Button>
                <Button
                  variant="contained"
                  onClick={() =>
                    void (modoPago === "MANUAL"
                      ? registrar()
                      : solicitarSimulacion())
                  }
                  disabled={guardando || simulando || !cuentas.length}
                  endIcon={
                    guardando || simulando ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : modoPago === "MANUAL" ? (
                      <AccountBalanceWalletOutlinedIcon />
                    ) : (
                      <ScienceOutlinedIcon />
                    )
                  }
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    px: 3,
                    width: { xs: "100%", sm: "auto" },
                  }}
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
          </Stack>
        )}
      </Box>

      {/* Diálogo de confirmación (mismo contenido) */}
      <Dialog
        open={confirmacionAbierta}
        onClose={() => setConfirmacionAbierta(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          Confirmar simulación de pago
          <IconButton
            aria-label="Cerrar confirmación"
            onClick={() => setConfirmacionAbierta(false)}
          >
            <CloseOutlinedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ pt: 0.5 }}>
            <Typography>
              Revise estos datos. Al confirmar, se registrará el pago en modo
              demostración y se simulará la confirmación de Banco Unión.
            </Typography>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                borderColor: "primary.main",
                bgcolor: "action.hover",
                borderRadius: 2,
              }}
            >
              <Typography variant="overline" color="text.secondary">
                Total a simular
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  color: "primary.main",
                  fontWeight: 800,
                  lineHeight: 1.2,
                }}
              >
                Bs {moneda(liquidacion.monto_total)}
              </Typography>
            </Paper>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 1.5,
              }}
            >
              <DatoPago
                etiqueta="Nro. de trámite"
                valor={atencion.tramite.nro_tramite}
              />
              <DatoPago
                etiqueta="Liquidación"
                valor={liquidacion.nro_liquidacion}
              />
              <DatoPago
                etiqueta="Cuenta bancaria"
                valor={
                  cuentas.find((item) => item.id === cuenta)?.nombre_cuenta ??
                  "—"
                }
              />
              <DatoPago etiqueta="Fecha de pago" valor={fecha} />
            </Box>
            <Alert severity="info">
              La simulación genera referencias ficticias, no se conecta con
              Banco Unión y no acredita un pago real. Después de confirmar, el
              pago quedará registrado y pendiente de verificación.
            </Alert>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setConfirmacionAbierta(false)}
            disabled={guardando || simulando}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              setConfirmacionAbierta(false);
              void simularPagoCompleto();
            }}
            disabled={guardando || simulando}
            startIcon={
              guardando || simulando ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <ScienceOutlinedIcon />
              )
            }
          >
            {guardando || simulando ? "Simulando…" : "Confirmar y simular pago"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

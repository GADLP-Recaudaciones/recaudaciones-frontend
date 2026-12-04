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
  TextField,
  Typography,
} from "@mui/material";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { DateField } from "@/common/components/DateField";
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

/** Dato simple etiqueta/valor usado en tarjetas y diálogos. */
function DatoPago({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ display: "block", lineHeight: 1.4 }}
      >
        {etiqueta}
      </Typography>
      <Typography sx={{ fontWeight: 650, overflowWrap: "anywhere" }}>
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
  const [modoPago, setModoPago] = useState<"MANUAL" | "SIMULACION">("MANUAL");
  const [confirmacionAbierta, setConfirmacionAbierta] = useState(false);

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
      toast.error(resultado.mensaje);
      return;
    }
    setPago(resultado.pago);
    toast.success("El pago fue registrado para verificación.");
  }

  async function simularConfirmacion() {
    if (!pago) return;
    setSimulando(true);
    const resultado = await simularConfirmacionPagoVutAction(pago.id);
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
                ? `/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}/finalizacion${consultaIngreso}`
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
                  <Chip
                    size="small"
                    label={numero}
                    variant={activo ? "filled" : "outlined"}
                    color={activo ? "primary" : "default"}
                    sx={{
                      width: 24,
                      height: 24,
                      "& .MuiChip-label": { px: 0 },
                    }}
                  />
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
        <Divider sx={{ my: 1.5 }} />
        <Button
          component={Link}
          href={`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}/liquidacion${consultaIngreso}`}
          size="small"
          startIcon={<ArrowBackOutlinedIcon />}
        >
          Ver liquidación
        </Button>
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
                <Typography variant="h6" sx={{ fontWeight: 750 }}>
                  Seguimiento del pago
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Trámite {atencion.tramite.nro_tramite}
                </Typography>
              </Box>
              <Chip
                color={pago.estado_pago === "PAGADO" ? "success" : "warning"}
                icon={
                  pago.estado_pago === "PAGADO" ? (
                    <CheckCircleOutlineOutlinedIcon />
                  ) : (
                    <ReceiptLongOutlinedIcon />
                  )
                }
                label={
                  pago.estado_pago === "PAGADO"
                    ? "Pagado"
                    : "Pendiente de confirmación"
                }
              />
            </Stack>
            <Alert
              severity={pago.estado_pago === "PAGADO" ? "success" : "warning"}
              sx={{ mb: 2 }}
            >
              {pago.estado_pago === "PAGADO"
                ? "Pago confirmado en modo demostración. Ya puede continuar al paso de finalización."
                : "El pago está registrado. Confirme la recepción para habilitar la finalización."}
            </Alert>

            <Paper
              variant="outlined"
              sx={{
                p: 2,
                mb: 2,
                borderRadius: 2,
                borderColor: "primary.main",
                bgcolor: "action.hover",
              }}
            >
              <Typography variant="overline" color="text.secondary">
                Importe registrado
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  color: "primary.main",
                  fontWeight: 800,
                  lineHeight: 1.2,
                  mb: 1.5,
                }}
              >
                Bs {moneda(pago.monto)}
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, minmax(0, 1fr))",
                  },
                  gap: 1.5,
                }}
              >
                <DatoPago etiqueta="Fecha de pago" valor={pago.fecha} />
                <DatoPago etiqueta="Estado del pago" valor={pago.estado_pago} />
                <DatoPago
                  etiqueta="Comprobante"
                  valor={pago.nro_comprobante || "—"}
                />
                <DatoPago
                  etiqueta="Transacción"
                  valor={pago.nro_transaccion || "—"}
                />
                <DatoPago etiqueta="Estado del registro" valor={pago.estado} />
              </Box>
            </Paper>

            {pago.estado_pago === "PENDIENTE" ? (
              <>
                <Alert severity="info" sx={{ mt: 2 }}>
                  Modo demostración: genera referencias ficticias y no contacta
                  a Banco Unión. No acredita un pago real.
                </Alert>
                <Stack
                  direction="row"
                  sx={{ justifyContent: "flex-end", mt: 2 }}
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
                  >
                    {simulando
                      ? "Confirmando…"
                      : "Simular confirmación de pago"}
                  </Button>
                </Stack>
              </>
            ) : pago.estado_pago === "PAGADO" ? (
              <Stack direction="row" sx={{ justifyContent: "flex-end", mt: 2 }}>
                <Button
                  component={Link}
                  href={`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}/finalizacion${consultaIngreso}`}
                  variant="contained"
                >
                  Continuar a finalización →
                </Button>
              </Stack>
            ) : null}
          </Paper>
        ) : (
          <Paper
            variant="outlined"
            sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}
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
                <Typography variant="h6" sx={{ fontWeight: 750 }}>
                  Registrar el pago
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Liquidación {liquidacion.nro_liquidacion} · Trámite{" "}
                  {atencion.tramite.nro_tramite}
                </Typography>
              </Box>
              <Chip
                size="small"
                color="warning"
                label="Pendiente de registro"
              />
            </Stack>

            <Paper
              variant="outlined"
              sx={{
                p: { xs: 1.75, sm: 2.25 },
                mb: 2.5,
                borderRadius: 2,
                borderColor: "primary.light",
                bgcolor: "action.hover",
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
                  <Typography variant="overline" color="text.secondary">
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
                      sx={{ display: "block" }}
                    >
                      Estado de la liquidación
                    </Typography>
                    <Typography sx={{ fontWeight: 650 }}>
                      {liquidacion.estado_liquidacion}
                    </Typography>
                  </Box>
                </Stack>
              </Stack>
            </Paper>

            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
              1. Elija cómo registrará el pago
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 1.5,
                mb: 2.5,
              }}
            >
              {(
                [
                  {
                    modo: "MANUAL" as const,
                    titulo: "Pago manual",
                    descripcion:
                      "Registre un pago realizado e ingrese el monto y sus referencias.",
                    icono: (
                      <EditNoteOutlinedIcon
                        color={modoPago === "MANUAL" ? "primary" : "action"}
                      />
                    ),
                  },
                  {
                    modo: "SIMULACION" as const,
                    titulo: "Simulación de pago",
                    descripcion:
                      "Pruebe el flujo con una confirmación ficticia de Banco Unión.",
                    icono: (
                      <ScienceOutlinedIcon
                        color={modoPago === "SIMULACION" ? "primary" : "action"}
                      />
                    ),
                  },
                ] as const
              ).map((opcion) => (
                <Card
                  key={opcion.modo}
                  variant="outlined"
                  sx={{
                    borderColor:
                      modoPago === opcion.modo ? "primary.main" : "divider",
                    bgcolor:
                      modoPago === opcion.modo
                        ? "action.selected"
                        : "background.paper",
                    boxShadow: modoPago === opcion.modo ? 1 : 0,
                  }}
                >
                  <CardActionArea
                    onClick={() => setModoPago(opcion.modo)}
                    aria-pressed={modoPago === opcion.modo}
                    sx={{ height: "100%" }}
                  >
                    <CardContent
                      sx={{
                        p: 2,
                        display: "flex",
                        gap: 1.5,
                        alignItems: "flex-start",
                      }}
                    >
                      {opcion.icono}
                      <Box sx={{ flex: 1 }}>
                        <Stack
                          direction="row"
                          sx={{
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 1,
                          }}
                        >
                          <Typography sx={{ fontWeight: 750 }}>
                            {opcion.titulo}
                          </Typography>
                          {modoPago === opcion.modo ? (
                            <Chip
                              size="small"
                              color="primary"
                              label="Seleccionado"
                            />
                          ) : null}
                        </Stack>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mt: 0.5 }}
                        >
                          {opcion.descripcion}
                        </Typography>
                      </Box>
                    </CardContent>
                  </CardActionArea>
                </Card>
              ))}
            </Box>

            <Paper
              variant="outlined"
              sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2 }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
                2. Datos del pago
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
                      type="number"
                      label="Monto pagado (Bs)"
                      value={monto}
                      onChange={(event) => setMonto(event.target.value)}
                      helperText={`Total liquidado: Bs ${moneda(liquidacion.monto_total)}`}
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
                  <Alert
                    severity="warning"
                    sx={{ gridColumn: { sm: "1 / -1" } }}
                  >
                    Se simulará el total de Bs {moneda(liquidacion.monto_total)}
                    . La demostración genera referencias ficticias, no se
                    conecta con Banco Unión y no acredita un pago real.
                  </Alert>
                )}
              </Box>
            </Paper>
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
                href={`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}/liquidacion${consultaIngreso}`}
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
                    : solicitarSimulacion())
                }
                disabled={guardando || simulando || !cuentas.length}
                startIcon={
                  guardando || simulando ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : modoPago === "MANUAL" ? (
                    <AccountBalanceWalletOutlinedIcon />
                  ) : (
                    <ScienceOutlinedIcon />
                  )
                }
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
    </Box>
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import { PagoQrBlock } from "@/features/tramite-vut/components/pago-qr/PagoQrBlock";
import { useToast } from "@/common/components/ToastProvider";
import { DateField } from "@/common/components/DateField";
import { useToastError } from "../../hooks/useToastError";
import {
  listarCuentasBancariasActionTR,
  obtenerCalculoVigenteTributarioActionTR,
  obtenerPagoTributarioActionTR,
  registrarPagoTributarioActionTR,
  simularConfirmacionPagoTributarioActionTR,
  obtenerTransmisionActionTR,
} from "../../acciones-tributaria";
import type { CuentaBancaria } from "@/features/catalogos/cuentas-bancarias/tipos";
import type { Transmision } from "@/features/tributaria/transmision/tipos";
import type { CalculoPagoTributario, PagoTributario } from "../../tipos-wizard";

const VERDE_BG = "rgba(46, 125, 50, 0.08)";
const VERDE_BORDE = "success.main";
const NARANJA_BG = "rgba(237, 108, 2, 0.06)";

function hoyLocal(): string {
  const ahora = new Date();
  const desfase = ahora.getTimezoneOffset() * 60_000;
  return new Date(ahora.getTime() - desfase).toISOString().slice(0, 10);
}

function moneda(valor: number | string): string {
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

export function PagoStep({
  transmisionId,
  onPagoConfirmado,
  onVolver,
}: {
  transmisionId: string;
  onPagoConfirmado: (confirmado: boolean) => void;
  onVolver: () => void;
}) {
  const toast = useToast();
  const [transmision, setTransmision] = useState<Transmision | null>(null);
  const [calculo, setCalculo] = useState<CalculoPagoTributario | null>(null);
  const [pago, setPago] = useState<PagoTributario | null>(null);
  const [cuentas, setCuentas] = useState<CuentaBancaria[]>([]);
  const [cuenta, setCuenta] = useState("");
  const [fecha, setFecha] = useState(hoyLocal);
  const [monto, setMonto] = useState("");
  const [comprobante, setComprobante] = useState("");
  const [transaccion, setTransaccion] = useState("");
  const [observacion, setObservacion] = useState("");
  const [modoPago, setModoPago] = useState<"MANUAL" | "SIMULACION" | "QR">("MANUAL");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [simulando, setSimulando] = useState(false);
  const [error, setError] = useState("");
  useToastError(error);

  /* ─────────── useEffect (intacto) ─────────── */
  useEffect(() => {
    let vigente = true;
    setCargando(true);
    void (async () => {
      const resultadoTransmision =
        await obtenerTransmisionActionTR(transmisionId);
      if (!vigente) return;
      if (!resultadoTransmision.ok) {
        setError(resultadoTransmision.mensaje);
        setCargando(false);
        onPagoConfirmado(false);
        return;
      }

      const actual = resultadoTransmision.transmision;
      setTransmision(actual);
      const [resultadoCalculo, resultadoPago, resultadoCuentas] =
        await Promise.all([
          obtenerCalculoVigenteTributarioActionTR(transmisionId),
          obtenerPagoTributarioActionTR(actual.tramite_id),
          listarCuentasBancariasActionTR({
            page: 1,
            limit: 100,
            status: "ACTIVO",
            // Pasamos el tramite_id para que el backend busque la unidad del trámite
            // y solo devuelva las cuentas de esa unidad (ej. Dirección Especial de Finanzas)
            tramite_id: actual.tramite_id, 
          }),
        ]);
      if (!vigente) return;

      if (!resultadoCalculo.ok) setError(resultadoCalculo.mensaje);
      else {
        setCalculo(resultadoCalculo.calculo);
        if (resultadoCalculo.calculo?.puede_pagar !== false) {
          if (resultadoCalculo.calculo)
            setMonto(resultadoCalculo.calculo.total_pagar);
        } else {
          setError(
            "El plazo de pago venció y los recargos están pendientes. Complete la liquidación antes de registrar el pago.",
          );
        }
      }
      if (!resultadoPago.ok)
        setError((actualError) => actualError || resultadoPago.mensaje);
      else {
        setPago(resultadoPago.pago);
        onPagoConfirmado(resultadoPago.pago?.estado_pago === "PAGADO");
      }
      if (!resultadoCuentas.ok)
        setError((actualError) => actualError || resultadoCuentas.mensaje);
      else
        setCuentas(
          resultadoCuentas.pagina.items.filter(
            (item) => item.estado === "ACTIVO",
          ),
        );
      setCargando(false);
    })().catch(() => {
      if (!vigente) return;
      setError("No se pudo recuperar la información del pago tributario.");
      setCargando(false);
      onPagoConfirmado(false);
    });
    return () => {
      vigente = false;
    };
  }, [onPagoConfirmado, transmisionId]);

  /* ─────────── Handlers (intactos) ─────────── */
  async function registrar(): Promise<PagoTributario | null> {
    if (!transmision || !calculo) return null;
    const montoARegistrar =
      modoPago === "SIMULACION" ? calculo.total_pagar : monto;
    if (
      !cuenta ||
      !fecha ||
      !Number.isFinite(Number(montoARegistrar)) ||
      Number(montoARegistrar) <= 0
    ) {
      setError(
        "Seleccione la cuenta bancaria e ingrese una fecha y un importe válidos.",
      );
      return null;
    }
    const resultado = await registrarPagoTributarioActionTR({
      tramite_id: transmision.tramite_id,
      cuenta_bancaria_id: cuenta,
      tipo_pago: "TRANSFERENCIA",
      monto: Number(montoARegistrar).toFixed(2),
      fecha,
      nro_comprobante: comprobante.trim() || undefined,
      nro_transaccion: transaccion.trim() || undefined,
      observacion: observacion.trim() || undefined,
    });
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return null;
    }
    setPago(resultado.pago);
    onPagoConfirmado(resultado.pago.estado_pago === "PAGADO");
    toast.success("El pago fue registrado para verificación.");
    return resultado.pago;
  }

  async function registrarManual(): Promise<void> {
    setGuardando(true);
    setError("");
    try {
      await registrar();
    } catch {
      const mensaje = "No se pudo registrar el pago. Intente nuevamente.";
      setError(mensaje);
    } finally {
      setGuardando(false);
    }
  }

  async function simularConfirmacion(
    pagoId: string,
  ): Promise<PagoTributario | null> {
    setSimulando(true);
    setError("");
    try {
      const resultado = await simularConfirmacionPagoTributarioActionTR(pagoId);
      if (!resultado.ok) {
        setError(resultado.mensaje);
        return null;
      }
      setPago(resultado.pago);
      onPagoConfirmado(resultado.pago.estado_pago === "PAGADO");
      toast.success(resultado.mensaje);
      return resultado.pago;
    } catch {
      const mensaje = "No se pudo simular la confirmación del pago.";
      setError(mensaje);
      return null;
    } finally {
      setSimulando(false);
    }
  }

  async function simularPagoCompleto(): Promise<void> {
    if (!cuenta || !fecha) {
      const mensaje = "Seleccione la cuenta bancaria para simular el pago.";
      setError(mensaje);
      return;
    }
    setGuardando(true);
    setError("");
    try {
      const registro = await registrar();
      if (!registro) return;
      await simularConfirmacion(registro.id);
    } catch {
      const mensaje = "No se pudo completar la simulación del pago.";
      setError(mensaje);
    } finally {
      setGuardando(false);
    }
  }

  /* ─────────── Loading ─────────── */
  if (cargando) {
    return (
      <Box sx={{ maxWidth: 1100, mx: "auto" }}>
        <Paper
          variant="outlined"
          sx={{
            p: 5,
            borderRadius: 2,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <CircularProgress size={28} />
        </Paper>
      </Box>
    );
  }

  /* ─────────── Render ─────────── */
  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        mx: "auto",
      }}
    >
      <Stack spacing={2}>
        {/* Sin cálculo */}
        {!calculo ? (
          <Paper
            variant="outlined"
            sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2 }}
          >
            <Alert severity="warning" sx={{ mb: 2 }}>
              Primero debe existir un cálculo tributario vigente para habilitar
              el registro o la simulación del pago.
            </Alert>
            <Button
              variant="outlined"
              onClick={onVolver}
              startIcon={<ArrowBackOutlinedIcon />}
              sx={{ textTransform: "none" }}
            >
              Volver a liquidación
            </Button>
          </Paper>
        ) : calculo.puede_pagar === false && pago?.estado_pago !== "PAGADO" ? (
          /* Plazo vencido */
          <Paper
            variant="outlined"
            sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2 }}
          >
            <Alert severity="warning" sx={{ mb: 2 }}>
              El plazo venció. El cálculo guardado es provisional y no incluye
              intereses ni multa, por lo que no se puede registrar ni simular el
              pago todavía.
            </Alert>
            <Button
              variant="outlined"
              onClick={onVolver}
              startIcon={<ArrowBackOutlinedIcon />}
              sx={{ textTransform: "none" }}
            >
              Volver a liquidación
            </Button>
          </Paper>
        ) : pago ? (
          /* ═══════════ Pago ya registrado ═══════════ */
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
                <Typography variant="h6" sx={{ fontWeight: 750, fontSize: 16 }}>
                  Seguimiento del pago
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {pago.estado_pago === "PAGADO"
                    ? "El pago está confirmado."
                    : "El pago está registrado y pendiente de confirmación."}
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
                label={pago.estado_pago === "PAGADO" ? "Pagado" : "Pendiente"}
                sx={{ fontWeight: 700 }}
              />
            </Stack>

            {/* Card monto + datos */}
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                mb: 2,
                borderRadius: 2,
                borderColor:
                  pago.estado_pago === "PAGADO" ? VERDE_BORDE : "warning.main",
                bgcolor: pago.estado_pago === "PAGADO" ? VERDE_BG : NARANJA_BG,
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
                    sm: "repeat(2, minmax(0, 1fr))",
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
              </Box>
            </Paper>

            {pago.estado_pago === "PENDIENTE" ? (
              <>
                <Alert severity="info" sx={{ mb: 2 }}>
                  La confirmación demo genera referencias ficticias. No se
                  conecta con Banco Unión ni representa una transacción real.
                </Alert>
                <Button
                  variant="contained"
                  onClick={() => void simularConfirmacion(pago.id)}
                  disabled={simulando}
                  startIcon={
                    simulando ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <ScienceOutlinedIcon />
                    )
                  }
                  fullWidth
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    py: 1.2,
                  }}
                >
                  {simulando ? "Confirmando…" : "Simular confirmación de pago"}
                </Button>
              </>
            ) : null}
          </Paper>
        ) : (
          /* ═══════════ Registrar pago ═══════════ */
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
                    Bs {moneda(calculo.total_pagar)}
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
                      Fecha límite de pago
                    </Typography>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                      {calculo.fecha_limite_pago || "No definida"}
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
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" },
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
                        borderColor: activo ? VERDE_BORDE : "divider",
                        borderWidth: activo ? 2 : 1,
                        bgcolor: activo ? VERDE_BG : "background.paper",
                        "&:hover": {
                          borderColor: activo ? VERDE_BORDE : "primary.main",
                          bgcolor: activo ? VERDE_BG : "action.hover",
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
                      helperText={`Total liquidado: Bs ${moneda(calculo.total_pagar)}`}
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
                    Se simulará el total de Bs {moneda(calculo.total_pagar)}. La
                    demostración genera referencias ficticias, no se conecta con
                    Banco Unión y no acredita un pago real.
                  </Alert>
                ) : null}
              </Box>

              {modoPago === "QR" && transmision ? (
                <Box sx={{ mt: 2 }}>
                  <PagoQrBlock
                    tramiteId={transmision.tramite_id}
                    montoTotal={calculo.total_pagar}
                    cuentaId={cuenta}
                    fecha={fecha}
                    onPagoConfirmado={(nuevoPago) => {
                      setPago(nuevoPago as any);
                      onPagoConfirmado(nuevoPago.estado_pago === "PAGADO");
                    }}
                  />
                </Box>
              ) : null}

              {!cuentas.length ? (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  No hay cuentas bancarias activas para registrar el pago.
                </Alert>
              ) : null}
            </Paper>

            {modoPago === "QR" ? null : (
              <Button
                variant="contained"
                onClick={() =>
                  void (modoPago === "MANUAL"
                    ? registrarManual()
                    : simularPagoCompleto())
                }
                disabled={guardando || simulando || !cuentas.length}
              fullWidth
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
                py: 1.3,
                borderRadius: 2,
              }}
            >
              {guardando || simulando
                ? modoPago === "MANUAL"
                  ? "Registrando…"
                  : "Simulando pago…"
                : modoPago === "MANUAL"
                  ? "Registrar pago"
                  : "Simular y confirmar pago"}
              </Button>
            )}
          </Stack>
        )}
      </Stack>
    </Box>
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Chip,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { DateField } from "@/common/components/DateField";
import { useToastError } from "../../hooks/useToastError";
import { listarCuentasBancariasAction } from "@/features/catalogos/cuentas-bancarias/acciones";
import type { CuentaBancaria } from "@/features/catalogos/cuentas-bancarias/tipos";
import { obtenerTransmisionAction } from "@/features/tributaria/transmision/acciones";
import type { Transmision } from "@/features/tributaria/transmision/tipos";
import {
  obtenerCalculoVigenteTributarioAction,
  obtenerPagoTributarioAction,
  registrarPagoTributarioAction,
  simularConfirmacionPagoTributarioAction,
} from "../../acciones-wizard";
import type { CalculoPagoTributario, PagoTributario } from "../../tipos-wizard";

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
      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>{etiqueta}</Typography>
      <Typography sx={{ fontWeight: 650, overflowWrap: "anywhere" }}>{valor || "—"}</Typography>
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
  const [modoPago, setModoPago] = useState<"MANUAL" | "SIMULACION">("MANUAL");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [simulando, setSimulando] = useState(false);
  const [error, setError] = useState("");
  useToastError(error);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    void (async () => {
      const resultadoTransmision = await obtenerTransmisionAction(transmisionId);
      if (!vigente) return;
      if (!resultadoTransmision.ok) {
        setError(resultadoTransmision.mensaje);
        setCargando(false);
        onPagoConfirmado(false);
        return;
      }

      const actual = resultadoTransmision.transmision;
      setTransmision(actual);
      const [resultadoCalculo, resultadoPago, resultadoCuentas] = await Promise.all([
        obtenerCalculoVigenteTributarioAction(transmisionId),
        obtenerPagoTributarioAction(actual.tramite_id),
        listarCuentasBancariasAction({ page: 1, limit: 100, status: "ACTIVO" }),
      ]);
      if (!vigente) return;

      if (!resultadoCalculo.ok) setError(resultadoCalculo.mensaje);
      else {
        setCalculo(resultadoCalculo.calculo);
        if (resultadoCalculo.calculo?.puede_pagar !== false) {
          if (resultadoCalculo.calculo) setMonto(resultadoCalculo.calculo.total_pagar);
        } else {
          setError("El plazo de pago venció y los recargos están pendientes. Complete la liquidación antes de registrar el pago.");
        }
      }
      if (!resultadoPago.ok) setError((actualError) => actualError || resultadoPago.mensaje);
      else {
        setPago(resultadoPago.pago);
      onPagoConfirmado(resultadoPago.pago?.estado_pago === "PAGADO");
      }
      if (!resultadoCuentas.ok) setError((actualError) => actualError || resultadoCuentas.mensaje);
      else setCuentas(resultadoCuentas.pagina.items.filter((item) => item.estado === "ACTIVO"));
      setCargando(false);
    })().catch(() => {
      if (!vigente) return;
      setError("No se pudo recuperar la información del pago tributario.");
      setCargando(false);
      onPagoConfirmado(false);
    });
    return () => { vigente = false; };
  }, [onPagoConfirmado, transmisionId]);

  async function registrar(): Promise<PagoTributario | null> {
    if (!transmision || !calculo) return null;
    const montoARegistrar = modoPago === "SIMULACION" ? calculo.total_pagar : monto;
    if (!cuenta || !fecha || !Number.isFinite(Number(montoARegistrar)) || Number(montoARegistrar) <= 0) {
      setError("Seleccione la cuenta bancaria e ingrese una fecha y un importe válidos.");
      return null;
    }
    const resultado = await registrarPagoTributarioAction({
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

  async function simularConfirmacion(pagoId: string): Promise<PagoTributario | null> {
    setSimulando(true);
    setError("");
    try {
      const resultado = await simularConfirmacionPagoTributarioAction(pagoId);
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

  if (cargando) {
    return (
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          <CircularProgress size={20} />
          <Typography>Consultando liquidación y pagos…</Typography>
        </Stack>
      </Paper>
    );
  }

  return (
    <Stack spacing={2}>
      {!calculo ? (
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 700 }}>Pago de la liquidación</Typography>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Primero debe existir un cálculo tributario vigente para habilitar el registro o la simulación del pago.
          </Alert>
          <Button variant="outlined" onClick={onVolver}>← Volver a liquidación</Button>
        </Paper>
      ) : calculo.puede_pagar === false && pago?.estado_pago !== "PAGADO" ? (
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 700 }}>Pago de la liquidación</Typography>
          <Alert severity="warning" sx={{ mb: 2 }}>
          El plazo venció. El cálculo guardado es provisional y no incluye intereses ni multa, por lo que no se puede registrar ni simular el pago todavía.
          </Alert>
          <Button variant="outlined" onClick={onVolver}>← Volver a liquidación</Button>
        </Paper>
      ) : pago ? (
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
          <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1, mb: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 750 }}>Seguimiento del pago</Typography>
              <Typography variant="body2" color="text.secondary">Trámite {transmision?.nro_tramite ?? "—"}</Typography>
            </Box>
            <Chip
              color={pago.estado_pago === "PAGADO" ? "success" : "warning"}
              icon={pago.estado_pago === "PAGADO" ? <CheckCircleOutlineOutlinedIcon /> : <ReceiptLongOutlinedIcon />}
              label={pago.estado_pago === "PAGADO" ? "Pagado" : "Pendiente de confirmación"}
            />
          </Stack>
          <Alert severity={pago.estado_pago === "PAGADO" ? "success" : "warning"} sx={{ mb: 2 }}>
            {pago.estado_pago === "PAGADO"
              ? "Pago confirmado. Ya puede continuar al paso de finalización."
              : "El pago está registrado. Confirme la recepción para habilitar la finalización."}
          </Alert>
          <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2, bgcolor: "action.hover" }}>
            <Typography variant="overline" color="text.secondary">Importe registrado</Typography>
            <Typography variant="h4" sx={{ color: "primary.main", fontWeight: 800, lineHeight: 1.15, mb: 1.5 }}>
              Bs {moneda(pago.monto)}
            </Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 1.5 }}>
              <DatoPago etiqueta="Fecha de pago" valor={pago.fecha} />
              <DatoPago etiqueta="Estado" valor={pago.estado_pago} />
              <DatoPago etiqueta="Comprobante" valor={pago.nro_comprobante || "—"} />
              <DatoPago etiqueta="Transacción" valor={pago.nro_transaccion || "—"} />
            </Box>
          </Paper>
          {pago.estado_pago === "PENDIENTE" ? (
            <>
              <Alert severity="info" sx={{ mt: 2 }}>
                La confirmación demo genera referencias ficticias. No se conecta con Banco Unión ni representa una transacción real.
              </Alert>
              <Stack direction="row" sx={{ justifyContent: "flex-end", mt: 2 }}>
                <Button variant="contained" onClick={() => void simularConfirmacion(pago.id)} disabled={simulando} startIcon={simulando ? <CircularProgress size={16} color="inherit" /> : <ScienceOutlinedIcon />}>
                  {simulando ? "Confirmando…" : "Simular confirmación de pago"}
                </Button>
              </Stack>
            </>
          ) : null}
        </Paper>
      ) : (
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
          <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1, mb: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 750 }}>Registrar el pago</Typography>
              <Typography variant="body2" color="text.secondary">Trámite {transmision?.nro_tramite ?? "—"} · Complete los datos para continuar.</Typography>
            </Box>
            <Chip size="small" color="warning" label="Pendiente de registro" />
          </Stack>

          <Paper variant="outlined" sx={{ p: { xs: 1.75, sm: 2.25 }, mb: 2.5, borderRadius: 2, borderColor: "primary.light", bgcolor: "action.hover" }}>
            <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1.5 }}>
              <Box>
                <Typography variant="overline" color="text.secondary">Total liquidado</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: "primary.main", lineHeight: 1.15 }}>
                  Bs {moneda(calculo.total_pagar)}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <ReceiptLongOutlinedIcon color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Fecha límite de pago</Typography>
                  <Typography sx={{ fontWeight: 650 }}>{calculo.fecha_limite_pago || "No definida"}</Typography>
                </Box>
              </Stack>
            </Stack>
          </Paper>

          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>1. Elija cómo registrará el pago</Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5, mb: 2.5 }}>
            {([
              { modo: "MANUAL" as const, titulo: "Pago manual", descripcion: "Registre un pago realizado e ingrese el monto y sus referencias.", icono: <EditNoteOutlinedIcon color={modoPago === "MANUAL" ? "primary" : "action"} /> },
              { modo: "SIMULACION" as const, titulo: "Simulación de pago", descripcion: "Pruebe el flujo con una confirmación ficticia de Banco Unión.", icono: <ScienceOutlinedIcon color={modoPago === "SIMULACION" ? "primary" : "action"} /> },
            ]).map((opcion) => (
              <Card key={opcion.modo} variant="outlined" sx={{ borderColor: modoPago === opcion.modo ? "primary.main" : "divider", bgcolor: modoPago === opcion.modo ? "action.selected" : "background.paper", boxShadow: modoPago === opcion.modo ? 1 : 0 }}>
                <CardActionArea onClick={() => setModoPago(opcion.modo)} aria-pressed={modoPago === opcion.modo} sx={{ height: "100%" }}>
                  <CardContent sx={{ p: 2, display: "flex", gap: 1.5, alignItems: "flex-start" }}>
                    {opcion.icono}
                    <Box sx={{ flex: 1 }}>
                      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 1 }}>
                        <Typography sx={{ fontWeight: 750 }}>{opcion.titulo}</Typography>
                        {modoPago === opcion.modo ? <Chip size="small" color="primary" label="Seleccionado" /> : null}
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{opcion.descripcion}</Typography>
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
          </Box>

          <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>2. Datos del pago</Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
              <TextField select required label="Cuenta bancaria destino" value={cuenta} onChange={(event) => setCuenta(event.target.value)}>
                {cuentas.map((item) => <MenuItem key={item.id} value={item.id}>{item.nro_cuenta} · {item.nombre_cuenta}</MenuItem>)}
              </TextField>
              <DateField required label="Fecha de pago" value={fecha} onChange={setFecha} />
              {modoPago === "MANUAL" ? <>
                <TextField required type="number" label="Monto pagado (Bs)" value={monto} onChange={(event) => setMonto(event.target.value)} helperText={`Total liquidado: Bs ${moneda(calculo.total_pagar)}`} slotProps={{ htmlInput: { min: 0.01, step: "0.01" } }} />
                <TextField label="N.º de comprobante" value={comprobante} onChange={(event) => setComprobante(event.target.value)} />
                <TextField label="N.º de transacción" value={transaccion} onChange={(event) => setTransaccion(event.target.value)} />
                <TextField label="Observaciones" value={observacion} onChange={(event) => setObservacion(event.target.value)} />
              </> : (
                <Alert severity="warning" sx={{ gridColumn: { sm: "1 / -1" } }}>
                  Se simulará el total de Bs {moneda(calculo.total_pagar)}. La demostración genera referencias ficticias, no se conecta con Banco Unión y no acredita un pago real.
                </Alert>
              )}
            </Box>
          </Paper>
          {!cuentas.length ? <Alert severity="warning" sx={{ mt: 2 }}>No hay cuentas bancarias activas para registrar el pago.</Alert> : null}
          <Stack direction={{ xs: "column-reverse", sm: "row" }} sx={{ justifyContent: "space-between", mt: 3, gap: 1 }}>
            <Button variant="outlined" onClick={onVolver}>← Volver a liquidación</Button>
            <Button
              variant="contained"
              onClick={() => void (modoPago === "MANUAL" ? registrarManual() : simularPagoCompleto())}
              disabled={guardando || simulando || !cuentas.length}
              startIcon={guardando || simulando ? <CircularProgress size={16} color="inherit" /> : modoPago === "MANUAL" ? <AccountBalanceWalletOutlinedIcon /> : <ScienceOutlinedIcon />}
            >
              {guardando || simulando
                ? modoPago === "MANUAL" ? "Registrando…" : "Simulando pago…"
                : modoPago === "MANUAL" ? "Registrar pago" : "Simular y confirmar pago"}
            </Button>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}

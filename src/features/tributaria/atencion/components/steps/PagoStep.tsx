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
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useToast } from "@/common/components/ToastProvider";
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
          <Alert severity={pago.estado_pago === "PAGADO" ? "success" : "warning"} sx={{ mb: 2 }}>
            {pago.estado_pago === "PAGADO"
              ? "Pago confirmado. Puede continuar a la finalización."
              : "El pago se registró y está pendiente de confirmación."}
          </Alert>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Pago registrado</Typography>
          <Stack spacing={0.5} sx={{ mt: 1 }}>
            <Typography>Monto: Bs {moneda(pago.monto)}</Typography>
            <Typography>Fecha: {pago.fecha}</Typography>
            <Typography>Comprobante: {pago.nro_comprobante || "—"}</Typography>
            <Typography>Transacción: {pago.nro_transaccion || "—"}</Typography>
            <Typography>Estado del pago: {pago.estado_pago}</Typography>
          </Stack>
          {pago.estado_pago === "PENDIENTE" ? (
            <>
              <Alert severity="info" sx={{ mt: 2 }}>
                Modo demostración: genera referencias ficticias y no contacta a Banco Unión.
              </Alert>
              <Stack direction="row" sx={{ justifyContent: "flex-end", mt: 2 }}>
                <Button variant="outlined" onClick={() => void simularConfirmacion(pago.id)} disabled={simulando}>
                  {simulando ? "Simulando confirmación…" : "Simular confirmación Banco Unión (demo)"}
                </Button>
              </Stack>
            </>
          ) : null}
        </Paper>
      ) : (
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
          <Typography variant="h6" sx={{ mb: 0.5, fontWeight: 700 }}>Pago de la liquidación</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Trámite {transmision?.nro_tramite ?? "—"} · Cálculo {calculo.id}
          </Typography>
          <Alert severity="info" sx={{ mb: 2 }}>
            Total liquidado: Bs {moneda(calculo.total_pagar)}. El registro manual queda pendiente de confirmación.
          </Alert>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5, mb: 2 }}>
            <Card variant="outlined" sx={{ borderColor: modoPago === "MANUAL" ? "primary.main" : "divider", bgcolor: modoPago === "MANUAL" ? "action.selected" : "background.paper" }}>
              <CardActionArea onClick={() => setModoPago("MANUAL")}>
                <CardContent sx={{ p: 1.5 }}>
                  <Typography sx={{ fontWeight: 700 }}>Registrar pago manual</Typography>
                  <Typography variant="body2" color="text.secondary">Ingrese la cuenta, fecha, importe y datos del comprobante.</Typography>
                </CardContent>
              </CardActionArea>
            </Card>
            <Card variant="outlined" sx={{ borderColor: modoPago === "SIMULACION" ? "primary.main" : "divider", bgcolor: modoPago === "SIMULACION" ? "action.selected" : "background.paper" }}>
              <CardActionArea onClick={() => setModoPago("SIMULACION")}>
                <CardContent sx={{ p: 1.5 }}>
                  <Typography sx={{ fontWeight: 700 }}>Simular pago</Typography>
                  <Typography variant="body2" color="text.secondary">Genera una confirmación demo de Banco Unión para probar el flujo.</Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Box>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
            <TextField select required label="Cuenta bancaria destino" value={cuenta} onChange={(event) => setCuenta(event.target.value)}>
              {cuentas.map((item) => <MenuItem key={item.id} value={item.id}>{item.nro_cuenta} · {item.nombre_cuenta}</MenuItem>)}
            </TextField>
            <TextField required type="date" label="Fecha de pago" value={fecha} onChange={(event) => setFecha(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
            {modoPago === "MANUAL" ? <>
              <TextField required type="number" label="Monto pagado (Bs)" value={monto} onChange={(event) => setMonto(event.target.value)} slotProps={{ htmlInput: { min: 0.01, step: "0.01" } }} />
              <TextField label="N.º de comprobante" value={comprobante} onChange={(event) => setComprobante(event.target.value)} />
              <TextField label="N.º de transacción" value={transaccion} onChange={(event) => setTransaccion(event.target.value)} />
              <TextField label="Observaciones" value={observacion} onChange={(event) => setObservacion(event.target.value)} />
            </> : (
              <Alert severity="warning" sx={{ gridColumn: { sm: "1 / -1" } }}>
                La simulación usa el total liquidado y crea referencias ficticias. No se conecta con Banco Unión ni acredita un pago real.
              </Alert>
            )}
          </Box>
          {!cuentas.length ? <Alert severity="warning" sx={{ mt: 2 }}>No hay cuentas bancarias activas para registrar el pago.</Alert> : null}
          <Stack direction={{ xs: "column-reverse", sm: "row" }} sx={{ justifyContent: "space-between", mt: 3, gap: 1 }}>
            <Button variant="outlined" onClick={onVolver}>← Volver a liquidación</Button>
            <Button
              variant="contained"
              onClick={() => void (modoPago === "MANUAL" ? registrarManual() : simularPagoCompleto())}
              disabled={guardando || simulando || !cuentas.length}
            >
              {guardando || simulando
                ? modoPago === "MANUAL" ? "Registrando…" : "Simulando pago…"
                : modoPago === "MANUAL" ? "Registrar pago manual" : "Simular pago Banco Unión"}
            </Button>
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}

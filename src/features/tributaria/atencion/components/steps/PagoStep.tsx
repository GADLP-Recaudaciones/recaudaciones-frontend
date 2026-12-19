"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
} from "@mui/material";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import { PagoQrBlockTR } from "../pago-qr/PagoQrBlockTR";
import { useToast } from "@/common/components/ToastProvider";
import { ConfirmDialog } from "@/common/components/ConfirmDialog";
import type { MetodoPago } from "@/common/components/MetodoPagoSelector";
import { PagoConfirmacionResumen } from "@/common/components/pago/PagoConfirmacionResumen";
import { PagoRegistroForm } from "@/common/components/pago/PagoRegistroForm";
import { PagoRegistradoPanel } from "@/common/components/pago/PagoRegistradoPanel";
import { estadoEstilo } from "@/theme/tokens";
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

type ErroresPago = { cuenta?: string; fecha?: string; monto?: string };
type ConfirmacionPago = "MANUAL" | "SIMULACION" | null;

function hoyLocal(): string {
  const ahora = new Date();
  const desfase = ahora.getTimezoneOffset() * 60_000;
  return new Date(ahora.getTime() - desfase).toISOString().slice(0, 10);
}

export function PagoStep({
  transmisionId,
  onPagoConfirmado,
  onPagoRegistradoChange,
  onVolver,
}: {
  transmisionId: string;
  onPagoConfirmado: (confirmado: boolean) => void;
  onPagoRegistradoChange: (registrado: boolean) => void;
  onVolver: () => void;
}) {
  const toast = useToast();
  const [transmision, setTransmision] = useState<Transmision | null>(null);
  const [calculo, setCalculo] = useState<CalculoPagoTributario | null>(null);
  const [pago, setPago] = useState<PagoTributario | null>(null);
  const [cuentas, setCuentas] = useState<CuentaBancaria[]>([]);
  const [cuenta, setCuenta] = useState("");
  const [fecha, setFecha] = useState(hoyLocal);
  const [monto, setMonto] = useState<number | null>(null);
  const [montoValido, setMontoValido] = useState(true);
  const [comprobante, setComprobante] = useState("");
  const [transaccion, setTransaccion] = useState("");
  const [observacion, setObservacion] = useState("");
  const [modoPago, setModoPago] = useState<MetodoPago>("MANUAL");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [simulando, setSimulando] = useState(false);
  const [error, setError] = useState("");
  const [erroresPago, setErroresPago] = useState<ErroresPago>({});
  const [confirmacion, setConfirmacion] = useState<ConfirmacionPago>(null);
  useToastError(error);

  function limpiarError(campo: keyof ErroresPago) {
    setErroresPago((actuales) =>
      actuales[campo] ? { ...actuales, [campo]: undefined } : actuales,
    );
  }

  function validarDatosPago(requiereMonto: boolean) {
    const nuevos: ErroresPago = {};
    if (!cuenta) nuevos.cuenta = "Seleccione la cuenta bancaria destino.";
    if (!fecha) nuevos.fecha = "Seleccione la fecha de pago.";
    if (
      requiereMonto &&
      (!montoValido || monto === null || !Number.isFinite(monto) || monto <= 0)
    ) {
      nuevos.monto = "Ingrese un importe mayor a 0.";
    }
    setErroresPago(nuevos);
    return Object.keys(nuevos).length === 0;
  }

  /* ─────────── Carga inicial ─────────── */
  useEffect(() => {
    let vigente = true;
    setError("");
    setCargando(true);
    void (async () => {
      const resultadoTransmision =
        await obtenerTransmisionActionTR(transmisionId);
      if (!vigente) return;
      if (!resultadoTransmision.ok) {
        setError(resultadoTransmision.mensaje);
        setCargando(false);
        onPagoConfirmado(false);
        onPagoRegistradoChange(false);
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
          if (resultadoCalculo.calculo) {
            const total = Number(resultadoCalculo.calculo.total_pagar);
            setMonto(Number.isFinite(total) ? total : null);
          }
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
        onPagoRegistradoChange(
          resultadoPago.pago != null &&
            resultadoPago.pago.estado_pago !== "RECHAZADO",
        );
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
      onPagoRegistradoChange(false);
    });
    return () => {
      vigente = false;
    };
  }, [onPagoConfirmado, onPagoRegistradoChange, transmisionId]);

  /* ─────────── Handlers ─────────── */
  async function registrar(): Promise<PagoTributario | null> {
    if (!transmision || !calculo) return null;
    if (!validarDatosPago(modoPago === "MANUAL")) return null;
    const montoARegistrar =
      modoPago === "SIMULACION" ? calculo.total_pagar : monto;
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
    onPagoRegistradoChange(resultado.pago.estado_pago !== "RECHAZADO");
    toast.success("El pago fue registrado para verificación.");
    return resultado.pago;
  }

  async function registrarManual(): Promise<boolean> {
    setGuardando(true);
    setError("");
    try {
      const registrado = await registrar();
      return registrado !== null;
    } catch {
      const mensaje = "No se pudo registrar el pago. Intente nuevamente.";
      setError(mensaje);
      return false;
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
      onPagoRegistradoChange(resultado.pago.estado_pago !== "RECHAZADO");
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

  async function simularPagoCompleto(): Promise<boolean> {
    if (!validarDatosPago(false)) return false;
    setGuardando(true);
    setError("");
    try {
      const registro = await registrar();
      if (!registro) return false;
      // Si el pago ya quedó registrado, el diálogo se cierra aunque la
      // confirmación simulada falle; así se evita reintentar y duplicarlo.
      await simularConfirmacion(registro.id);
      return true;
    } catch {
      const mensaje = "No se pudo completar la simulación del pago.";
      setError(mensaje);
      return false;
    } finally {
      setGuardando(false);
    }
  }

  function solicitarConfirmacion(tipo: Exclude<ConfirmacionPago, null>) {
    if (!validarDatosPago(tipo === "MANUAL")) return;
    setConfirmacion(tipo);
  }

  async function confirmarPago() {
    const tipo = confirmacion;
    if (!tipo) return;
    const registrado =
      tipo === "MANUAL"
        ? await registrarManual()
        : await simularPagoCompleto();
    if (registrado) setConfirmacion(null);
  }

  /* ─────────── Loading ─────────── */
  if (cargando) {
    return (
      <Box sx={{ width: "100%", minWidth: 0 }}>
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
          <PagoRegistradoPanel
            estadoPago={pago.estado_pago}
            monto={pago.monto}
            descripcionPagado="El pago está confirmado. Use “Siguiente paso” para continuar."
            descripcionPendiente="El pago está registrado y queda pendiente de verificación."
            datos={[
              { etiqueta: "Fecha de pago", valor: pago.fecha },
              {
                etiqueta: "Estado",
                valor: estadoEstilo(pago.estado_pago).label,
              },
              {
                etiqueta: "Comprobante",
                valor: pago.nro_comprobante || "—",
              },
              {
                etiqueta: "Transacción",
                valor: pago.nro_transaccion || "—",
              },
            ]}
            columnasDetalle={2}
            accionesPendiente={
              <Button
                variant="outlined"
                color="warning"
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
                {simulando
                  ? "Confirmando…"
                  : "Simular confirmación (demo)"}
              </Button>
            }
          />
        ) : (
          /* ═══════════ Registrar pago ═══════════ */
          <Stack spacing={2}>
            <PagoRegistroForm
              totalLiquidado={calculo.total_pagar}
              etiquetaSecundaria="Fecha límite de pago"
              valorSecundario={calculo.fecha_limite_pago || "No definida"}
              modoPago={modoPago}
              onModoPagoChange={(metodo) => {
                setModoPago(metodo);
                setErroresPago({});
                setMontoValido(true);
              }}
              cuentas={cuentas}
              cuenta={cuenta}
              onCuentaChange={(valor) => {
                setCuenta(valor);
                limpiarError("cuenta");
              }}
              errorCuenta={erroresPago.cuenta}
              fecha={fecha}
              onFechaChange={(valor) => {
                setFecha(valor);
                limpiarError("fecha");
              }}
              errorFecha={erroresPago.fecha}
              monto={monto}
              onMontoChange={(valor) => {
                setMonto(valor);
                setMontoValido(true);
                limpiarError("monto");
              }}
              onMontoValidityChange={(valido) => {
                setMontoValido(valido);
                if (valido) limpiarError("monto");
              }}
              errorMonto={erroresPago.monto}
              comprobante={comprobante}
              onComprobanteChange={setComprobante}
              transaccion={transaccion}
              onTransaccionChange={setTransaccion}
              observacion={observacion}
              onObservacionChange={setObservacion}
              qrBlock={
                modoPago === "QR" && transmision ? (
                  <PagoQrBlockTR
                    tramiteId={transmision.tramite_id}
                    montoTotal={calculo.total_pagar}
                    cuentaId={cuenta}
                    fecha={fecha}
                    onPagoConfirmado={(nuevoPago) => {
                      setPago(nuevoPago);
                      onPagoConfirmado(nuevoPago.estado_pago === "PAGADO");
                      onPagoRegistradoChange(
                        nuevoPago.estado_pago !== "RECHAZADO",
                      );
                    }}
                  />
                ) : null
              }
            />

            {modoPago === "QR" ? null : (
              <Button
                variant={modoPago === "MANUAL" ? "contained" : "outlined"}
                color={modoPago === "MANUAL" ? "primary" : "warning"}
                onClick={() =>
                  solicitarConfirmacion(
                    modoPago === "MANUAL" ? "MANUAL" : "SIMULACION",
                  )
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
                }}
              >
                {guardando || simulando
                  ? modoPago === "MANUAL"
                    ? "Registrando…"
                    : "Simulando pago…"
                  : modoPago === "MANUAL"
                    ? "Registrar pago"
                    : "Simular pago (demo)"}
              </Button>
            )}
          </Stack>
        )}
      </Stack>

      <ConfirmDialog
        open={confirmacion !== null}
        title={
          confirmacion === "SIMULACION"
            ? "Confirmar simulación de pago"
            : "Confirmar pago manual"
        }
        maxWidth="sm"
        confirmLabel={
          confirmacion === "SIMULACION"
            ? "Confirmar y simular pago"
            : "Confirmar y registrar pago"
        }
        confirmColor={confirmacion === "SIMULACION" ? "warning" : "primary"}
        loading={guardando || simulando}
        onCancel={() => {
          if (!guardando && !simulando) setConfirmacion(null);
        }}
        onConfirm={() => void confirmarPago()}
        message={
          <PagoConfirmacionResumen
            mensaje={
              confirmacion === "SIMULACION"
                ? "Se simulará el pago en modo demostración. No se acredita un pago real."
                : "Revise los datos. Al confirmar, el pago quedará registrado para verificación."
            }
            totalLabel={
              confirmacion === "SIMULACION"
                ? "Total a simular"
                : "Total a registrar"
            }
            total={
              confirmacion === "SIMULACION"
                ? (calculo?.total_pagar ?? 0)
                : (monto ?? 0)
            }
            datos={[
              {
                etiqueta: "Nro. de trámite",
                valor: transmision?.nro_tramite ?? "—",
              },
              {
                etiqueta: "Cuenta bancaria",
                valor:
                  cuentas.find((item) => item.id === cuenta)?.nombre_cuenta ??
                  "—",
              },
              { etiqueta: "Fecha de pago", valor: fecha },
              ...(confirmacion === "MANUAL" && comprobante.trim()
                ? [
                    {
                      etiqueta: "Comprobante",
                      valor: comprobante.trim(),
                    },
                  ]
                : []),
            ]}
            alerta={
              confirmacion === "SIMULACION"
                ? "La simulación no se conecta con Banco Unión y no acredita un pago real."
                : "El pago quedará registrado y pendiente de verificación."
            }
            alertaSeverity={
              confirmacion === "SIMULACION" ? "warning" : "info"
            }
          />
        }
      />
    </Box>
  );
}
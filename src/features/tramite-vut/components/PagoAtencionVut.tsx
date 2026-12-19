"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from "@mui/material";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { ConfirmDialog } from "@/common/components/ConfirmDialog";
import type { MetodoPago } from "@/common/components/MetodoPagoSelector";
import { PagoConfirmacionResumen } from "@/common/components/pago/PagoConfirmacionResumen";
import { PagoRegistroForm } from "@/common/components/pago/PagoRegistroForm";
import { PagoRegistradoPanel } from "@/common/components/pago/PagoRegistradoPanel";
import { formatearMontoConMoneda } from "@/common/lib/money";
import { estadoEstilo } from "@/theme/tokens";
import { PagoQrBlock } from "./pago-qr/PagoQrBlock";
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

type ErroresPago = { cuenta?: string; fecha?: string; monto?: string };

function hoyLocal() {
  const fecha = new Date();
  const desfase = fecha.getTimezoneOffset() * 60000;
  return new Date(fecha.getTime() - desfase).toISOString().slice(0, 10);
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
  const [monto, setMonto] = useState<number | null>(() => {
    const inicial = Number(liquidacion.monto_total);
    return Number.isFinite(inicial) ? inicial : null;
  });
  const [montoValido, setMontoValido] = useState(true);
  const [comprobante, setComprobante] = useState("");
  const [transaccion, setTransaccion] = useState("");
  const [observacion, setObservacion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [simulando, setSimulando] = useState(false);
  const [modoPago, setModoPago] = useState<MetodoPago>("MANUAL");
  const [confirmacionAbierta, setConfirmacionAbierta] = useState(false);
  const [confirmacionManualAbierta, setConfirmacionManualAbierta] =
    useState(false);
  const [erroresPago, setErroresPago] = useState<ErroresPago>({});

  function limpiarError(campo: keyof ErroresPago) {
    setErroresPago((actuales) =>
      actuales[campo] ? { ...actuales, [campo]: undefined } : actuales,
    );
  }

  function validarDatosPago(requiereMonto: boolean): boolean {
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

  /* ─────────── Handlers ─────────── */
  async function registrar(): Promise<boolean> {
    if (!validarDatosPago(true)) return false;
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
      return false;
    }
    setPago(resultado.pago);
    toast.success("El pago fue registrado para verificación.");
    return true;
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

  async function simularPagoCompleto(): Promise<boolean> {
    if (!validarDatosPago(false)) return false;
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
      return false;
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
      // El pago ya quedó registrado: se devuelve éxito para cerrar el diálogo
      // y evitar que un reintento genere un segundo registro.
      return true;
    }
    setPago(confirmacion.pago);
    toast.success(confirmacion.mensaje);
    return true;
  }

  function solicitarSimulacion() {
    if (!validarDatosPago(false)) return;
    setConfirmacionAbierta(true);
  }

  function solicitarConfirmacionManual() {
    if (!validarDatosPago(true)) return;
    setConfirmacionManualAbierta(true);
  }

  async function confirmarRegistroManual() {
    const registrado = await registrar();
    if (registrado) setConfirmacionManualAbierta(false);
  }

  async function confirmarSimulacion() {
    const registrada = await simularPagoCompleto();
    if (registrada) setConfirmacionAbierta(false);
  }

  const datosConfirmacionBase = [
    { etiqueta: "Nro. de trámite", valor: atencion.tramite.nro_tramite },
    { etiqueta: "Liquidación", valor: liquidacion.nro_liquidacion },
    {
      etiqueta: "Cuenta bancaria",
      valor:
        cuentas.find((item) => item.id === cuenta)?.nombre_cuenta ?? "—",
    },
    { etiqueta: "Fecha de pago", valor: fecha },
  ];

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
              Liquidación {liquidacion.nro_liquidacion} · Total{" "}
              {formatearMontoConMoneda(liquidacion.monto_total)}
            </Typography>
          </Box>
          {pago && pago.estado_pago !== "RECHAZADO" ? null : (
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
          )}
        </Stack>

        {pago ? (
          /* ═══════════════ ESTADO: PAGO YA REGISTRADO ═══════════════ */
          <PagoRegistradoPanel
            estadoPago={pago.estado_pago}
            monto={pago.monto}
            descripcionPagado="El pago está confirmado. Puede continuar a la finalización."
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
              {
                etiqueta: "Registro",
                valor: pago.estado === "ACTIVO" ? "Activo" : pago.estado,
              },
            ]}
            columnasDetalle={3}
            accionesPendiente={
              <Stack
                direction={{ xs: "column", sm: "row" }}
                sx={{ justifyContent: "flex-end", gap: 1 }}
              >
                <Button
                  variant="outlined"
                  color="warning"
                  onClick={() => void simularConfirmacion()}
                  disabled={simulando}
                  startIcon={
                    simulando ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <ScienceOutlinedIcon />
                    )
                  }
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    width: { xs: "100%", sm: "auto" },
                  }}
                >
                  {simulando
                    ? "Confirmando…"
                    : "Simular confirmación (demo)"}
                </Button>
              </Stack>
            }
            accionesPagado={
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
            }
          />
        ) : (
          /* ═══════════════ ESTADO: REGISTRAR PAGO ═══════════════ */
          <Stack spacing={2}>
            <PagoRegistroForm
              totalLiquidado={liquidacion.monto_total}
              etiquetaSecundaria="Estado de la liquidación"
              valorSecundario={estadoEstilo(liquidacion.estado_liquidacion).label}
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
                <PagoQrBlock
                  tramiteId={atencion.tramite.id}
                  ingresoTramiteId={atencion.ingreso_tramite_id}
                  montoTotal={liquidacion.monto_total}
                  cuentaId={cuenta}
                  fecha={fecha}
                  onPagoConfirmado={(nuevoPago) => setPago(nuevoPago)}
                />
              }
            />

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
                  variant={modoPago === "MANUAL" ? "contained" : "outlined"}
                  color={modoPago === "MANUAL" ? "primary" : "warning"}
                  onClick={
                    modoPago === "MANUAL"
                      ? solicitarConfirmacionManual
                      : solicitarSimulacion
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
                      : "Simular pago (demo)"}
                </Button>
              </Stack>
            </Paper>
          </Stack>
        )}
      </Box>

      <ConfirmDialog
        open={confirmacionAbierta}
        title="Confirmar simulación de pago"
        maxWidth="md"
        confirmLabel="Confirmar y simular pago"
        confirmColor="warning"
        loading={guardando || simulando}
        onCancel={() => {
          if (!guardando && !simulando) setConfirmacionAbierta(false);
        }}
        onConfirm={() => void confirmarSimulacion()}
        message={
          <PagoConfirmacionResumen
            mensaje="Revise estos datos. Al confirmar, se registrará el pago en modo demostración y se simulará la confirmación de Banco Unión."
            totalLabel="Total a simular"
            total={liquidacion.monto_total}
            datos={datosConfirmacionBase}
            alerta="La simulación genera referencias ficticias, no se conecta con Banco Unión y no acredita un pago real. Después de confirmar, el pago quedará registrado y pendiente de verificación."
          />
        }
      />

      <ConfirmDialog
        open={confirmacionManualAbierta}
        title="Confirmar pago manual"
        maxWidth="sm"
        confirmLabel="Confirmar y registrar pago"
        confirmColor="primary"
        loading={guardando}
        onCancel={() => {
          if (!guardando) setConfirmacionManualAbierta(false);
        }}
        onConfirm={() => void confirmarRegistroManual()}
        message={
          <PagoConfirmacionResumen
            mensaje="Revise los datos. Al confirmar, el pago quedará registrado para verificación."
            totalLabel="Total a registrar"
            total={monto ?? 0}
            datos={[
              ...datosConfirmacionBase,
              ...(comprobante.trim()
                ? [
                    {
                      etiqueta: "Comprobante",
                      valor: comprobante.trim(),
                    },
                  ]
                : []),
            ]}
            alerta="El pago quedará registrado y pendiente de verificación."
          />
        }
      />
    </>
  );
}

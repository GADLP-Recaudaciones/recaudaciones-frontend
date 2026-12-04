"use client";

import { useEffect, useRef, useState } from "react";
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
  FormControl,
  FormControlLabel,
  FormLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { useToastError } from "../../hooks/useToastError";
import { listarAlicuotasAction } from "@/features/tributaria/alicuota/acciones";
import type { AlicuotaTributaria } from "@/features/tributaria/alicuota/tipos";
import { obtenerTransmisionAction } from "@/features/tributaria/transmision/acciones";
import type { Transmision } from "@/features/tributaria/transmision/tipos";
import {
  calcularTributariaAction,
  previsualizarTributariaAction,
  obtenerImpresionLiquidacionTributariaAction,
  obtenerCalculoVigenteTributarioAction,
} from "../../acciones-wizard";
import type { CalculoPagoTributario } from "../../tipos-wizard";
import type { CalculoTributarioResultado, TipoTransmisionTributaria } from "../../services/servicio-pago-tributario";

type CalculoVista = CalculoPagoTributario | CalculoTributarioResultado;

function moneda(valor: string | number | null | undefined): string {
  if (valor == null || valor === "" || !Number.isFinite(Number(valor))) return "—";
  return new Intl.NumberFormat("es-BO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(valor));
}

function fechaCorta(valor: string | null | undefined): string {
  if (!valor) return "—";
  const [anio, mes, dia] = valor.slice(0, 10).split("-");
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : "—";
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>{etiqueta}</Typography>
      <Typography sx={{ fontWeight: 600, overflowWrap: "anywhere" }}>{valor || "—"}</Typography>
    </Box>
  );
}

function detalle(calculo: CalculoVista | null, llave: string): string {
  const valor = calculo?.parametros_aplicados?.[llave];
  return valor == null ? "—" : String(valor);
}

export function ValoracionStep({ transmisionId }: { transmisionId: string }) {
  const toast = useToast();
  const [transmision, setTransmision] = useState<Transmision | null>(null);
  const [alicuotas, setAlicuotas] = useState<AlicuotaTributaria[]>([]);
  const [alicuotaId, setAlicuotaId] = useState("");
  const [tipoTransmision, setTipoTransmision] = useState<TipoTransmisionTributaria>("SUCESION");
  const [calculo, setCalculo] = useState<CalculoPagoTributario | null>(null);
  const [previsualizacion, setPrevisualizacion] = useState<CalculoTributarioResultado | null>(null);
  const [calculoDesactualizado, setCalculoDesactualizado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [calculando, setCalculando] = useState(false);
  const [confirmacionAbierta, setConfirmacionAbierta] = useState(false);
  const [impresionAbierta, setImpresionAbierta] = useState(false);
  const [htmlImpresion, setHtmlImpresion] = useState("");
  const [error, setError] = useState("");
  const iframeImpresion = useRef<HTMLIFrameElement>(null);
  useToastError(error);

  useEffect(() => {
    let vigente = true;
    void (async () => {
      const resultado = await obtenerTransmisionAction(transmisionId);
      if (!vigente) return;
      if (!resultado.ok) {
        setError(resultado.mensaje);
        setCargando(false);
        return;
      }
      const actual = resultado.transmision;
      setTransmision(actual);
      const subtipo = (actual.subtipo_tramite_nombre ?? "").toUpperCase();
      setTipoTransmision(/SUCES|HERENCIA|LEG[IÍ]TIMA/.test(subtipo) ? "SUCESION" : "ENTRE_VIVOS");
      const tipoId = actual.tipo_tramite_id;
      const [tasas, calculoAnterior] = await Promise.all([
        tipoId ? listarAlicuotasAction({ page: 1, limit: 100, status: "ACTIVO", tipo_tramite_id: tipoId }) : Promise.resolve(null),
        obtenerCalculoVigenteTributarioAction(transmisionId),
      ]);
      if (!vigente) return;
      if (tasas?.ok) {
        setAlicuotas(tasas.pagina.items);
      } else if (tasas && !tasas.ok) setError(tasas.mensaje);
      if (calculoAnterior.ok && calculoAnterior.calculo) {
        setCalculo(calculoAnterior.calculo);
        setAlicuotaId(calculoAnterior.calculo.alicuota_id ?? "");
        const tipoGuardado = calculoAnterior.calculo.parametros_aplicados?.tipo_transmision;
        if (tipoGuardado === "SUCESION" || tipoGuardado === "ENTRE_VIVOS") setTipoTransmision(tipoGuardado);
      }
      setCargando(false);
    })().catch(() => {
      if (!vigente) return;
      setError("No se pudieron recuperar los datos para la liquidación.");
      setCargando(false);
    });
    return () => { vigente = false; };
  }, [transmisionId]);

  async function calcularVistaPrevia() {
    if (!alicuotaId) {
      setError("Seleccione la alícuota aplicable según el parentesco.");
      return;
    }
    setCalculando(true);
    setError("");
    try {
      const resultado = await previsualizarTributariaAction({
        transmision_id: transmisionId,
        alicuota_id: alicuotaId,
        tipo_transmision: tipoTransmision,
      });
      if (!resultado.ok) {
        setError(resultado.mensaje);
        return;
      }
      setPrevisualizacion(resultado.calculo);
      toast.success("Vista previa lista", resultado.mensaje);
    } catch {
      setError("No se pudo calcular la vista previa. Intente nuevamente.");
    } finally {
      setCalculando(false);
    }
  }

  async function confirmarLiquidacion() {
    if (!previsualizacion) {
      setConfirmacionAbierta(false);
      setError("Calcule y revise la vista previa antes de registrar la liquidación.");
      return;
    }
    setConfirmacionAbierta(false);
    setCalculando(true);
    setError("");
    try {
      const resultado = await calcularTributariaAction({
        transmision_id: transmisionId,
        alicuota_id: alicuotaId,
        tipo_transmision: tipoTransmision,
      });
      if (!resultado.ok) {
        setError(resultado.mensaje);
        return;
      }
      setCalculo(resultado.calculo);
      setPrevisualizacion(null);
      setCalculoDesactualizado(false);
      const documento = await obtenerImpresionLiquidacionTributariaAction(transmisionId);
      if (!documento.ok) {
        setError(`La liquidación se registró, pero no se pudo preparar la impresión: ${documento.mensaje}`);
        return;
      }
      setHtmlImpresion(documento.html);
      setImpresionAbierta(true);
      toast.success("Liquidación confirmada", resultado.mensaje);
    } catch {
      const mensaje = "No se pudo registrar la liquidación. Intente nuevamente.";
      setError(mensaje);
    } finally {
      setCalculando(false);
    }
  }

  if (cargando) {
    return <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}><Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}><CircularProgress size={20} /><Typography>Cargando información de la liquidación…</Typography></Stack></Paper>;
  }

  const personaJuridica = Boolean(transmision?.persona_juridica_id);
  const calculoVisible: CalculoVista | null = previsualizacion ?? (calculoDesactualizado ? null : calculo);
  const vistaPreviaActiva = Boolean(previsualizacion);
  const puedePagar = calculoVisible?.puede_pagar ?? calculoVisible?.vigente ?? false;
  const recargosPendientes = calculoVisible?.recargos_pendientes ?? false;

  return (
    <Stack spacing={1.5}>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2 }}>
        <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, gap: 1, mb: 1.5 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Prepare la liquidación</Typography>
            <Typography variant="body2" color="text.secondary">Revise la información, calcule una vista previa y confirme el registro cuando esté conforme.</Typography>
          </Box>
          <Chip size="small" color={vistaPreviaActiva ? "info" : calculoVisible ? (puedePagar ? "success" : "warning") : "default"} label={vistaPreviaActiva ? "Vista previa · sin registrar" : calculoVisible ? (puedePagar ? "Registrada" : "Recargos pendientes") : "Pendiente de cálculo"} />
        </Stack>

        <Box sx={{ border: 1, borderColor: "divider", borderRadius: 1.5, overflow: "hidden" }}>
          <Box sx={{ px: 1.5, py: 0.75, bgcolor: "action.hover" }}>
            <Typography sx={{ fontWeight: 700 }}>1. Datos de la transmisión</Typography>
          </Box>
          <Box sx={{ p: 1.5, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
            <Dato etiqueta="Fecha de liquidación" valor={fechaCorta(transmision?.fecha_liquidacion)} />
            <Dato etiqueta="Fecha del documento de cesión / hecho generador" valor={fechaCorta(transmision?.fecha_hecho_generador)} />
            <Dato etiqueta="Base imponible declarada" valor={`Bs ${moneda(transmision?.base_imponible_dec)}`} />
            <Dato etiqueta="Base imponible documental" valor={`Bs ${moneda(transmision?.base_imponible_doc)}`} />
            <Dato etiqueta="Tipo de contribuyente" valor={personaJuridica ? "Jurídico" : "Natural / Empresa unipersonal"} />
            <FormControl sx={{ gridColumn: "1 / -1" }} disabled={!alicuotas.length || calculando}>
              <FormLabel sx={{ mb: 0.75, color: "text.primary", fontSize: "0.875rem", fontWeight: 600 }}>
                2. Seleccione la alícuota aplicable *
              </FormLabel>
              {alicuotas.length ? (
                <RadioGroup
                  value={alicuotaId}
                  onChange={(event) => {
                    setAlicuotaId(event.target.value);
                    setPrevisualizacion(null);
                    setCalculoDesactualizado(true);
                  }}
                  sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" }, gap: 1 }}
                >
                  {alicuotas.map((opcion) => (
                    <Paper
                      key={opcion.id}
                      variant="outlined"
                      sx={{
                        px: 1.25,
                        py: 0.75,
                        borderColor: alicuotaId === opcion.id ? "primary.main" : "divider",
                        bgcolor: alicuotaId === opcion.id ? "action.selected" : "background.paper",
                      }}
                    >
                      <FormControlLabel
                        value={opcion.id}
                        control={<Radio size="small" />}
                        sx={{ m: 0, width: "100%", alignItems: "center" }}
                        label={
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 650 }}>
                              {opcion.parentesco.replaceAll("_", " ")}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {opcion.porcentaje}% · vigente desde {fechaCorta(opcion.vigente_desde)}
                            </Typography>
                          </Box>
                        }
                      />
                    </Paper>
                  ))}
                </RadioGroup>
              ) : (
                <Alert severity="warning">No hay alícuotas activas para este tipo de trámite.</Alert>
              )}
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                Seleccione una alícuota para aplicar su porcentaje en el cálculo.
              </Typography>
            </FormControl>
            <TextField
              select size="small" label="Tipo de transmisión" value={tipoTransmision} disabled={calculando}
              onChange={(event) => {
                setTipoTransmision(event.target.value as TipoTransmisionTributaria);
                setPrevisualizacion(null);
                setCalculoDesactualizado(true);
              }}
            >
              <MenuItem value="SUCESION">Sucesión</MenuItem>
              <MenuItem value="ENTRE_VIVOS">Entre vivos</MenuItem>
            </TextField>
            <TextField
              size="small" label="Observaciones" value={transmision?.observaciones ?? "—"}
              multiline minRows={1} slotProps={{ htmlInput: { readOnly: true } }}
            />
          </Box>
        </Box>
        <Stack direction="row" sx={{ justifyContent: "flex-end", mt: 1.5 }}>
          <Button variant="contained" onClick={() => void calcularVistaPrevia()} disabled={calculando || !alicuotas.length || !alicuotaId} startIcon={calculando ? <CircularProgress size={16} color="inherit" /> : <CalculateOutlinedIcon />}>
            {calculando ? "Calculando…" : previsualizacion ? "Recalcular vista previa" : calculo ? "Actualizar vista previa" : "Calcular vista previa"}
          </Button>
        </Stack>
      </Paper>

      {calculoVisible ? (
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2 }}>
          <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, gap: 1, mb: 1.5 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>{vistaPreviaActiva ? "Revise el cálculo" : "Liquidación registrada"}</Typography>
              <Typography variant="body2" color="text.secondary">Base imponible actualizada mediante UFV y porcentaje de la alícuota.</Typography>
            </Box>
            <Chip size="small" color={puedePagar ? "success" : "warning"} label={puedePagar ? "Vigente para pago" : "Provisional · No habilita pago"} />
          </Stack>

          {vistaPreviaActiva ? <Alert severity="info" icon={<CheckCircleOutlineOutlinedIcon />} sx={{ mb: 1.5 }}>
            Esta es una vista previa. La liquidación todavía no está registrada ni habilita el pago.
          </Alert> : null}

          <Box sx={{ border: 1, borderColor: "divider", borderRadius: 1.5, overflow: "hidden" }}>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 1, px: 1.5, py: 0.8, bgcolor: "action.hover", fontWeight: 700 }}>
              <Typography sx={{ fontWeight: 700 }}>Descripción</Typography><Typography sx={{ fontWeight: 700, textAlign: "right" }}>Importe</Typography>
            </Box>
            {[
              ["Base imponible actualizada", `Bs ${moneda(detalle(calculoVisible, "base_actualizada"))}`],
              [`UFV actual (${fechaCorta(detalle(calculoVisible, "ufv_fecha_liquidacion"))})`, detalle(calculoVisible, "ufv_valor_liquidacion")],
              [`UFV para actualización (${fechaCorta(detalle(calculoVisible, "ufv_fecha_base"))})`, detalle(calculoVisible, "ufv_valor_mes_anterior")],
              [`UFV de cierre del año anterior (${fechaCorta(detalle(calculoVisible, "ufv_base_anual_fecha"))})`, detalle(calculoVisible, "ufv_valor_anio_anterior")],
              ["Plazo para el vencimiento", tipoTransmision === "SUCESION" ? "90 días calendario" : "5 días hábiles"],
              ["Alícuota aplicable", `${calculoVisible.alicuota_aplicada ?? "0"} %`],
              ["Parentesco aplicado", detalle(calculoVisible, "alicuota_parentesco").replaceAll("_", " ")],
              ["Fecha límite de pago", fechaCorta(calculoVisible.fecha_limite_pago ?? null)],
              ["Días de mora", String(calculoVisible.dias_mora ?? 0)],
              ["Intereses y multa", recargosPendientes ? "Pendientes de regla aprobada" : "No aplican dentro del plazo"],
              ["Tributo calculado", `Bs ${moneda(calculoVisible.tributo_omitido ?? calculoVisible.total_pagar)}`],
            ].map(([etiqueta, importe]) => (
              <Box key={etiqueta} sx={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 1, px: 1.5, py: 0.9, borderTop: 1, borderColor: "divider" }}>
                <Typography variant="body2">{etiqueta}</Typography><Typography variant="body2" sx={{ textAlign: "right", fontWeight: 600 }}>{importe}</Typography>
              </Box>
            ))}
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 1, px: 1.5, py: 1.25, borderTop: 2, borderColor: "primary.main", bgcolor: "action.hover" }}>
              <Typography sx={{ fontWeight: 800 }}>Total a pagar {recargosPendientes ? "(provisional, sin recargos)" : ""}</Typography>
              <Typography sx={{ fontWeight: 800, fontSize: "1.25rem", color: "primary.main" }}>Bs {moneda(calculoVisible.total_pagar)}</Typography>
            </Box>
          </Box>
          <Alert severity={recargosPendientes ? "warning" : "info"} sx={{ mt: 1.5 }}>
            {recargosPendientes
              ? "El plazo de pago venció. Se muestra el tributo base, pero no incluye intereses ni multa. El pago está bloqueado hasta definir y generar esos recargos."
              : "Este total incluye el tributo calculado con la base UFV y la alícuota seleccionada. No incluye intereses ni multas; al calcularse dentro del plazo, estos recargos no aplican."}
          </Alert>
          {vistaPreviaActiva ? <Stack direction={{ xs: "column-reverse", sm: "row" }} spacing={1} sx={{ mt: 2, justifyContent: "flex-end" }}>
            <Button onClick={() => setPrevisualizacion(null)}>Descartar vista previa</Button>
            <Button variant="contained" onClick={() => setConfirmacionAbierta(true)} startIcon={<CheckCircleOutlineOutlinedIcon />}>
              Confirmar y registrar liquidación
            </Button>
          </Stack> : null}
        </Paper>
      ) : (
        <Alert severity={calculoDesactualizado ? "warning" : "info"}>
          {calculoDesactualizado
            ? "Cambió la alícuota o el tipo de transmisión. Genere una nueva vista previa para revisar el importe antes de registrar."
            : "Primero calcule la vista previa. Podrá revisar la base actualizada y el total a pagar antes de registrar la liquidación."}
        </Alert>
      )}

      <Dialog open={confirmacionAbierta} onClose={() => setConfirmacionAbierta(false)} fullWidth maxWidth="md">
        <DialogTitle>Confirmar liquidación</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ pt: 0.5 }}>
            <Typography>Revise estos datos. Al confirmar, se registrará la liquidación y se abrirá la proforma para imprimir.</Typography>
            <Paper variant="outlined" sx={{ p: 2, borderColor: "primary.main", bgcolor: "action.hover", borderRadius: 2 }}>
              <Typography variant="overline" color="text.secondary">Total a pagar</Typography>
              <Typography variant="h4" sx={{ color: "primary.main", fontWeight: 800, lineHeight: 1.2 }}>
                Bs {moneda(previsualizacion?.total_pagar)}
              </Typography>
              {previsualizacion?.recargos_pendientes ? (
                <Typography variant="body2" color="warning.dark" sx={{ mt: 0.75 }}>
                  Importe provisional sin intereses ni multas; el pago quedará bloqueado.
                </Typography>
              ) : null}
            </Paper>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
              <Dato etiqueta="Fecha de liquidación" valor={fechaCorta(transmision?.fecha_liquidacion)} />
              <Dato etiqueta="Fecha del hecho generador" valor={fechaCorta(transmision?.fecha_hecho_generador)} />
              <Dato etiqueta="Base imponible actualizada" valor={`Bs ${moneda(previsualizacion?.base_imponible)}`} />
              <Dato
                etiqueta="Alícuota seleccionada"
                valor={`${alicuotas.find((opcion) => opcion.id === alicuotaId)?.parentesco.replaceAll("_", " ") ?? "—"} · ${previsualizacion?.alicuota_aplicada ?? "0"}%`}
              />
              <Dato etiqueta="Tipo de transmisión" valor={tipoTransmision === "SUCESION" ? "Sucesión" : "Entre vivos"} />
              <Dato etiqueta="Fecha límite de pago" valor={fechaCorta(previsualizacion?.fecha_limite_pago)} />
            </Box>
            <Alert severity="info">La proforma es una orden de pago y no acredita que el pago haya sido realizado.</Alert>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmacionAbierta(false)} disabled={calculando}>Cancelar</Button>
          <Button variant="contained" onClick={() => void confirmarLiquidacion()} disabled={calculando || !alicuotaId || !previsualizacion} startIcon={calculando ? <CircularProgress size={16} color="inherit" /> : <CheckCircleOutlineOutlinedIcon />}>
            {calculando ? "Registrando…" : "Confirmar y generar proforma"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={impresionAbierta} onClose={() => setImpresionAbierta(false)} fullWidth maxWidth="lg">
        <DialogTitle sx={{ pr: 7 }}>Proforma de liquidación</DialogTitle>
        <DialogContent dividers sx={{ p: 0, height: { xs: "65vh", md: "75vh" } }}>
          <iframe ref={iframeImpresion} title="Proforma de liquidación tributaria" srcDoc={htmlImpresion} style={{ width: "100%", height: "100%", border: 0 }} />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 1.5 }}>
          <Button onClick={() => setImpresionAbierta(false)}>Cerrar</Button>
          <Divider orientation="vertical" flexItem />
          <Button variant="contained" onClick={() => iframeImpresion.current?.contentWindow?.print()} startIcon={<PrintOutlinedIcon />}>Imprimir proforma</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

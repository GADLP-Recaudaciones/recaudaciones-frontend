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
  obtenerImpresionLiquidacionTributariaAction,
  obtenerCalculoVigenteTributarioAction,
} from "../../acciones-wizard";
import type { CalculoPagoTributario } from "../../tipos-wizard";
import type { TipoTransmisionTributaria } from "../../services/servicio-pago-tributario";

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

function detalle(calculo: CalculoPagoTributario | null, llave: string): string {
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

  async function confirmarLiquidacion() {
    if (!alicuotaId) {
      setError("Seleccione la alícuota aplicable según el parentesco.");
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
      const documento = await obtenerImpresionLiquidacionTributariaAction(transmisionId);
      if (!documento.ok) {
        setError(`La liquidación se registró, pero no se pudo preparar la impresión: ${documento.mensaje}`);
        return;
      }
      setHtmlImpresion(documento.html);
      setImpresionAbierta(true);
      toast.success("Liquidación confirmada", resultado.mensaje);
    } catch {
      const mensaje = "No se pudo calcular la liquidación. Intente nuevamente.";
      setError(mensaje);
    } finally {
      setCalculando(false);
    }
  }

  if (cargando) {
    return <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}><Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}><CircularProgress size={20} /><Typography>Cargando información de la liquidación…</Typography></Stack></Paper>;
  }

  const personaJuridica = Boolean(transmision?.persona_juridica_id);
  const puedePagar = calculo?.puede_pagar ?? calculo?.vigente ?? false;
  const recargosPendientes = calculo?.recargos_pendientes ?? false;

  return (
    <Stack spacing={1.5}>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2 }}>
        <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, gap: 1, mb: 1.5 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Liquidación del impuesto</Typography>
            <Typography variant="body2" color="text.secondary">Revise los datos, seleccione la alícuota y calcule el tributo.</Typography>
          </Box>
          <Chip size="small" color={calculo ? (puedePagar ? "success" : "warning") : "default"} label={calculo ? (puedePagar ? "Calculada" : "Recargos pendientes") : "Por calcular"} />
        </Stack>

        <Box sx={{ border: 1, borderColor: "divider", borderRadius: 1.5, overflow: "hidden" }}>
          <Box sx={{ px: 1.5, py: 0.75, bgcolor: "action.hover" }}>
            <Typography sx={{ fontWeight: 700 }}>Datos requeridos</Typography>
          </Box>
          <Box sx={{ p: 1.5, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
            <Dato etiqueta="Fecha de liquidación" valor={fechaCorta(transmision?.fecha_liquidacion)} />
            <Dato etiqueta="Fecha del documento de cesión / hecho generador" valor={fechaCorta(transmision?.fecha_hecho_generador)} />
            <Dato etiqueta="Base imponible declarada" valor={`Bs ${moneda(transmision?.base_imponible_dec)}`} />
            <Dato etiqueta="Base imponible documental" valor={`Bs ${moneda(transmision?.base_imponible_doc)}`} />
            <Dato etiqueta="Tipo de contribuyente" valor={personaJuridica ? "Jurídico" : "Natural / Empresa unipersonal"} />
            <FormControl sx={{ gridColumn: "1 / -1" }} disabled={!alicuotas.length}>
              <FormLabel sx={{ mb: 0.75, color: "text.primary", fontSize: "0.875rem", fontWeight: 600 }}>
                Alícuota del impuesto *
              </FormLabel>
              {alicuotas.length ? (
                <RadioGroup
                  value={alicuotaId}
                  onChange={(event) => setAlicuotaId(event.target.value)}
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
              select size="small" label="Tipo de transmisión" value={tipoTransmision}
              onChange={(event) => setTipoTransmision(event.target.value as TipoTransmisionTributaria)}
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
          <Button variant="contained" onClick={() => setConfirmacionAbierta(true)} disabled={calculando || !alicuotas.length || !alicuotaId} startIcon={calculando ? <CircularProgress size={16} color="inherit" /> : <CalculateOutlinedIcon />}>
            {calculando ? "Registrando…" : calculo ? "Confirmar y actualizar liquidación" : "Confirmar liquidación"}
          </Button>
        </Stack>
      </Paper>

      {calculo ? (
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2 }}>
          <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, gap: 1, mb: 1.5 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Resultado de la liquidación</Typography>
              <Typography variant="body2" color="text.secondary">Base actualizada mediante UFV y alícuota vigente.</Typography>
            </Box>
            <Chip size="small" color={puedePagar ? "success" : "warning"} label={puedePagar ? "Vigente para pago" : "Provisional · No habilita pago"} />
          </Stack>

          <Box sx={{ border: 1, borderColor: "divider", borderRadius: 1.5, overflow: "hidden" }}>
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 1, px: 1.5, py: 0.8, bgcolor: "action.hover", fontWeight: 700 }}>
              <Typography sx={{ fontWeight: 700 }}>Descripción</Typography><Typography sx={{ fontWeight: 700, textAlign: "right" }}>Importe</Typography>
            </Box>
            {[
              ["Base imponible actualizada", `Bs ${moneda(detalle(calculo, "base_actualizada"))}`],
              [`UFV actual (${fechaCorta(detalle(calculo, "ufv_fecha_liquidacion"))})`, detalle(calculo, "ufv_valor_liquidacion")],
              [`UFV para actualización (${fechaCorta(detalle(calculo, "ufv_fecha_base"))})`, detalle(calculo, "ufv_valor_mes_anterior")],
              [`UFV de cierre del año anterior (${fechaCorta(detalle(calculo, "ufv_base_anual_fecha"))})`, detalle(calculo, "ufv_valor_anio_anterior")],
              ["Plazo para el vencimiento", tipoTransmision === "SUCESION" ? "90 días calendario" : "5 días hábiles"],
              ["Alícuota aplicable", `${calculo.alicuota_aplicada ?? "0"} %`],
              ["Parentesco aplicado", detalle(calculo, "alicuota_parentesco").replaceAll("_", " ")],
              ["Fecha límite de pago", fechaCorta(calculo.fecha_limite_pago ?? null)],
              ["Días de mora", String(calculo.dias_mora ?? 0)],
              ["Intereses y multa", recargosPendientes ? "Pendientes de regla aprobada" : "No aplican dentro del plazo"],
              ["Tributo calculado", `Bs ${moneda(calculo.tributo_omitido ?? calculo.total_pagar)}`],
            ].map(([etiqueta, importe]) => (
              <Box key={etiqueta} sx={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 1, px: 1.5, py: 0.9, borderTop: 1, borderColor: "divider" }}>
                <Typography variant="body2">{etiqueta}</Typography><Typography variant="body2" sx={{ textAlign: "right", fontWeight: 600 }}>{importe}</Typography>
              </Box>
            ))}
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 1, px: 1.5, py: 1.25, borderTop: 2, borderColor: "primary.main", bgcolor: "action.hover" }}>
              <Typography sx={{ fontWeight: 800 }}>Total a pagar {recargosPendientes ? "(provisional, sin recargos)" : ""}</Typography>
              <Typography sx={{ fontWeight: 800, fontSize: "1.25rem", color: "primary.main" }}>Bs {moneda(calculo.total_pagar)}</Typography>
            </Box>
          </Box>
          <Alert severity={recargosPendientes ? "warning" : "info"} sx={{ mt: 1.5 }}>
            {recargosPendientes
              ? "El plazo de pago venció. Se muestra el tributo base, pero no incluye intereses ni multa. El pago está bloqueado hasta definir y generar esos recargos."
              : "Este total incluye el tributo calculado con la base UFV y la alícuota seleccionada. No incluye intereses ni multas; al calcularse dentro del plazo, estos recargos no aplican."}
          </Alert>
        </Paper>
      ) : (
        <Alert severity="info">El cálculo actualizará la base imponible con los valores UFV del período y aplicará el porcentaje configurado en la alícuota. Si el plazo venció, se guardará como provisional y no permitirá registrar el pago.</Alert>
      )}

      <Dialog open={confirmacionAbierta} onClose={() => setConfirmacionAbierta(false)} fullWidth maxWidth="sm">
        <DialogTitle>Confirmar liquidación</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ pt: 0.5 }}>
            <Typography>Se registrará la liquidación con la alícuota seleccionada. Después se abrirá la proforma para imprimir.</Typography>
            {alicuotas.find((opcion) => opcion.id === alicuotaId) ? (
              <Paper variant="outlined" sx={{ p: 1.5 }}>
                <Typography variant="body2" color="text.secondary">Alícuota seleccionada</Typography>
                <Typography sx={{ fontWeight: 700 }}>
                  {alicuotas.find((opcion) => opcion.id === alicuotaId)?.parentesco.replaceAll("_", " ")} · {alicuotas.find((opcion) => opcion.id === alicuotaId)?.porcentaje}%
                </Typography>
              </Paper>
            ) : null}
            <Alert severity="info">La proforma es una orden de pago y no acredita que el pago haya sido realizado.</Alert>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmacionAbierta(false)} disabled={calculando}>Cancelar</Button>
          <Button variant="contained" onClick={() => void confirmarLiquidacion()} disabled={calculando || !alicuotaId} startIcon={calculando ? <CircularProgress size={16} color="inherit" /> : <CalculateOutlinedIcon />}>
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

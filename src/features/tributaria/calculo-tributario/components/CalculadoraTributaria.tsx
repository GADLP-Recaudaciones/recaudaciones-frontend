"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import { DateField } from "@/common/components/DateField";
import { listarTiposTramiteAtencionAction } from "@/features/tributaria/atencion/acciones";
import { listarAlicuotasAction } from "@/features/tributaria/alicuota/acciones";
import type { AlicuotaTributaria } from "@/features/tributaria/alicuota/tipos";
import type { TipoTramiteAtencion } from "@/features/tributaria/atencion/tipos-api";
import { useToast } from "@/common/components/ToastProvider";
import { simularCalculoTributarioAction } from "../acciones";
import type { SimulacionCalculoTributario } from "../services/servicio-calculos-tributarios";

function hoyLocal(): string {
  const fecha = new Date();
  const local = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function formatoBs(valor: string | number): string {
  return new Intl.NumberFormat("es-BO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(valor) || 0);
}

function fechaCorta(valor: string): string {
  const [anio, mes, dia] = valor.slice(0, 10).split("-");
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : "—";
}

function Numero({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <TextField
      fullWidth
      label={label}
      type="number"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      slotProps={{ htmlInput: { min: 0, step: "0.01", inputMode: "decimal" } }}
    />
  );
}

export function CalculadoraTributaria() {
  const toast = useToast();
  const [tipos, setTipos] = useState<TipoTramiteAtencion[]>([]);
  const [alicuotas, setAlicuotas] = useState<AlicuotaTributaria[]>([]);
  const [tipoId, setTipoId] = useState("");
  const [alicuotaId, setAlicuotaId] = useState("");
  const [fechaHecho, setFechaHecho] = useState(hoyLocal);
  const [fechaLiquidacion, setFechaLiquidacion] = useState(hoyLocal);
  const [baseDeclarada, setBaseDeclarada] = useState("");
  const [baseDocumental, setBaseDocumental] = useState("");
  const [tipoTransmision, setTipoTransmision] = useState<
    "SUCESION" | "ENTRE_VIVOS"
  >("SUCESION");
  const [tipoContribuyente, setTipoContribuyente] = useState<
    "NATURAL" | "JURIDICA"
  >("NATURAL");
  const [pagoACuenta, setPagoACuenta] = useState("0");
  const [sancionConducta, setSancionConducta] = useState("0");
  const [simulacion, setSimulacion] =
    useState<SimulacionCalculoTributario | null>(null);
  const [cargandoTipos, setCargandoTipos] = useState(true);
  const [cargandoAlicuotas, setCargandoAlicuotas] = useState(false);
  const [calculando, setCalculando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let vigente = true;
    void listarTiposTramiteAtencionAction()
      .then((resultado) => {
        if (!vigente) return;
        if (resultado.ok)
          setTipos(
            resultado.opciones.filter((item) => item.estado === "ACTIVO"),
          );
        else setError(resultado.mensaje);
        setCargandoTipos(false);
      })
      .catch(() => {
        if (!vigente) return;
        setError("No se pudieron cargar los tipos de trámite.");
        setCargandoTipos(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  useEffect(() => {
    let vigente = true;
    setAlicuotas([]);
    setAlicuotaId("");
    setSimulacion(null);
    if (!tipoId) return;
    setCargandoAlicuotas(true);
    void listarAlicuotasAction({
      page: 1,
      limit: 100,
      status: "ACTIVO",
      tipo_tramite_id: tipoId,
    })
      .then((resultado) => {
        if (!vigente) return;
        if (resultado.ok)
          setAlicuotas(
            resultado.pagina.items.filter((item) => item.estado === "ACTIVO"),
          );
        else setError(resultado.mensaje);
        setCargandoAlicuotas(false);
      })
      .catch(() => {
        if (!vigente) return;
        setError("No se pudieron cargar las alícuotas del tipo de trámite.");
        setCargandoAlicuotas(false);
      });
    return () => {
      vigente = false;
    };
  }, [tipoId]);

  const alicuotasVigentes = useMemo(
    () =>
      alicuotas.filter(
        (item) =>
          item.vigente_desde <= fechaHecho &&
          (!item.vigente_hasta || item.vigente_hasta >= fechaHecho),
      ),
    [alicuotas, fechaHecho],
  );

  function cambiarFechaHecho(value: string) {
    setFechaHecho(value);
    setSimulacion(null);
  }

  async function simular() {
    setError("");
    setSimulacion(null);
    const declarada = Number(baseDeclarada || 0);
    const documental = Number(baseDocumental || 0);
    if (
      !tipoId ||
      !alicuotaId ||
      !fechaHecho ||
      !fechaLiquidacion ||
      Math.max(declarada, documental) <= 0
    ) {
      const mensaje =
        "Seleccione trámite y alícuota, indique las fechas y registre al menos una base imponible mayor que cero.";
      setError(mensaje);
      toast.error("Complete los datos de la simulación", mensaje);
      return;
    }
    setCalculando(true);
    try {
      const resultado = await simularCalculoTributarioAction({
        tipo_tramite_id: tipoId,
        alicuota_id: alicuotaId,
        fecha_hecho_generador: fechaHecho,
        fecha_liquidacion: fechaLiquidacion,
        base_imponible_declarada: declarada,
        base_imponible_documental: documental,
        tipo_transmision: tipoTransmision,
        tipo_contribuyente: tipoContribuyente,
        pago_a_cuenta: Number(pagoACuenta || 0),
        sancion_conducta: Number(sancionConducta || 0),
      });
      if (!resultado.ok) {
        setError(resultado.mensaje);
        toast.error("No se pudo calcular", resultado.mensaje);
        return;
      }
      setSimulacion(resultado.simulacion);
      toast.success(
        "Simulación calculada",
        "El resultado es estimado y no se registró ninguna liquidación.",
      );
    } catch (cause) {
      console.error(
        "Fallo inesperado al solicitar la simulación tributaria",
        cause,
      );
      const mensaje =
        cause instanceof Error && cause.message.trim()
          ? `No se pudo completar la simulación: ${cause.message}`
          : "No se pudo calcular la simulación. Intente nuevamente.";
      setError(mensaje);
      toast.error("Error al calcular", mensaje);
    } finally {
      setCalculando(false);
    }
  }

  function limpiar() {
    setTipoId("");
    setAlicuotaId("");
    setFechaHecho(hoyLocal());
    setFechaLiquidacion(hoyLocal());
    setBaseDeclarada("");
    setBaseDocumental("");
    setTipoTransmision("SUCESION");
    setTipoContribuyente("NATURAL");
    setPagoACuenta("0");
    setSancionConducta("0");
    setSimulacion(null);
    setError("");
  }

  const alicuotaElegida = alicuotas.find((item) => item.id === alicuotaId);
  const parametros = simulacion?.parametros_aplicados;
  const leerParametro = (nombre: string) => String(parametros?.[nombre] ?? "—");
  const filasResultado: Array<[string, string]> = simulacion
    ? [
        [
          "Fecha del hecho generador",
          fechaCorta(leerParametro("fecha_hecho_generador")),
        ],
        [
          "Fecha estimada de liquidación",
          fechaCorta(leerParametro("fecha_liquidacion")),
        ],
        [
          "Base imponible declarada",
          `Bs ${formatoBs(leerParametro("base_declarada"))}`,
        ],
        [
          "Base imponible documental",
          `Bs ${formatoBs(leerParametro("base_documental"))}`,
        ],
        [
          "Base de referencia (mayor valor)",
          `Bs ${formatoBs(leerParametro("base_referencia"))}`,
        ],
        [
          "UFV a fecha de vencimiento",
          `${leerParametro("ufv_valor_vencimiento")} · ${fechaCorta(leerParametro("ufv_fecha_vencimiento"))}`,
        ],
        [
          "UFV a fecha de liquidación",
          `${leerParametro("ufv_valor_liquidacion")} · ${fechaCorta(leerParametro("ufv_fecha_liquidacion"))}`,
        ],
        [
          "Base imponible actualizada",
          `Bs ${formatoBs(leerParametro("base_actualizada"))}`,
        ],
        ["Tributo omitido", `Bs ${formatoBs(simulacion.tributo_omitido)}`],
        [
          "Mantenimiento de valor",
          `Bs ${formatoBs(simulacion.mantenimiento_valor)}`,
        ],
        [
          "Tributo actualizado",
          `Bs ${formatoBs(simulacion.tributo_actualizado)}`,
        ],
        [
          "Plazo para el vencimiento",
          tipoTransmision === "SUCESION"
            ? "90 días calendario"
            : "5 días hábiles",
        ],
        [
          "Alícuota aplicable",
          `${Number(simulacion.alicuota_aplicada).toFixed(4)} %`,
        ],
        [
          "Parentesco aplicado",
          leerParametro("alicuota_parentesco").replaceAll("_", " "),
        ],
        ["Fecha límite de pago", fechaCorta(simulacion.fecha_limite_pago)],
        ["Días de mora", String(simulacion.dias_mora)],
        [
          "Días al 4 % / 6 % / 10 %",
          `${leerParametro("dias_interes_4")} / ${leerParametro("dias_interes_6")} / ${leerParametro("dias_interes_10")}`,
        ],
        ["Interés al 4 %", `Bs ${formatoBs(simulacion.intereses_4)}`],
        ["Interés al 6 %", `Bs ${formatoBs(simulacion.intereses_6)}`],
        ["Interés al 10 %", `Bs ${formatoBs(simulacion.intereses_10)}`],
        ["Intereses", `Bs ${formatoBs(simulacion.intereses)}`],
        [
          "Multa de incumplimiento",
          `${formatoBs(simulacion.multa_ufv)} UFV · Bs ${formatoBs(simulacion.multa)}`,
        ],
        [
          "Sanción por conducta neta",
          `Bs ${formatoBs(simulacion.sancion_conducta)}`,
        ],
        ["Incentivo aplicado", `Bs ${formatoBs(simulacion.exencion)}`],
        [
          "Total antes de pagos a cuenta",
          `Bs ${formatoBs(simulacion.total_bruto)}`,
        ],
        ["Pagos a cuenta", `Bs ${formatoBs(simulacion.pago_a_cuenta)}`],
        ["Deuda tributaria", `Bs ${formatoBs(simulacion.deuda_tributaria)}`],
      ]
    : [];

  return (
    <Stack spacing={2}>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ alignItems: "center", mb: 1 }}
        >
          <CalculateOutlinedIcon color="primary" />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Simule el impuesto de su trámite
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Ingrese los datos para obtener un monto referencial antes de
              iniciar la atención.
            </Typography>
          </Box>
        </Stack>
        <Alert severity="info" sx={{ mb: 2 }}>
          La simulación aplica actualización por UFV, intereses escalonados al 4
          %, 6 % y 10 %, multa según tipo de contribuyente y pagos a cuenta. No
          registra transmisiones, liquidaciones ni pagos.
        </Alert>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 2,
          }}
        >
          <TextField
            select
            fullWidth
            label="Tipo de trámite"
            value={tipoId}
            disabled={cargandoTipos}
            onChange={(event) => {
              setTipoId(event.target.value);
              setError("");
            }}
          >
            {tipos.map((tipo) => (
              <MenuItem key={tipo.id} value={tipo.id}>
                {tipo.nombre}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            label="Parentesco y alícuota"
            value={alicuotaId}
            disabled={!tipoId || cargandoAlicuotas || !alicuotasVigentes.length}
            onChange={(event) => {
              setAlicuotaId(event.target.value);
              setSimulacion(null);
            }}
          >
            {alicuotasVigentes.map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.parentesco} · {Number(item.porcentaje).toFixed(4)} %
              </MenuItem>
            ))}
          </TextField>
          <DateField
            label="Fecha del hecho generador"
            value={fechaHecho}
            onChange={cambiarFechaHecho}
            required
          />
          <DateField
            label="Fecha estimada de liquidación"
            value={fechaLiquidacion}
            onChange={(value) => {
              setFechaLiquidacion(value);
              setSimulacion(null);
            }}
            required
          />
          <Numero
            label="Base imponible declarada (Bs.)"
            value={baseDeclarada}
            onChange={(value) => {
              setBaseDeclarada(value);
              setSimulacion(null);
            }}
          />
          <Numero
            label="Base imponible documental (Bs.)"
            value={baseDocumental}
            onChange={(value) => {
              setBaseDocumental(value);
              setSimulacion(null);
            }}
          />
          <TextField
            select
            fullWidth
            label="Tipo de transmisión"
            value={tipoTransmision}
            onChange={(event) => {
              setTipoTransmision(
                event.target.value as "SUCESION" | "ENTRE_VIVOS",
              );
              setSimulacion(null);
            }}
          >
            <MenuItem value="SUCESION">Sucesión</MenuItem>
            <MenuItem value="ENTRE_VIVOS">Entre vivos</MenuItem>
          </TextField>
          <TextField
            select
            fullWidth
            label="Tipo de contribuyente"
            value={tipoContribuyente}
            onChange={(event) => {
              setTipoContribuyente(
                event.target.value as "NATURAL" | "JURIDICA",
              );
              setSimulacion(null);
            }}
          >
            <MenuItem value="NATURAL">Natural / empresa unipersonal</MenuItem>
            <MenuItem value="JURIDICA">Jurídica</MenuItem>
          </TextField>
          <Numero
            label="Pagos a cuenta (Bs.)"
            value={pagoACuenta}
            onChange={(value) => {
              setPagoACuenta(value);
              setSimulacion(null);
            }}
          />
          <Numero
            label="Sanción por conducta (Bs.), si corresponde"
            value={sancionConducta}
            onChange={(value) => {
              setSancionConducta(value);
              setSimulacion(null);
            }}
          />
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ alignSelf: "center" }}
          >
            Se toma como base de cálculo el mayor valor entre la base declarada
            y la documental.
          </Typography>
        </Box>
        {tipoId && !cargandoAlicuotas && !alicuotas.length && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Este tipo de trámite todavía no tiene alícuotas activas
            configuradas.
          </Alert>
        )}
        {alicuotas.length > 0 && !alicuotasVigentes.length && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            No hay alícuotas vigentes para la fecha del hecho generador
            seleccionada.
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
        <Stack
          direction="row"
          spacing={1}
          sx={{ mt: 2, justifyContent: "flex-end" }}
        >
          <Button variant="outlined" onClick={limpiar} disabled={calculando}>
            Limpiar
          </Button>
          <Button
            variant="contained"
            startIcon={
              calculando ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <CalculateOutlinedIcon />
              )
            }
            onClick={() => void simular()}
            disabled={
              calculando ||
              cargandoTipos ||
              cargandoAlicuotas ||
              !alicuotasVigentes.length
            }
          >
            {calculando ? "Calculando…" : "Calcular simulación"}
          </Button>
        </Stack>
      </Paper>

      {simulacion && (
        <Card
          variant="outlined"
          sx={{ borderRadius: 2, borderColor: "primary.main" }}
        >
          <CardContent>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              sx={{
                justifyContent: "space-between",
                alignItems: { sm: "center" },
                gap: 1,
              }}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Resultado estimado
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {alicuotaElegida?.parentesco} ·{" "}
                  {Number(simulacion.alicuota_aplicada).toFixed(4)} % ·{" "}
                  {tipoContribuyente === "NATURAL"
                    ? "Natural / empresa unipersonal"
                    : "Jurídica"}
                </Typography>
              </Box>
              <Typography
                variant="h4"
                color="primary.main"
                sx={{ fontWeight: 800 }}
              >
                Bs {formatoBs(simulacion.total_pagar)}
              </Typography>
            </Stack>
            <Paper
              variant="outlined"
              sx={{ mt: 2, overflow: "hidden", borderRadius: 1.5 }}
            >
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr auto", sm: "1.3fr 1fr" },
                  gap: 1,
                  px: 1.5,
                  py: 1,
                  bgcolor: "action.hover",
                }}
              >
                <Typography sx={{ fontWeight: 700 }}>
                  Detalle de la simulación
                </Typography>
                <Typography sx={{ fontWeight: 700, textAlign: "right" }}>
                  Importe / dato
                </Typography>
              </Box>
              {filasResultado.map(([etiqueta, valor]) => (
                <Box
                  key={etiqueta}
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr auto", sm: "1.3fr 1fr" },
                    gap: 1,
                    px: 1.5,
                    py: 0.9,
                    borderTop: 1,
                    borderColor: "divider",
                  }}
                >
                  <Typography variant="body2">{etiqueta}</Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      textAlign: "right",
                      fontWeight: 600,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {valor}
                  </Typography>
                </Box>
              ))}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  gap: 1,
                  px: 1.5,
                  py: 1.25,
                  borderTop: 2,
                  borderColor: "primary.main",
                  bgcolor: "action.hover",
                }}
              >
                <Typography sx={{ fontWeight: 800 }}>
                  Total a pagar estimado{" "}
                  {simulacion.recargos_pendientes
                    ? "(provisional, sin recargos)"
                    : ""}
                </Typography>
                <Typography
                  sx={{
                    fontWeight: 800,
                    fontSize: "1.25rem",
                    color: "primary.main",
                  }}
                >
                  Bs {formatoBs(simulacion.total_pagar)}
                </Typography>
              </Box>
            </Paper>
            <Alert
              severity={simulacion.recargos_pendientes ? "warning" : "info"}
              sx={{ mt: 2 }}
            >
              {String(
                simulacion.parametros_aplicados.advertencia ??
                  "El resultado es referencial y no constituye una liquidación ni acredita un pago.",
              )}
            </Alert>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}

function Dato({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: "block" }}
      >
        {label}
      </Typography>
      <Typography sx={{ fontWeight: 600 }}>{value}</Typography>
    </Box>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import { useToast } from "@/common/components/ToastProvider";
import {
  generarLiquidacionVutActionTA,
  calcularSwitchArancelActionTA,
  tieneConfiguracionArancelActionTA,
} from "../acciones";
import type {
  AtencionVut,
  ConceptoLiquidacionVut,
  LiquidacionVut,
  LineaLiquidacionVut,
} from "../tipos";

const PASOS = [
  "Solicitud y persona",
  "Documentos",
  "Liquidación",
  "Pago",
  "Finalización",
];

interface LineaEdicion extends LineaLiquidacionVut {
  clave: string;
  esConceptoAgregado?: boolean;
}

function moneda(valor: number | string) {
  return new Intl.NumberFormat("es-BO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(valor) || 0);
}

function fechaVisible(valor: string) {
  const fecha = new Date(`${valor.slice(0, 10)}T12:00:00`);
  return Number.isNaN(fecha.getTime())
    ? valor
    : fecha.toLocaleDateString("es-BO");
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <Box>
      <Typography variant="overline" color="text.secondary">
        {etiqueta}
      </Typography>
      <Typography sx={{ fontWeight: 600, lineHeight: 1.3 }}>{valor}</Typography>
    </Box>
  );
}

function crearLineasIniciales(
  liquidacion: LiquidacionVut | null,
  atencion: AtencionVut,
): LineaEdicion[] {
  if (liquidacion) {
    return liquidacion.detalles.map((detalle, indice) => ({
      ...detalle,
      clave: detalle.id ?? `guardada-${indice}`,
      codigo_certificado: detalle.codigo_certificado ?? "",
      esConceptoAgregado: detalle.arancel_detalle_id !== atencion.servicio.id,
    }));
  }
  const precioServicio = Number(atencion.servicio.tarifa?.monto ?? 0);

  return [
    {
      clave: `servicio-${atencion.servicio.id}`,
      arancel_detalle_id: atencion.servicio.id,
      nro_arancel: atencion.servicio.nro_arancel,
      descripcion: atencion.servicio.descripcion,
      cantidad: 1,
      precio_unitario: precioServicio,
      monto_base: null,
      codigo_certificado: "",
      esConceptoAgregado: false,
    },
  ];
}

export function LiquidacionAtencionVut({
  atencion,
  liquidacionInicial,
  conceptos,
}: {
  atencion: AtencionVut;
  liquidacionInicial: LiquidacionVut | null;
  conceptos: ConceptoLiquidacionVut[];
}) {
  const toast = useToast();
  const consultaIngreso = `?ingreso=${encodeURIComponent(atencion.ingreso_tramite_id)}`;

  const [liquidacion, setLiquidacion] = useState(liquidacionInicial);
  const [lineas, setLineas] = useState(() =>
    crearLineasIniciales(liquidacionInicial, atencion),
  );
  const [arancelSeleccionado, setArancelSeleccionado] = useState("");
  const [cantidadNueva, setCantidadNueva] = useState(1);
  const [generando, setGenerando] = useState(false);
  const [confirmacionAbierta, setConfirmacionAbierta] = useState(false);
  const [impresionAbierta, setImpresionAbierta] = useState(false);
  const [error, setError] = useState("");
  const [configuracionesCalculo, setConfiguracionesCalculo] = useState<
    Record<string, "CONSULTANDO" | "SI" | "NO" | "ERROR">
  >({});
  const [metaCalculo, setMetaCalculo] = useState<
    Record<
      string,
      {
        tipo_calculo?: string;
        campo_input?: string;
        etiqueta_campo?: string;
        valor_referencia?: number;
      }
    >
  >({});
  const [calculosCompletos, setCalculosCompletos] = useState<
    Record<string, boolean>
  >({});
  const [calculandoId, setCalculandoId] = useState<string | null>(null);
  const [consultandoConcepto, setConsultandoConcepto] = useState(false);
  const [intentoGenerar, setIntentoGenerar] = useState(false);

  useEffect(() => {
    if (liquidacion || !atencion.servicio.id) return;
    let vigente = true;
    setConfiguracionesCalculo((actuales) => ({
      ...actuales,
      [atencion.servicio.id]: "CONSULTANDO",
    }));
    void tieneConfiguracionArancelActionTA(atencion.servicio.id)
      .then((resultado) => {
        if (!vigente) return;
        if (!resultado.ok) {
          setConfiguracionesCalculo((actuales) => ({
            ...actuales,
            [atencion.servicio.id]: "ERROR",
          }));
          toast.error(resultado.mensaje);
          return;
        }
        const permiteCalculo = resultado.datos.permite_calculo;
        setConfiguracionesCalculo((actuales) => ({
          ...actuales,
          [atencion.servicio.id]: permiteCalculo ? "SI" : "NO",
        }));
        if (permiteCalculo) {
          setMetaCalculo((actuales) => ({
            ...actuales,
            [atencion.servicio.id]: {
              tipo_calculo: resultado.datos.tipo_calculo,
              campo_input: resultado.datos.campo_input,
              etiqueta_campo: resultado.datos.etiqueta_campo,
              valor_referencia: resultado.datos.valor_referencia,
            },
          }));
          setLineas((actuales) =>
            actuales.map((linea) =>
              linea.arancel_detalle_id === atencion.servicio.id
                ? { ...linea, monto_base: "", precio_unitario: 0 }
                : linea,
            ),
          );
        }
      })
      .catch(() => {
        if (!vigente) return;
        setConfiguracionesCalculo((actuales) => ({
          ...actuales,
          [atencion.servicio.id]: "ERROR",
        }));
        toast.error(
          "No se pudo verificar si el arancel tiene configuración de cálculo.",
        );
      });
    return () => {
      vigente = false;
    };
  }, [atencion.servicio.id, liquidacion, toast]);

  const puedeGenerar =
    atencion.requisitos.length > 0 &&
    atencion.requisitos.every(
      (requisito) => requisito.estado_revision === "VERIFICADO",
    );
  const conceptoActual = atencion.servicio;
  const total = useMemo(
    () =>
      lineas.reduce(
        (suma, linea) =>
          suma + Number(linea.precio_unitario) * (Number(linea.cantidad) || 0),
        0,
      ),
    [lineas],
  );
  const totalUnidades = useMemo(
    () =>
      lineas.reduce((suma, linea) => suma + (Number(linea.cantidad) || 0), 0),
    [lineas],
  );
  const faltanConfiguraciones =
    !liquidacion &&
    lineas.some((linea) => {
      const estado = configuracionesCalculo[linea.arancel_detalle_id];
      return (
        estado === undefined || estado === "CONSULTANDO" || estado === "ERROR"
      );
    });
  const faltaCalcular =
    !liquidacion &&
    lineas.some(
      (linea) =>
        configuracionesCalculo[linea.arancel_detalle_id] === "SI" &&
        !calculosCompletos[linea.clave],
    );
  const hayConceptosCalculables = lineas.some((linea) =>
    ["SI", "CONSULTANDO", "ERROR"].includes(
      configuracionesCalculo[linea.arancel_detalle_id] ?? "",
    ),
  );
  const faltanCertificados = lineas.some(
    (linea) =>
      linea.esConceptoAgregado && !(linea.codigo_certificado ?? "").trim(),
  );
  const hayMontoBaseGuardado = lineas.some((linea) => {
    const valor = Number(linea.monto_base ?? 0);
    return Number.isFinite(valor) && valor > 0;
  });
  const mostrarColumnaMontoBase =
    lineas.some((linea) => {
      const meta = metaCalculo[linea.arancel_detalle_id];
      return Boolean(meta?.campo_input) || meta?.valor_referencia !== undefined;
    }) || hayMontoBaseGuardado;

  const etiquetaMontoBase =
    lineas
      .map((l) => metaCalculo[l.arancel_detalle_id])
      .find((m) => m?.campo_input)?.etiqueta_campo ?? "Monto base";

  const requisitosPendientes = atencion.requisitos.filter(
    (requisito) => requisito.estado_revision !== "VERIFICADO",
  ).length;
  const bloqueosLiquidacion: string[] = [];
  if (!liquidacion) {
    if (!puedeGenerar) {
      bloqueosLiquidacion.push(
        atencion.requisitos.length === 0
          ? "El trámite no tiene requisitos registrados."
          : `Quedan ${requisitosPendientes} requisito(s) por verificar.`,
      );
    }
    if (!lineas.length) {
      bloqueosLiquidacion.push(
        "Agregue al menos un concepto a la liquidación.",
      );
    }
    if (!conceptos.length) {
      bloqueosLiquidacion.push(
        "El arancel no tiene conceptos con tarifa vigente para agregar.",
      );
    }
    if (faltanConfiguraciones) {
      bloqueosLiquidacion.push(
        "Espere la verificación de la configuración de cálculo.",
      );
    }
    if (faltaCalcular) {
      bloqueosLiquidacion.push(
        "Calcule el importe de los aranceles que lo requieren.",
      );
    }
    if (faltanCertificados) {
      bloqueosLiquidacion.push(
        "Anote el número de certificado de cada concepto agregado.",
      );
    }
  }

  async function agregarConcepto() {
    const concepto = conceptos.find(
      (item) => item.arancel_detalle_id === arancelSeleccionado,
    );
    if (!concepto) {
      toast.error("Seleccione un arancel con tarifa vigente.");
      return;
    }
    if (
      lineas.some(
        (linea) => linea.arancel_detalle_id === concepto.arancel_detalle_id,
      )
    ) {
      toast.error(
        "Ese arancel ya está en la liquidación. Aumente la cantidad de su fila.",
      );
      return;
    }
    if (!Number.isInteger(cantidadNueva) || cantidadNueva < 1) {
      toast.error("La cantidad debe ser un número entero mayor a cero.");
      return;
    }
    setConsultandoConcepto(true);
    let configuracion: Awaited<
      ReturnType<typeof tieneConfiguracionArancelActionTA>
    >;
    try {
      configuracion = await tieneConfiguracionArancelActionTA(
        concepto.arancel_detalle_id,
      );
    } catch {
      toast.error(
        "No se pudo verificar la configuración de cálculo del arancel.",
      );
      setConsultandoConcepto(false);
      return;
    }
    setConsultandoConcepto(false);
    if (!configuracion.ok) {
      toast.error(configuracion.mensaje);
      return;
    }
    const permiteCalculo = configuracion.datos.permite_calculo;
    const clave = `nuevo-${Date.now()}-${lineas.length}`;
    const precioSinCalculo = Number(concepto.tarifa?.monto ?? 0);

    setConfiguracionesCalculo((actuales) => ({
      ...actuales,
      [concepto.arancel_detalle_id]: permiteCalculo ? "SI" : "NO",
    }));
    if (permiteCalculo) {
      setMetaCalculo((actuales) => ({
        ...actuales,
        [concepto.arancel_detalle_id]: {
          tipo_calculo: configuracion.datos.tipo_calculo,
          campo_input: configuracion.datos.campo_input,
          etiqueta_campo: configuracion.datos.etiqueta_campo,
          valor_referencia: configuracion.datos.valor_referencia,
        },
      }));
    }
    setCalculosCompletos((actuales) => ({
      ...actuales,
      [clave]: !permiteCalculo,
    }));
    setLineas((actuales) => [
      ...actuales,
      {
        clave,
        arancel_detalle_id: concepto.arancel_detalle_id,
        nro_arancel: concepto.nro_arancel,
        descripcion: concepto.descripcion,
        cantidad: cantidadNueva,
        monto_base: permiteCalculo ? "" : null,
        precio_unitario: permiteCalculo ? 0 : precioSinCalculo,
        codigo_certificado: "",
        esConceptoAgregado: true,
      },
    ]);
    setArancelSeleccionado("");
    setCantidadNueva(1);
  }

  async function calcularLinea(linea: LineaEdicion) {
    const meta = metaCalculo[linea.arancel_detalle_id];
    const requiereInput = Boolean(meta?.campo_input);

    let input: Record<string, unknown> = {};

    if (requiereInput) {
      const base = Number(linea.monto_base);
      if (linea.monto_base === "" || !Number.isFinite(base) || base < 0) {
        toast.error(
          `Ingrese un valor válido en "${meta?.etiqueta_campo ?? "el campo base"}".`,
        );
        return;
      }
      input = { [meta!.campo_input!]: base };
    }

    setCalculandoId(linea.clave);

    let resultado: Awaited<ReturnType<typeof calcularSwitchArancelActionTA>>;
    try {
      resultado = await calcularSwitchArancelActionTA({
        arancel_detalle_id: linea.arancel_detalle_id,
        input,
      });
    } catch {
      setCalculandoId(null);
      setCalculosCompletos((actuales) => ({
        ...actuales,
        [linea.clave]: false,
      }));
      toast.error("No se pudo calcular el importe. Intente nuevamente.");
      return;
    }

    setCalculandoId(null);

    if (!resultado.ok) {
      setCalculosCompletos((actuales) => ({
        ...actuales,
        [linea.clave]: false,
      }));
      toast.error(resultado.mensaje);
      return;
    }

    setLineas((actuales) =>
      actuales.map((item) =>
        item.clave === linea.clave
          ? { ...item, precio_unitario: resultado.datos.monto_a_pagar }
          : item,
      ),
    );
    setCalculosCompletos((actuales) => ({ ...actuales, [linea.clave]: true }));
    toast.success(
      `Importe calculado: Bs ${moneda(resultado.datos.monto_a_pagar)} por unidad.`,
    );
  }

  function cambiarMontoBase(clave: string, valor: string) {
    setLineas((actuales) =>
      actuales.map((linea) =>
        linea.clave === clave
          ? { ...linea, monto_base: valor, precio_unitario: 0 }
          : linea,
      ),
    );
    setCalculosCompletos((actuales) => ({ ...actuales, [clave]: false }));
  }

  function cambiarCantidad(clave: string, cantidad: number) {
    setLineas((actuales) =>
      actuales.map((linea) =>
        linea.clave === clave ? { ...linea, cantidad } : linea,
      ),
    );
  }

  function cambiarCodigoCertificado(clave: string, valor: string) {
    setLineas((actuales) =>
      actuales.map((linea) =>
        linea.clave === clave ? { ...linea, codigo_certificado: valor } : linea,
      ),
    );
  }

  async function generar() {
    if (faltanCertificados) {
      setIntentoGenerar(true);
      toast.error(
        "Anote el número de certificado de cada concepto agregado antes de generar la liquidación.",
      );
      return;
    }
    setGenerando(true);
    setError("");
    const resultado = await generarLiquidacionVutActionTA(
      atencion.ingreso_tramite_id,
      lineas.map(
        ({
          arancel_detalle_id,
          cantidad,
          monto_base,
          precio_unitario,
          codigo_certificado,
          esConceptoAgregado,
        }) => ({
          arancel_detalle_id,
          cantidad: Number(cantidad),
          monto_base: Number(monto_base ?? 0),
          precio_unitario: Number(precio_unitario),
          sub_total:
            Math.round(Number(precio_unitario) * Number(cantidad) * 100) / 100,
          codigo_certificado: esConceptoAgregado
            ? codigo_certificado?.trim() || null
            : null,
        }),
      ),
    );
    setGenerando(false);
    setConfirmacionAbierta(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      toast.error(resultado.mensaje);
      return;
    }
    setLiquidacion(resultado.liquidacion);
    setIntentoGenerar(false);
    setLineas(
      resultado.liquidacion.detalles.map((detalle, indice) => ({
        ...detalle,
        clave: detalle.id ?? `liquidada-${indice}`,
        codigo_certificado: detalle.codigo_certificado ?? "",
        esConceptoAgregado: detalle.arancel_detalle_id !== atencion.servicio.id,
      })),
    );
    toast.success(resultado.mensaje);
  }

  function solicitarGeneracion() {
    if (!puedeGenerar) {
      toast.error(
        "Complete y verifique todos los requisitos antes de continuar.",
      );
      return;
    }
    if (
      !lineas.length ||
      lineas.some(
        (linea) =>
          !Number.isInteger(Number(linea.cantidad)) ||
          Number(linea.cantidad) < 1,
      )
    ) {
      toast.error(
        "Agregue conceptos y verifique que cada cantidad sea válida.",
      );
      return;
    }
    if (faltanConfiguraciones) {
      toast.error(
        "Espere a que se verifique la configuración de cálculo de cada arancel.",
      );
      return;
    }
    if (faltaCalcular) {
      toast.error(
        "Calcule el importe de cada arancel que tenga configuración antes de generar la liquidación.",
      );
      return;
    }
    if (faltanCertificados) {
      setIntentoGenerar(true);
      toast.error(
        "Anote el número de certificado de cada concepto agregado antes de generar la liquidación.",
      );
      return;
    }
    setIntentoGenerar(false);
    setConfirmacionAbierta(true);
  }

  const fechaRecepcion = fechaVisible(atencion.tramite.fecha_ingreso);
  const configuracionServicio = configuracionesCalculo[atencion.servicio.id];
  const lineaServicio = lineas.find(
    (linea) => linea.arancel_detalle_id === atencion.servicio.id,
  );

  return (
    <>
      <Box
        sx={{
          width: "100%",
          minWidth: 0,
          mx: "auto",
        }}
      >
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
            activeStep={2}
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
              {atencion.servicio.nro_arancel} · {atencion.servicio.descripcion}{" "}
              · Recepción {fechaRecepcion}
            </Typography>
          </Box>

          <Button
            component={Link}
            href={`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}${consultaIngreso}`}
            size="small"
            startIcon={<ArrowBackOutlinedIcon />}
            sx={{
              textTransform: "none",
              alignSelf: { xs: "flex-start", sm: "center" },
            }}
          >
            Ver documentos
          </Button>
        </Stack>

        <Paper
          variant="outlined"
          sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2, mb: 2 }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            sx={{
              justifyContent: "space-between",
              alignItems: { sm: "center" },
              gap: 1,
              mb: 2,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: 16 }}>
              Arancel de la atención
            </Typography>
            <Chip
              size="small"
              label={
                liquidacion ? liquidacion.estado_liquidacion : "Por generar"
              }
              color={liquidacion ? "success" : "warning"}
              sx={{ fontWeight: 700 }}
            />
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr 1fr",
                sm: "repeat(4, minmax(0, 1fr))",
              },
              gap: 2,
            }}
          >
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", fontSize: 12, fontWeight: 700 }}
              >
                ARANCEL GENERAL
              </Typography>
              <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
                {conceptoActual?.arancel_general || "—"}
              </Typography>
            </Box>
            <Box sx={{ gridColumn: { xs: "1 / -1", sm: "auto" } }}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", fontSize: 12, fontWeight: 700 }}
              >
                ARANCEL DETALLADO
              </Typography>
              <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
                {atencion.servicio.nro_arancel} ·{" "}
                {atencion.servicio.descripcion}
              </Typography>
            </Box>
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", fontSize: 12, fontWeight: 700 }}
              >
                {configuracionServicio === "SI"
                  ? "CÁLCULO POR UNIDAD"
                  : "TARIFA POR UNIDAD"}
              </Typography>
              <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
                {configuracionServicio === "CONSULTANDO"
                  ? "Verificando…"
                  : configuracionServicio === "SI"
                    ? calculosCompletos[lineaServicio?.clave ?? ""]
                      ? `Bs ${moneda(lineaServicio?.precio_unitario ?? 0)} / Servicio`
                      : `Ingrese ${metaCalculo[atencion.servicio.id]?.etiqueta_campo ?? "el valor"} para calcular`
                    : `Bs ${moneda(atencion.servicio.tarifa?.monto ?? 0)} / Servicio`}
              </Typography>
            </Box>
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", fontSize: 12, fontWeight: 700 }}
              >
                FECHA DE RECEPCIÓN
              </Typography>
              <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
                {fechaRecepcion}
              </Typography>
            </Box>
          </Box>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mt: 2 }}
          >
            La liquidación aplica las tarifas vigentes. El importe calculado no
            acredita el pago.
          </Typography>
        </Paper>

        <Paper
          variant="outlined"
          sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2, mb: 2 }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            sx={{
              justifyContent: "space-between",
              alignItems: { sm: "center" },
              gap: 1,
              mb: 2,
            }}
          >
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, fontSize: 16 }}>
                Conceptos de la liquidación
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Agregue aranceles, ingrese la base si aplica y anote el
                certificado.
              </Typography>
            </Box>
            <Chip
              size="small"
              label={liquidacion ? liquidacion.nro_liquidacion : "Borrador"}
              color={liquidacion ? "success" : "warning"}
              sx={{ fontWeight: 700 }}
            />
          </Stack>

          {error ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          ) : null}
          {bloqueosLiquidacion.length > 0 ? (
            <Alert
              severity="warning"
              id="bloqueos-liquidacion"
              sx={{ mb: 2, alignItems: "flex-start" }}
            >
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>
                Para generar la liquidación todavía falta:
              </Typography>
              <Box component="ul" sx={{ m: 0, pl: 2.25 }}>
                {bloqueosLiquidacion.map((bloqueo) => (
                  <Typography component="li" variant="body2" key={bloqueo}>
                    {bloqueo}
                  </Typography>
                ))}
              </Box>
              {!puedeGenerar ? (
                <Button
                  component={Link}
                  href={`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}${consultaIngreso}`}
                  size="small"
                  sx={{ mt: 0.5, px: 0 }}
                >
                  Revisar requisitos en Documentos
                </Button>
              ) : null}
            </Alert>
          ) : null}

          {!liquidacion ? (
            <Paper
              variant="outlined"
              sx={{
                p: 1.5,
                borderRadius: 2,
                bgcolor: "grey.50",
                borderColor: "divider",
                mb: 2,
              }}
            >
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "minmax(0, 1fr) minmax(140px, .5fr) auto",
                  },
                  gap: 1.5,
                  alignItems: "end",
                }}
              >
                <Autocomplete<ConceptoLiquidacionVut>
                  fullWidth
                  options={conceptos}
                  value={
                    conceptos.find(
                      (concepto) =>
                        concepto.arancel_detalle_id === arancelSeleccionado,
                    ) ?? null
                  }
                  onChange={(_, nuevoConcepto) => {
                    setArancelSeleccionado(
                      nuevoConcepto?.arancel_detalle_id ?? "",
                    );
                  }}
                  getOptionLabel={(concepto) =>
                    `${concepto.nro_arancel} · ${concepto.descripcion}`
                  }
                  isOptionEqualToValue={(option, value) =>
                    option.arancel_detalle_id === value.arancel_detalle_id
                  }
                  getOptionDisabled={(concepto) =>
                    lineas.some(
                      (linea) =>
                        linea.arancel_detalle_id ===
                        concepto.arancel_detalle_id,
                    )
                  }
                  filterOptions={(opciones, { inputValue }) => {
                    const busqueda = inputValue.trim().toLowerCase();

                    if (!busqueda) return opciones;

                    return opciones.filter((concepto) =>
                      [
                        concepto.nro_arancel,
                        concepto.descripcion,
                        concepto.arancel_general,
                      ].some((campo) =>
                        String(campo ?? "")
                          .toLowerCase()
                          .includes(busqueda),
                      ),
                    );
                  }}
                  noOptionsText="No se encontraron aranceles."
                  slotProps={{
                    listbox: {
                      sx: {
                        maxHeight: 320,
                        overflowY: "auto",
                        p: 0,
                      },
                    },
                  }}
                  renderOption={(props, concepto) => (
                    <Box
                      component="li"
                      {...props}
                      key={concepto.arancel_detalle_id}
                      sx={{
                        py: 1.2,
                        px: 1.5,
                        borderBottom: "1px solid",
                        borderColor: "divider",
                        "&:last-child": {
                          borderBottom: 0,
                        },
                      }}
                    >
                      <Box sx={{ width: "100%", minWidth: 0 }}>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 1,
                          }}
                        >
                          <Box
                            component="span"
                            sx={{
                              fontSize: 14,
                              fontWeight: 700,
                              color: "primary.main",
                            }}
                          >
                            {`N.º ${concepto.nro_arancel}`}
                          </Box>
                          <Chip
                            size="small"
                            label={`Bs ${moneda(concepto.tarifa?.monto ?? 0)}`}
                            color="success"
                            variant="outlined"
                            sx={{ fontWeight: 700, flexShrink: 0 }}
                          />
                        </Box>

                        <Typography
                          variant="body2"
                          sx={{
                            mt: 0.5,
                            whiteSpace: "normal",
                            lineHeight: 1.4,
                          }}
                        >
                          {concepto.descripcion}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "block", mt: 0.3 }}
                        >
                          {concepto.arancel_general}
                        </Typography>
                      </Box>
                    </Box>
                  )}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      size="small"
                      label="Buscar concepto o arancel"
                      placeholder="Ej. 001, certificado, legalización..."
                    />
                  )}
                />

                <TextField
                  fullWidth
                  size="small"
                  label="Cantidad"
                  type="number"
                  slotProps={{ htmlInput: { min: 1, max: 100000, step: 1 } }}
                  value={cantidadNueva}
                  onChange={(event) =>
                    setCantidadNueva(
                      event.target.value === ""
                        ? ("" as unknown as number)
                        : Number(event.target.value),
                    )
                  }
                />
                <Button
                  variant="outlined"
                  startIcon={<AddOutlinedIcon />}
                  onClick={() => void agregarConcepto()}
                  disabled={!conceptos.length || consultandoConcepto}
                  sx={{ textTransform: "none", whiteSpace: "nowrap" }}
                >
                  {consultandoConcepto ? "Verificando…" : "Agregar"}
                </Button>
              </Box>
            </Paper>
          ) : null}

          {lineas.length ? (
            <TableContainer
              sx={{
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Table size="small" aria-label="Conceptos de la liquidación">
                <TableHead>
                  <TableRow sx={{ bgcolor: "grey.50" }}>
                    <TableCell sx={{ fontWeight: 700 }}>Concepto</TableCell>
                    <TableCell sx={{ minWidth: 110, fontWeight: 700 }}>
                      Cantidad
                    </TableCell>
                    <TableCell sx={{ minWidth: 200, fontWeight: 700 }}>
                      Nro. certificado(s)
                    </TableCell>
                    {mostrarColumnaMontoBase ? (
                      <TableCell sx={{ minWidth: 210, fontWeight: 700 }}>
                        {etiquetaMontoBase}
                      </TableCell>
                    ) : null}
                    <TableCell sx={{ fontWeight: 700 }}>Precio</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Subtotal</TableCell>
                    {hayConceptosCalculables && !liquidacion ? (
                      <TableCell sx={{ fontWeight: 700 }}>Calcular</TableCell>
                    ) : null}
                    {!liquidacion ? (
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        Acciones
                      </TableCell>
                    ) : null}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {lineas.map((linea) => {
                    const certificadoVacio =
                      linea.esConceptoAgregado &&
                      !(linea.codigo_certificado ?? "").trim();
                    const mostrarErrorCertificado =
                      intentoGenerar && certificadoVacio;
                    const meta = metaCalculo[linea.arancel_detalle_id];
                    return (
                      <TableRow key={linea.clave} hover>
                        <TableCell>
                          <Typography sx={{ fontWeight: 600, fontSize: 13 }}>
                            {linea.descripcion}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {liquidacion ? (
                            <Typography sx={{ fontSize: 13 }}>
                              {linea.cantidad}
                            </Typography>
                          ) : (
                            <TextField
                              size="small"
                              type="number"
                              slotProps={{
                                htmlInput: { min: 1, max: 100000, step: 1 },
                              }}
                              value={linea.cantidad}
                              onChange={(event) => {
                                const valor = event.target.value;
                                if (valor === "") {
                                  setLineas((actuales) =>
                                    actuales.map((item) =>
                                      item.clave === linea.clave
                                        ? {
                                            ...item,
                                            cantidad: "" as unknown as number,
                                          }
                                        : item,
                                    ),
                                  );
                                  return;
                                }

                                cambiarCantidad(linea.clave, Number(valor));
                              }}
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          {linea.esConceptoAgregado ? (
                            liquidacion ? (
                              <Typography sx={{ fontSize: 13 }}>
                                {linea.codigo_certificado || "—"}
                              </Typography>
                            ) : (
                              <TextField
                                size="small"
                                fullWidth
                                required
                                error={mostrarErrorCertificado}
                                placeholder={
                                  Number(linea.cantidad) > 1
                                    ? "Ej: 10000-10010"
                                    : "Ej: 10000"
                                }
                                value={linea.codigo_certificado ?? ""}
                                onChange={(event) =>
                                  cambiarCodigoCertificado(
                                    linea.clave,
                                    event.target.value,
                                  )
                                }
                                helperText={
                                  mostrarErrorCertificado
                                    ? "Obligatorio"
                                    : undefined
                                }
                              />
                            )
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              —
                            </Typography>
                          )}
                        </TableCell>
                        {mostrarColumnaMontoBase ? (
                          <TableCell>
                            {(() => {
                              const base = Number(linea.monto_base ?? 0);
                              const tieneBase =
                                Number.isFinite(base) && base > 0;

                              if (liquidacion) {
                                return (
                                  <Typography sx={{ fontSize: 13 }}>
                                    {tieneBase ? `Bs ${moneda(base)}` : "—"}
                                  </Typography>
                                );
                              }

                              if (
                                configuracionesCalculo[
                                  linea.arancel_detalle_id
                                ] === "SI"
                              ) {
                                if (meta?.campo_input) {
                                  return (
                                    <TextField
                                      size="small"
                                      type="number"
                                      placeholder={
                                        meta.etiqueta_campo ?? "Monto base"
                                      }
                                      slotProps={{
                                        htmlInput: { min: 0, step: 0.01 },
                                      }}
                                      value={linea.monto_base ?? ""}
                                      disabled={calculandoId === linea.clave}
                                      onChange={(event) =>
                                        cambiarMontoBase(
                                          linea.clave,
                                          event.target.value,
                                        )
                                      }
                                    />
                                  );
                                }

                                if (meta?.valor_referencia !== undefined) {
                                  return (
                                    <Typography sx={{ fontSize: 13 }}>
                                      Bs {moneda(meta.valor_referencia)}
                                    </Typography>
                                  );
                                }

                                return (
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    —
                                  </Typography>
                                );
                              }

                              if (
                                configuracionesCalculo[
                                  linea.arancel_detalle_id
                                ] === "CONSULTANDO"
                              ) {
                                return "Verificando…";
                              }

                              return "—";
                            })()}
                          </TableCell>
                        ) : null}
                        <TableCell>
                          <Typography sx={{ fontSize: 13 }}>
                            Bs {moneda(linea.precio_unitario)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                            Bs{" "}
                            {moneda(
                              Number(linea.precio_unitario) *
                                Number(linea.cantidad),
                            )}
                          </Typography>
                        </TableCell>
                        {hayConceptosCalculables && !liquidacion ? (
                          <TableCell>
                            {configuracionesCalculo[
                              linea.arancel_detalle_id
                            ] === "SI" ? (
                              (() => {
                                const requiereInput = Boolean(
                                  meta?.campo_input,
                                );
                                const puedeCalcular =
                                  !requiereInput ||
                                  String(linea.monto_base ?? "").trim() !== "";
                                return (
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    onClick={() => void calcularLinea(linea)}
                                    disabled={
                                      calculandoId !== null || !puedeCalcular
                                    }
                                    sx={{ textTransform: "none" }}
                                  >
                                    {calculandoId === linea.clave
                                      ? "Calculando…"
                                      : calculosCompletos[linea.clave]
                                        ? "Recalcular"
                                        : "Calcular"}
                                  </Button>
                                );
                              })()
                            ) : configuracionesCalculo[
                                linea.arancel_detalle_id
                              ] === "CONSULTANDO" ? (
                              "—"
                            ) : (
                              <Chip
                                size="small"
                                label="Tarifa"
                                variant="outlined"
                              />
                            )}
                          </TableCell>
                        ) : null}
                        {!liquidacion ? (
                          <TableCell align="right">
                            <Button
                              color="inherit"
                              size="small"
                              onClick={() =>
                                setLineas((actuales) =>
                                  actuales.filter(
                                    (item) => item.clave !== linea.clave,
                                  ),
                                )
                              }
                              disabled={!linea.esConceptoAgregado}
                              sx={{ textTransform: "none" }}
                            >
                              Quitar
                            </Button>
                          </TableCell>
                        ) : null}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Alert severity="info">
              Agregue al menos un arancel para preparar la liquidación.
            </Alert>
          )}

          <Box
            sx={{
              mt: 2,
              p: { xs: 1.5, sm: 2 },
              borderRadius: 2,
              bgcolor: "primary.light",
              border: "1px solid",
              borderColor: "primary.main",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  textTransform: "uppercase",
                  fontWeight: 700,
                  letterSpacing: 0.4,
                  fontSize: 12,
                }}
              >
                Total de la liquidación
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {lineas.length} concepto(s) · {totalUnidades} unidad(es)
              </Typography>
            </Box>
            <Typography
              variant="h4"
              sx={{ fontWeight: 800, color: "primary.main" }}
            >
              Bs {moneda(liquidacion?.monto_total ?? total)}
            </Typography>
          </Box>
        </Paper>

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
              href={`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}${consultaIngreso}`}
              color="inherit"
              size="small"
              startIcon={<ArrowBackOutlinedIcon />}
              sx={{ textTransform: "none" }}
            >
              Volver a documentos
            </Button>

            <Stack
              direction="row"
              spacing={1}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              {liquidacion ? (
                <>
                  <Button
                    variant="outlined"
                    onClick={() => setImpresionAbierta(true)}
                    startIcon={<PrintOutlinedIcon />}
                    sx={{
                      textTransform: "none",
                      flex: { xs: 1, sm: "initial" },
                    }}
                  >
                    Imprimir
                  </Button>
                  <Button
                    component={Link}
                    href={`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}/pago${consultaIngreso}`}
                    variant="contained"
                    endIcon={<ArrowForwardOutlinedIcon />}
                    sx={{
                      textTransform: "none",
                      fontWeight: 700,
                      flex: { xs: 1, sm: "initial" },
                    }}
                  >
                    Continuar al pago
                  </Button>
                </>
              ) : (
                <Button
                  variant="contained"
                  onClick={solicitarGeneracion}
                  disabled={
                    !puedeGenerar ||
                    generando ||
                    !lineas.length ||
                    faltanConfiguraciones ||
                    faltaCalcular
                  }
                  aria-describedby={
                    bloqueosLiquidacion.length > 0
                      ? "bloqueos-liquidacion"
                      : undefined
                  }
                  startIcon={<ReceiptLongOutlinedIcon />}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    flex: { xs: 1, sm: "initial" },
                  }}
                >
                  Generar liquidación
                </Button>
              )}
            </Stack>
          </Stack>
        </Paper>
      </Box>

      <Dialog
        open={impresionAbierta}
        onClose={() => setImpresionAbierta(false)}
        fullWidth
        maxWidth="lg"
        slotProps={{ paper: { sx: { height: { xs: "92vh", md: "90vh" } } } }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          Vista previa de liquidación
          <IconButton
            aria-label="Cerrar vista previa"
            onClick={() => setImpresionAbierta(false)}
          >
            <CloseOutlinedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0, overflow: "hidden" }}>
          <Box
            component="iframe"
            title="Vista previa de liquidación"
            src={`/api/tramite-vut/ingresos/${encodeURIComponent(atencion.ingreso_tramite_id)}/liquidacion/impresion`}
            sx={{
              width: "100%",
              height: "100%",
              minHeight: 500,
              border: 0,
              display: "block",
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={confirmacionAbierta}
        onClose={() => setConfirmacionAbierta(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Confirmar liquidación</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ pt: 0.5 }}>
            <Typography>
              Revise estos datos. Al confirmar, se registrará la liquidación y
              se abrirá la proforma para imprimir.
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
                Total a pagar
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  color: "primary.main",
                  fontWeight: 800,
                  lineHeight: 1.2,
                }}
              >
                Bs {moneda(total)}
              </Typography>
            </Paper>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 1.5,
              }}
            >
              <Dato
                etiqueta="Nro. de trámite"
                valor={atencion.tramite.nro_tramite}
              />
              <Dato etiqueta="Fecha de recepción" valor={fechaRecepcion} />
              <Dato
                etiqueta="Cantidad total adquirida"
                valor={String(totalUnidades)}
              />
              <Dato
                etiqueta="Conceptos (filas)"
                valor={String(lineas.length)}
              />
            </Box>
            <Alert severity="info">
              Después de confirmar, los conceptos no podrán editarse desde este
              paso. La proforma es una orden de pago y no acredita que el pago
              haya sido realizado.
            </Alert>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setConfirmacionAbierta(false)}
            disabled={generando}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={() => void generar()}
            disabled={generando || !lineas.length || faltanCertificados}
            startIcon={
              generando ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <CheckCircleOutlineOutlinedIcon />
              )
            }
          >
            {generando ? "Registrando…" : "Confirmar y generar"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { generarLiquidacionVutAction } from "../acciones";
import {
  calcularArancelAction,
  tieneConfiguracionArancelAction,
} from "@/features/aranceles/arancel-calculo/acciones";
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
  /** true solo para líneas agregadas manualmente (no la del servicio) */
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

/** Dato simple etiqueta/valor usado en el diálogo de confirmación. */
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
      // Si viene de BD y no es el servicio, lo consideramos concepto agregado
      esConceptoAgregado: detalle.arancel_detalle_id !== atencion.servicio.id,
    }));
  }
  const precioServicio = atencion.servicio.monto_variable
    ? Number(atencion.servicio.monto ?? 0)
    : Number(atencion.servicio.tarifa?.monto ?? 0);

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
  const [calculosCompletos, setCalculosCompletos] = useState<
    Record<string, boolean>
  >({});
  const [calculandoId, setCalculandoId] = useState<string | null>(null);
  const [consultandoConcepto, setConsultandoConcepto] = useState(false);
  /** Se activa al intentar generar con certificados faltantes: dispara el rojo. */
  const [intentoGenerar, setIntentoGenerar] = useState(false);

  useEffect(() => {
    if (liquidacion || !atencion.servicio.id) return;
    let vigente = true;
    setConfiguracionesCalculo((actuales) => ({
      ...actuales,
      [atencion.servicio.id]: "CONSULTANDO",
    }));
    void tieneConfiguracionArancelAction(atencion.servicio.id)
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

  const puedeGenerar = atencion.requisitos.every(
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

  /**
   * Solo los conceptos agregados manualmente requieren nro. de certificado.
   * El concepto del servicio no lo requiere.
   */
  const faltanCertificados = lineas.some(
    (linea) =>
      linea.esConceptoAgregado && !(linea.codigo_certificado ?? "").trim(),
  );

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
      ReturnType<typeof tieneConfiguracionArancelAction>
    >;
    try {
      configuracion = await tieneConfiguracionArancelAction(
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

    // Precio cuando NO hay configuración de cálculo:
    // - monto_variable === true  -> monto del arancel detalle
    // - monto_variable === false -> monto de la tarifa vigente
    const precioSinCalculo = concepto.monto_variable
      ? Number(concepto.monto ?? 0)
      : Number(concepto.tarifa?.monto ?? 0);

    setConfiguracionesCalculo((actuales) => ({
      ...actuales,
      [concepto.arancel_detalle_id]: permiteCalculo ? "SI" : "NO",
    }));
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
    const base = Number(linea.monto_base);
    if (linea.monto_base === "" || !Number.isFinite(base) || base < 0) {
      toast.error("Ingrese un monto base válido para calcular el arancel.");
      return;
    }
    setCalculandoId(linea.clave);
    let resultado: Awaited<ReturnType<typeof calcularArancelAction>>;
    try {
      resultado = await calcularArancelAction({
        arancel_detalle_id: linea.arancel_detalle_id,
        monto_contrato: base,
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

  const hayMontoBaseGuardado = lineas.some((linea) => {
    const valor = Number(linea.monto_base ?? 0);
    return Number.isFinite(valor) && valor > 0;
  });

  const mostrarColumnaMontoBase =
    hayConceptosCalculables || hayMontoBaseGuardado;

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
    const resultado = await generarLiquidacionVutAction(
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
          // Solo los conceptos agregados manualmente llevan código de certificado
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
        className="vut-screen"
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
              const completado = numero < 3;
              const activo = numero === 3;
              const href =
                numero === 4 && liquidacion
                  ? `/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}/pago${consultaIngreso}`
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
            href={`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}${consultaIngreso}`}
            size="small"
            startIcon={<ArrowBackOutlinedIcon />}
          >
            Ver documentos
          </Button>
        </Paper>

        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="overline"
            color="primary.main"
            sx={{ fontWeight: 800 }}
          >
            PASO 3 DE 5
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 750, mb: 1.5 }}>
            Liquidación
          </Typography>

          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, mb: 2 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              sx={{ justifyContent: "space-between", gap: 1 }}
            >
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Arancel de la atención
              </Typography>
              <Chip
                label={
                  liquidacion ? liquidacion.estado_liquidacion : "Por generar"
                }
                color={liquidacion ? "success" : "warning"}
              />
            </Stack>
            <Box
              sx={{
                mt: 2,
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(4, minmax(0, 1fr))",
                },
                gap: 2,
              }}
            >
              <Box>
                <Typography variant="caption" color="text.secondary">
                  ARANCEL GENERAL
                </Typography>
                <Typography>
                  {conceptoActual?.arancel_general || "—"}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  ARANCEL DETALLADO
                </Typography>
                <Typography>
                  {atencion.servicio.nro_arancel} ·{" "}
                  {atencion.servicio.descripcion}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {configuracionServicio === "SI"
                    ? "CÁLCULO POR UNIDAD"
                    : "TARIFA POR UNIDAD"}
                </Typography>
                <Typography>
                  {configuracionServicio === "CONSULTANDO"
                    ? "Verificando cálculo…"
                    : configuracionServicio === "SI"
                      ? calculosCompletos[lineaServicio?.clave ?? ""]
                        ? `Bs ${moneda(lineaServicio?.precio_unitario ?? 0)} / Servicio`
                        : "Ingrese la base para calcular"
                      : `Bs ${moneda(conceptoActual?.monto ?? atencion.servicio.monto ?? 0)} / Servicio`}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  FECHA DE RECEPCIÓN
                </Typography>
                <Typography>{fechaRecepcion}</Typography>
              </Box>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              La liquidación aplica las tarifas vigentes de cada arancel. El
              importe calculado no acredita el pago.
            </Typography>
          </Paper>

          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              sx={{ justifyContent: "space-between", gap: 1 }}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Conceptos de la liquidación
                </Typography>
                <Typography color="text.secondary">
                  Agregue los aranceles que correspondan. Para los configurados,
                  ingrese la base y calcule el importe; el subtotal se
                  multiplica por la cantidad. Anote el número de certificado (o
                  rango) en cada concepto agregado.
                </Typography>
              </Box>
              <Chip
                label={liquidacion ? liquidacion.nro_liquidacion : "Borrador"}
                color={liquidacion ? "success" : "warning"}
              />
            </Stack>

            {error ? (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            ) : null}
            {!puedeGenerar && !liquidacion ? (
              <Alert severity="warning" sx={{ mt: 2 }}>
                Antes de emitir la liquidación, todos los requisitos del trámite
                deben estar verificados.
              </Alert>
            ) : null}
            {!conceptos.length && !liquidacion ? (
              <Alert severity="warning" sx={{ mt: 2 }}>
                El arancel seleccionado en la solicitud no tiene aranceles hijos
                tipo VALORES con tarifa vigente para agregar.
              </Alert>
            ) : null}
            {intentoGenerar && faltanCertificados && !liquidacion ? (
              <Alert severity="warning" sx={{ mt: 2 }}>
                Falta anotar el número de certificado en uno o más conceptos
                agregados. Complete ese dato para habilitar la generación de la
                liquidación.
              </Alert>
            ) : null}

            {!liquidacion ? (
              <Box
                sx={{
                  mt: 2,
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "minmax(0, 1fr) minmax(140px, .5fr) auto",
                  },
                  gap: 1.5,
                  alignItems: "end",
                }}
              >
                <TextField
                  select
                  fullWidth
                  label="Concepto"
                  value={arancelSeleccionado}
                  onChange={(event) =>
                    setArancelSeleccionado(event.target.value)
                  }
                >
                  {conceptos.map((concepto) => (
                    <MenuItem
                      key={concepto.arancel_detalle_id}
                      value={concepto.arancel_detalle_id}
                      disabled={lineas.some(
                        (linea) =>
                          linea.arancel_detalle_id ===
                          concepto.arancel_detalle_id,
                      )}
                    >
                      {concepto.nro_arancel} · {concepto.descripcion} · Bs{" "}
                      {moneda(
                        concepto.monto_variable
                          ? (concepto.monto ?? 0)
                          : (concepto.tarifa?.monto ?? 0),
                      )}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  fullWidth
                  label="Cantidad"
                  type="number"
                  slotProps={{ htmlInput: { min: 1, max: 100000, step: 1 } }}
                  value={cantidadNueva}
                  onChange={(event) =>
                    setCantidadNueva(Number(event.target.value))
                  }
                />
                <Button
                  variant="outlined"
                  startIcon={<AddOutlinedIcon />}
                  onClick={() => void agregarConcepto()}
                  disabled={!conceptos.length || consultandoConcepto}
                >
                  {consultandoConcepto ? "Verificando…" : "Agregar concepto"}
                </Button>
              </Box>
            ) : null}

            {lineas.length ? (
              <Box sx={{ width: "100%", overflowX: "auto", mt: 2 }}>
                <Table size="small" aria-label="Conceptos de la liquidación">
                  <TableHead>
                    <TableRow>
                      <TableCell>Concepto</TableCell>
                      <TableCell sx={{ minWidth: 130 }}>Cantidad</TableCell>
                      <TableCell sx={{ minWidth: 200 }}>
                        Nro. certificado(s)
                      </TableCell>
                      {mostrarColumnaMontoBase ? (
                        <TableCell sx={{ minWidth: 210 }}>Monto base</TableCell>
                      ) : null}

                      {mostrarColumnaMontoBase ? (
                        <TableCell sx={{ minWidth: 210 }}>Monto base</TableCell>
                      ) : null}
                      <TableCell>Precio</TableCell>
                      <TableCell>Subtotal</TableCell>
                      {hayConceptosCalculables && !liquidacion ? (
                        <TableCell>Calcular</TableCell>
                      ) : null}
                      {!liquidacion ? (
                        <TableCell align="right">Acciones</TableCell>
                      ) : null}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {lineas.map((linea) => {
                      const certificadoVacio =
                        linea.esConceptoAgregado &&
                        !(linea.codigo_certificado ?? "").trim();
                      // Solo se pinta rojo si el usuario ya intentó generar
                      const mostrarErrorCertificado =
                        intentoGenerar && certificadoVacio;
                      return (
                        <TableRow key={linea.clave}>
                          <TableCell>{linea.descripcion}</TableCell>
                          <TableCell>
                            {liquidacion ? (
                              linea.cantidad
                            ) : (
                              <TextField
                                size="small"
                                type="number"
                                slotProps={{
                                  htmlInput: { min: 1, max: 100000, step: 1 },
                                }}
                                value={linea.cantidad}
                                onChange={(event) =>
                                  cambiarCantidad(
                                    linea.clave,
                                    Number(event.target.value),
                                  )
                                }
                              />
                            )}
                          </TableCell>
                          <TableCell>
                            {linea.esConceptoAgregado ? (
                              liquidacion ? (
                                linea.codigo_certificado || "—"
                              ) : (
                                <TextField
                                  size="small"
                                  fullWidth
                                  required
                                  error={mostrarErrorCertificado}
                                  label="Nro. certificado"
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
                                      ? "Obligatorio para generar"
                                      : Number(linea.cantidad) > 1
                                        ? "Use un rango para varias unidades"
                                        : "Opcional"
                                  }
                                />
                              )
                            ) : (
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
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
                                  return tieneBase ? `Bs ${moneda(base)}` : "—";
                                }

                                // Modo edición
                                if (
                                  configuracionesCalculo[
                                    linea.arancel_detalle_id
                                  ] === "SI"
                                ) {
                                  return (
                                    <TextField
                                      size="small"
                                      type="number"
                                      label="Monto base"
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
                                      helperText="Base usada por la fórmula"
                                    />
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
                            Bs {moneda(linea.precio_unitario)}
                          </TableCell>
                          <TableCell>
                            Bs{" "}
                            {moneda(
                              Number(linea.precio_unitario) *
                                Number(linea.cantidad),
                            )}
                          </TableCell>
                          {hayConceptosCalculables && !liquidacion ? (
                            <TableCell>
                              {configuracionesCalculo[
                                linea.arancel_detalle_id
                              ] === "SI" ? (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => void calcularLinea(linea)}
                                  disabled={
                                    calculandoId !== null ||
                                    !String(linea.monto_base ?? "").trim()
                                  }
                                >
                                  {calculandoId === linea.clave
                                    ? "Calculando…"
                                    : calculosCompletos[linea.clave]
                                      ? "Recalcular"
                                      : "Calcular"}
                                </Button>
                              ) : configuracionesCalculo[
                                  linea.arancel_detalle_id
                                ] === "CONSULTANDO" ? (
                                "—"
                              ) : (
                                "Tarifa"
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
              </Box>
            ) : (
              <Alert severity="info" sx={{ mt: 2 }}>
                Agregue al menos un arancel para preparar la liquidación.
              </Alert>
            )}

            <Stack
              direction={{ xs: "column", sm: "row" }}
              sx={{
                justifyContent: "space-between",
                alignItems: { sm: "center" },
                borderTop: 1,
                borderColor: "divider",
                mt: 2,
                pt: 2,
                gap: 1,
              }}
            >
              <Typography color="text.secondary">
                Total de la liquidación
              </Typography>
              <Typography
                variant="h5"
                color="primary.main"
                sx={{ fontWeight: 800 }}
              >
                Bs {moneda(liquidacion?.monto_total ?? total)}
              </Typography>
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 2 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Button
                component={Link}
                href={`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}${consultaIngreso}`}
                startIcon={<ArrowBackOutlinedIcon />}
              >
                Volver a documentos
              </Button>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: { xs: "none", sm: "block" } }}
              >
                {liquidacion
                  ? "Liquidación registrada. Continúe al pago."
                  : "Revise los conceptos antes de generar la liquidación."}
              </Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                {liquidacion ? (
                  <>
                    <Button
                      variant="outlined"
                      onClick={() => setImpresionAbierta(true)}
                      startIcon={<PrintOutlinedIcon />}
                    >
                      Imprimir liquidación
                    </Button>
                    <Button
                      component={Link}
                      href={`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}/pago${consultaIngreso}`}
                      variant="contained"
                    >
                      Continuar al pago →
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
                    startIcon={<ReceiptLongOutlinedIcon />}
                  >
                    Generar liquidación
                  </Button>
                )}
              </Stack>
            </Stack>
          </Paper>
        </Box>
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

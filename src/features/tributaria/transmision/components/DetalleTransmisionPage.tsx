"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic"; // <-- IMPORTANTE
import Link from "next/link";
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
  Fab,
  Grid,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import {
  obtenerPagoTributarioActionTR,
  obtenerCalculoVigenteTributarioActionTR,
  obtenerImpresionLiquidacionTributariaActionTR,
  obtenerTransmisionActionTR,
  listarAdjuntosTributariosActionTR,
  listarParticipantesAtencionActionTR,
  listarRequisitosAtencionActionTR,
} from "../../atencion/acciones-tributaria";
import type {
  AdjuntoTributario,
  CalculoPagoTributario,
  PagoTributario,
  RequisitoAtencion,
  SujetoAtencion,
} from "@/features/tributaria/atencion/tipos-wizard";
import type { Transmision } from "../tipos";

// ⚠️ SOLUCIÓN AL ERROR "window is not defined" ⚠️
// Importamos el mapa de forma dinámica y SIN SSR. Así Leaflet solo se carga 
// en el navegador (cliente) y no explota en el servidor de Next.js.
const LocationPickerMap = dynamic(
  () => import("@/features/tributaria/atencion/components/map/LocationPickerMap"),
  { 
    ssr: false,
    loading: () => <Box sx={{ height: 320, bgcolor: "grey.100", borderRadius: 2, display: "grid", placeItems: "center" }}><CircularProgress size={24} /></Box>
  }
);

interface DetalleCargado {
  transmision: Transmision | null;
  requisitos: RequisitoAtencion[];
  participantes: SujetoAtencion[];
  adjuntos: AdjuntoTributario[];
  calculo: CalculoPagoTributario | null;
  pago: PagoTributario | null;
  errores: string[];
}

const VACIO: DetalleCargado = {
  transmision: null,
  requisitos: [],
  participantes: [],
  adjuntos: [],
  calculo: null,
  pago: null,
  errores: [],
};

function fecha(valor: string | null | undefined): string {
  if (!valor) return "—";
  const [anio, mes, dia] = valor.slice(0, 10).split("-");
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : valor;
}

function dinero(valor: string | null | undefined): string {
  if (valor == null || valor === "") return "—";
  const numero = Number(valor);
  return Number.isFinite(numero)
    ? `Bs ${new Intl.NumberFormat("es-BO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(numero)}`
    : valor;
}

function Dato({
  etiqueta,
  valor,
}: {
  etiqueta: string;
  valor: React.ReactNode;
}) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary">
        {etiqueta}
      </Typography>
      <Typography
        component="div"
        variant="body2"
        sx={{ fontWeight: 600, overflowWrap: "anywhere" }}
      >
        {valor || "—"}
      </Typography>
    </Box>
  );
}

function Seccion({
  titulo,
  children,
  id,
}: {
  titulo: string;
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <Paper
      id={id}
      variant="outlined"
      sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2, scrollMarginTop: 20 }}
    >
      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
        {titulo}
      </Typography>
      {children}
    </Paper>
  );
}

function parametroCalculo(
  calculo: CalculoPagoTributario | null,
  nombre: string,
): string {
  const valor = calculo?.parametros_aplicados?.[nombre];
  return typeof valor === "string" || typeof valor === "number"
    ? String(valor)
    : "—";
}

export function DetalleTransmisionPage({
  transmisionId,
}: {
  transmisionId: string;
}) {
  const [detalle, setDetalle] = useState<DetalleCargado>(VACIO);
  const [cargando, setCargando] = useState(false);
  const [cargandoImpresion, setCargandoImpresion] = useState(false);
  const [errorImpresion, setErrorImpresion] = useState("");
  const [htmlImpresion, setHtmlImpresion] = useState("");
  const [impresionAbierta, setImpresionAbierta] = useState(false);
  const [mostrarFlechaArriba, setMostrarFlechaArriba] = useState(false);
  const iframeImpresion = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const actualizarVisibilidad = () =>
      setMostrarFlechaArriba(window.scrollY > 350);
    actualizarVisibilidad();
    window.addEventListener("scroll", actualizarVisibilidad, { passive: true });
    return () => window.removeEventListener("scroll", actualizarVisibilidad);
  }, []);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setDetalle(VACIO);

    void (async () => {
      const t = await obtenerTransmisionActionTR(transmisionId);
      if (!vigente) return;
      if (!t.ok) {
        setDetalle({ ...VACIO, errores: [`Datos del trámite: ${t.mensaje}`] });
        setCargando(false);
        return;
      }
      const transmisionCargada = t.transmision;
      const [r, p, a, c, pago] = await Promise.all([
        listarRequisitosAtencionActionTR(transmisionCargada.id),
        listarParticipantesAtencionActionTR(transmisionCargada.id),
        listarAdjuntosTributariosActionTR(transmisionCargada.id),
        obtenerCalculoVigenteTributarioActionTR(transmisionCargada.id),
        obtenerPagoTributarioActionTR(transmisionCargada.tramite_id),
      ]);
      if (!vigente) return;
      const errores: string[] = [];
      if (!r.ok) errores.push(`Requisitos: ${r.mensaje}`);
      if (!p.ok) errores.push(`Participantes: ${p.mensaje}`);
      if (!a.ok) errores.push(`Adjuntos: ${a.mensaje}`);
      if (!c.ok) errores.push(`Liquidación: ${c.mensaje}`);
      if (!pago.ok) errores.push(`Pago: ${pago.mensaje}`);
      setDetalle({
        transmision: transmisionCargada,
        requisitos: r.ok ? r.requisitos : [],
        participantes: p.ok ? p.participantes : [],
        adjuntos: a.ok ? a.adjuntos : [],
        calculo: c.ok ? c.calculo : null,
        pago: pago.ok ? pago.pago : null,
        errores,
      });
      setCargando(false);
    })();

    return () => {
      vigente = false;
    };
  }, [transmisionId]);

  const transmision = detalle.transmision;
  const inmueble = transmision?.inmueble_datos;
  const mueble = transmision?.mueble_datos;

  async function prepararImpresion() {
    if (!transmision || !detalle.calculo) return;
    setCargandoImpresion(true);
    setErrorImpresion("");
    const resultado = await obtenerImpresionLiquidacionTributariaActionTR(
      transmision.id,
    );
    setCargandoImpresion(false);
    if (!resultado.ok) {
      setErrorImpresion(resultado.mensaje);
      return;
    }
    setHtmlImpresion(resultado.html);
    setImpresionAbierta(true);
  }

  return (
    <>
    <Stack spacing={2}>
      <Paper variant="outlined" sx={{ px: { xs: 1.5, sm: 2.5 }, py: 1.5, borderRadius: 2 }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ justifyContent: "space-between", alignItems: { sm: "center" } }}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 750 }}>Detalle de transmisión</Typography>
            <Typography variant="body2" color="text.secondary">Consulta integral del expediente, sus participantes, documentos, liquidación y pago.</Typography>
          </Box>
          <Button component={Link} href="/tributaria/transmision" variant="outlined" startIcon={<ArrowBackOutlinedIcon />}>Volver al listado</Button>
        </Stack>
      </Paper>
      <Paper variant="outlined" sx={{ p: 1, borderRadius: 2 }}>
        <Stack direction="row" spacing={0.5} useFlexGap sx={{ flexWrap: "wrap" }}>
          {[["solicitud", "Solicitud"], ["bien", "Bien"], ["participantes", "Participantes"], ["documentos", "Documentos"], ["calculo", "Cálculo tributario"], ["pago", "Pago"]].map(([id, titulo]) => (
            <Button key={id} component="a" href={`#${id}`} size="small" sx={{ textTransform: "none" }}>{titulo}</Button>
          ))}
        </Stack>
      </Paper>
        {cargando ? <Stack direction="row" spacing={1.5} sx={{ py: 5, justifyContent: "center", alignItems: "center" }}><CircularProgress size={22} /><Typography>Cargando detalle de la transmisión…</Typography></Stack> : null}
        {!cargando && detalle.errores.length ? <Alert severity="warning" sx={{ mb: 2 }}>{detalle.errores.join(" · ")}</Alert> : null}
        {!cargando && !transmision && detalle.errores.length === 0 ? <Alert severity="info">No se encontró la transmisión solicitada.</Alert> : null}
        {!cargando && transmision ? (
          <Stack spacing={2}>
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 1.5, sm: 2.5 },
                borderRadius: 2,
                bgcolor: "action.hover",
              }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                  justifyContent: "space-between",
                  alignItems: { sm: "center" },
                }}
              >
                <Box>
                  <Typography
                    variant="overline"
                    color="text.secondary"
                    sx={{ lineHeight: 1.3 }}
                  >
                    Expediente tributario
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 750 }}>
                    {transmision.nro_tramite || "Trámite sin número"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {transmision.tipo_tramite_nombre || "Tipo pendiente"} ·{" "}
                    {transmision.subtipo_tramite_nombre || "Subtipo pendiente"}
                  </Typography>
                </Box>
                <Stack
                  direction="row"
                  spacing={1}
                  useFlexGap
                  sx={{ flexWrap: "wrap" }}
                >
                  <Chip
                    label={transmision.estado_tramite || "SOLICITUD"}
                    color={
                      transmision.estado_tramite === "FINALIZADO"
                        ? "success"
                        : "primary"
                    }
                  />
                  <Chip
                    label={fecha(transmision.fecha_ingreso)}
                    variant="outlined"
                  />
                </Stack>
              </Stack>
              <Grid container spacing={1.25} sx={{ mt: 1.5 }}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Paper
                    variant="outlined"
                    sx={{ p: 1.25, height: "100%", borderRadius: 1.5 }}
                  >
                    <Dato
                      etiqueta="Solicitante"
                      valor={transmision.persona_nombre}
                    />
                  </Paper>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Paper
                    variant="outlined"
                    sx={{ p: 1.25, height: "100%", borderRadius: 1.5 }}
                  >
                    <Dato
                      etiqueta="Documento"
                      valor={transmision.persona_documento}
                    />
                  </Paper>
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Paper
                    variant="outlined"
                    sx={{ p: 1.25, height: "100%", borderRadius: 1.5 }}
                  >
                    <Dato
                      etiqueta="Bien asociado"
                      valor={
                        transmision.bien_descripcion || "Pendiente de registro"
                      }
                    />
                  </Paper>
                </Grid>
              </Grid>
            </Paper>
            <Seccion id="solicitud" titulo="Solicitud y persona">
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Dato
                    etiqueta="N.º de trámite"
                    valor={transmision.nro_tramite}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Dato
                    etiqueta="Estado del trámite"
                    valor={
                      <Chip
                        size="small"
                        label={transmision.estado_tramite || "SOLICITUD"}
                        color={
                          transmision.estado_tramite === "FINALIZADO"
                            ? "success"
                            : "primary"
                        }
                        variant="outlined"
                      />
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Dato
                    etiqueta="Tipo de trámite"
                    valor={transmision.tipo_tramite_nombre}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Dato
                    etiqueta="Subtipo"
                    valor={transmision.subtipo_tramite_nombre}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Dato
                    etiqueta="Solicitante"
                    valor={transmision.persona_nombre}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Dato
                    etiqueta="Documento"
                    valor={transmision.persona_documento}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Dato
                    etiqueta="Fecha de recepción"
                    valor={fecha(transmision.fecha_ingreso)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Dato
                    etiqueta="Estado de transmisión"
                    valor={transmision.estado_transmision}
                  />
                </Grid>
                {transmision.observaciones ? (
                  <Grid size={{ xs: 12 }}>
                    <Dato
                      etiqueta="Observaciones"
                      valor={transmision.observaciones}
                    />
                  </Grid>
                ) : null}
              </Grid>
            </Seccion>

            <Seccion id="bien" titulo="Bien asociado y datos de transmisión">
              <Grid container spacing={2}>
                {inmueble ? (
                  <>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato etiqueta="Clase de bien" valor="Inmueble" />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato
                        etiqueta="Número de inmueble"
                        valor={inmueble.numero_inmueble}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato
                        etiqueta="Tipo de inmueble"
                        valor={inmueble.tipo_inmueble}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato
                        etiqueta="Código catastral"
                        valor={inmueble.codigo_catastral}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato etiqueta="Folio real" valor={inmueble.folio_real} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato etiqueta="Dirección" valor={inmueble.direccion} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato
                        etiqueta="Zona / localidad"
                        valor={[inmueble.zona, inmueble.localidad]
                          .filter(Boolean)
                          .join(" · ")}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato
                        etiqueta="Provincia"
                        valor={inmueble.provincia_nombre ?? "No registrada"}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato
                        etiqueta="Municipio"
                        valor={inmueble.municipio_nombre ?? "No registrado"}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato
                        etiqueta="Coordenadas"
                        valor={
                          inmueble.latitud && inmueble.longitud
                            ? `${inmueble.latitud}, ${inmueble.longitud}`
                            : "No registradas"
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato
                        etiqueta="Superficie total"
                        valor={`${inmueble.superficie_total} ${inmueble.unidad_medida || "m²"}`}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato
                        etiqueta="Superficie transferida"
                        valor={
                          transmision.superficie_trans
                            ? `${transmision.superficie_trans} m²`
                            : "Totalidad / no especificada"
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato
                        etiqueta="Valor catastral"
                        valor={dinero(inmueble.valor_catastral)}
                      />
                    </Grid>
                  </>
                ) : mueble ? (
                  <>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato etiqueta="Clase de bien" valor="Mueble" />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato
                        etiqueta="Número de mueble"
                        valor={mueble.numero_mueble}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato etiqueta="Tipo" valor={mueble.tipo_bien} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato etiqueta="Descripción" valor={mueble.descripcion} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato etiqueta="Matrícula" valor={mueble.matricula} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato
                        etiqueta="Marca / modelo"
                        valor={[mueble.marca, mueble.modelo]
                          .filter(Boolean)
                          .join(" · ")}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato etiqueta="Placa" valor={mueble.placa} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato etiqueta="Año" valor={mueble.anio} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Dato
                        etiqueta="Valor del bien"
                        valor={dinero(mueble.valor)}
                      />
                    </Grid>
                  </>
                ) : (
                  <Grid size={{ xs: 12 }}>
                    <Dato etiqueta="Bien" valor="Pendiente de registro" />
                  </Grid>
                )}
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Dato
                    etiqueta="Hecho generador"
                    valor={fecha(transmision.fecha_hecho_generador)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Dato
                    etiqueta="Fecha de liquidación"
                    valor={fecha(transmision.fecha_liquidacion)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Dato
                    etiqueta="Base documental"
                    valor={dinero(transmision.base_imponible_doc)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Dato
                    etiqueta="Base declarada"
                    valor={dinero(transmision.base_imponible_dec)}
                  />
                </Grid>
              </Grid>

              {inmueble?.latitud && inmueble?.longitud ? (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                    Ubicación geográfica del inmueble
                  </Typography>
                  <LocationPickerMap
                    latitud={Number(inmueble.latitud)}
                    longitud={Number(inmueble.longitud)}
                    onChange={() => {}}
                    mapaBase="calles"
                    readOnly={true}
                  />
                </Box>
              ) : null}
            </Seccion>

            <Seccion
              id="participantes"
              titulo={`Participantes (${detalle.participantes.length})`}
            >
              {detalle.participantes.length ? (
                <Stack spacing={1}>
                  {detalle.participantes.map((participante) => (
                    <Paper
                      key={participante.id}
                      variant="outlined"
                      sx={{ p: 1.25, borderRadius: 1.5 }}
                    >
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1}
                        sx={{ justifyContent: "space-between" }}
                      >
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {participante.persona_natural_nombre ||
                              participante.persona_juridica_razon_social ||
                              "Persona sin nombre"}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {participante.persona_natural_documento ||
                              participante.persona_juridica_documento ||
                              "Documento no registrado"}{" "}
                            · {participante.rol}
                            {participante.parentesco
                              ? ` · ${participante.parentesco}`
                              : ""}
                          </Typography>
                        </Box>
                        <Chip
                          size="small"
                          label={`${(Number(participante.participacion) * 100).toLocaleString("es-BO")} %`}
                        />
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No hay participantes registrados.
                </Typography>
              )}
            </Seccion>

            <Seccion
              id="documentos"
              titulo={`Documentos (${detalle.requisitos.length})`}
            >
              {detalle.requisitos.length ? (
                <Stack spacing={1}>
                  {detalle.requisitos.map((requisito) => (
                    <Paper
                      key={requisito.id}
                      variant="outlined"
                      sx={{ p: 1.25, borderRadius: 1.5 }}
                    >
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1}
                        sx={{
                          justifyContent: "space-between",
                          alignItems: { sm: "center" },
                        }}
                      >
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {requisito.requisito_trib_nombre || "Requisito"}
                          </Typography>
                          {requisito.observaciones ? (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {requisito.observaciones}
                            </Typography>
                          ) : null}
                        </Box>
                        <Chip
                          size="small"
                          label={requisito.estado_revision}
                          color={
                            requisito.estado_revision === "VERIFICADO"
                              ? "success"
                              : requisito.estado_revision === "OBSERVADO"
                                ? "warning"
                                : "default"
                          }
                        />
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No hay requisitos registrados.
                </Typography>
              )}
              {detalle.adjuntos.length ? (
                <Box sx={{ mt: 1.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    Archivos adjuntos
                  </Typography>
                  <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                    {detalle.adjuntos.map((adjunto) => (
                      <Typography key={adjunto.id} variant="body2">
                        • {adjunto.nombre_origen}
                      </Typography>
                    ))}
                  </Stack>
                </Box>
              ) : null}
            </Seccion>

            <Seccion id="calculo" titulo="Cálculo tributario">
              {detalle.calculo ? (
                <Stack spacing={2}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: { xs: 1.5, sm: 2 },
                      borderRadius: 2,
                      bgcolor: "action.hover",
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1}
                      sx={{
                        justifyContent: "space-between",
                        alignItems: { sm: "center" },
                      }}
                    >
                      <Box>
                        <Typography variant="overline" color="text.secondary">
                          Total liquidado
                        </Typography>
                        <Typography
                          variant="h4"
                          sx={{ fontWeight: 800, color: "primary.main" }}
                        >
                          {dinero(detalle.calculo.total_pagar)}
                        </Typography>
                      </Box>
                      <Stack
                        direction="row"
                        spacing={1}
                        useFlexGap
                        sx={{ flexWrap: "wrap" }}
                      >
                        <Chip
                          size="small"
                          label={
                            detalle.calculo.vigente ? "Vigente" : "No vigente"
                          }
                          color={
                            detalle.calculo.vigente ? "success" : "default"
                          }
                        />
                        {detalle.calculo.recargos_pendientes ? (
                          <Chip
                            size="small"
                            label="Recargos pendientes"
                            color="warning"
                          />
                        ) : null}
                        <Chip
                          size="small"
                          label={`Fórmula ${detalle.calculo.version_formula || "—"}`}
                          variant="outlined"
                        />
                      </Stack>
                    </Stack>
                  </Paper>
                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Fecha de cálculo"
                        valor={fecha(detalle.calculo.fecha_calculo)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Base imponible actualizada"
                        valor={dinero(
                          parametroCalculo(
                            detalle.calculo,
                            "base_actualizada",
                          ) === "—"
                            ? detalle.calculo.base_imponible
                            : parametroCalculo(
                                detalle.calculo,
                                "base_actualizada",
                              ),
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Alícuota aplicada"
                        valor={`${detalle.calculo.alicuota_aplicada || "0"} %`}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Parentesco aplicado"
                        valor={parametroCalculo(
                          detalle.calculo,
                          "alicuota_parentesco",
                        ).replaceAll("_", " ")}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Tipo de transmisión"
                        valor={parametroCalculo(
                          detalle.calculo,
                          "tipo_transmision",
                        ).replaceAll("_", " ")}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Fecha límite de pago"
                        valor={fecha(detalle.calculo.fecha_limite_pago)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Tributo omitido"
                        valor={dinero(detalle.calculo.tributo_omitido)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Interés aplicado"
                        valor={
                          detalle.calculo.interes_aplicado
                            ? `${detalle.calculo.interes_aplicado} %`
                            : "—"
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Intereses"
                        valor={dinero(detalle.calculo.intereses)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Multa"
                        valor={dinero(detalle.calculo.multa)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Exención"
                        valor={dinero(detalle.calculo.exencion)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Pago a cuenta"
                        valor={dinero(detalle.calculo.pago_a_cuenta)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Deuda tributaria"
                        valor={dinero(detalle.calculo.deuda_tributaria)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="Días de mora"
                        valor={String(detalle.calculo.dias_mora ?? 0)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="UFV a fecha de liquidación"
                        valor={parametroCalculo(
                          detalle.calculo,
                          "ufv_valor_liquidacion",
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="UFV para actualización"
                        valor={parametroCalculo(
                          detalle.calculo,
                          "ufv_valor_mes_anterior",
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Dato
                        etiqueta="UFV de cierre anual"
                        valor={parametroCalculo(
                          detalle.calculo,
                          "ufv_valor_anio_anterior",
                        )}
                      />
                    </Grid>
                  </Grid>
                  {detalle.calculo.recargos_pendientes ? (
                    <Alert severity="warning">
                      El plazo venció. El total es provisional y no incluye
                      recargos pendientes.
                    </Alert>
                  ) : null}
                </Stack>
              ) : (
                <Alert severity="info">
                  Esta transmisión todavía no tiene un cálculo tributario
                  registrado.
                </Alert>
              )}
              {errorImpresion ? (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {errorImpresion}
                </Alert>
              ) : null}
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.25}
                sx={{
                  mt: 2,
                  alignItems: { sm: "center" },
                  justifyContent: "space-between",
                }}
              >
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: "center" }}
                >
                  <ReceiptLongOutlinedIcon color="primary" />
                  <Typography variant="body2" color="text.secondary">
                    {detalle.calculo
                      ? "La proforma contiene el resumen oficial de esta liquidación."
                      : "La proforma estará disponible cuando exista un cálculo registrado."}
                  </Typography>
                </Stack>
                <Button
                  variant="contained"
                  startIcon={
                    cargandoImpresion ? (
                      <CircularProgress size={17} color="inherit" />
                    ) : (
                      <PrintOutlinedIcon />
                    )
                  }
                  disabled={!detalle.calculo || cargandoImpresion}
                  onClick={() => void prepararImpresion()}
                  sx={{ whiteSpace: "nowrap" }}
                >
                  {cargandoImpresion ? "Preparando…" : "Imprimir proforma"}
                </Button>
              </Stack>
            </Seccion>
            <Seccion id="pago" titulo="Pago">
              {detalle.pago ? (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Dato
                      etiqueta="Estado del pago"
                      valor={
                        <Chip
                          size="small"
                          label={detalle.pago.estado_pago}
                          color={
                            detalle.pago.estado_pago === "PAGADO"
                              ? "success"
                              : "warning"
                          }
                        />
                      }
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Dato
                      etiqueta="Monto pagado"
                      valor={dinero(detalle.pago.monto)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Dato
                      etiqueta="Fecha de pago"
                      valor={fecha(detalle.pago.fecha)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Dato
                      etiqueta="Tipo de pago"
                      valor={detalle.pago.tipo_pago}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Dato
                      etiqueta="Comprobante"
                      valor={detalle.pago.nro_comprobante}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Dato
                      etiqueta="Transacción"
                      valor={detalle.pago.nro_transaccion}
                    />
                  </Grid>
                  {detalle.pago.observacion ? (
                    <Grid size={{ xs: 12 }}>
                      <Dato
                        etiqueta="Observación del pago"
                        valor={detalle.pago.observacion}
                      />
                    </Grid>
                  ) : null}
                </Grid>
              ) : (
                <Alert severity="info">
                  No hay un pago registrado para este trámite.
                </Alert>
              )}
            </Seccion>
          </Stack>
        ) : null}
      </Stack>
      <Dialog
        open={impresionAbierta}
        onClose={() => setImpresionAbierta(false)}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle sx={{ pr: 7 }}>
          Proforma de liquidación · {transmision?.nro_tramite}
        </DialogTitle>
        <DialogContent
          dividers
          sx={{ p: 0, height: { xs: "65vh", md: "75vh" } }}
        >
          <iframe
            ref={iframeImpresion}
            title="Proforma de liquidación tributaria"
            srcDoc={htmlImpresion}
            style={{ width: "100%", height: "100%", border: 0 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 1.5 }}>
          <Button onClick={() => setImpresionAbierta(false)}>Cerrar</Button>
          <Button
            variant="contained"
            onClick={() => iframeImpresion.current?.contentWindow?.print()}
            startIcon={<PrintOutlinedIcon />}
          >
            Imprimir proforma
          </Button>
        </DialogActions>
      </Dialog>
      {mostrarFlechaArriba ? (
        <Tooltip title="Volver al inicio">
          <Fab
            color="primary"
            size="medium"
            aria-label="Volver al inicio del detalle"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            sx={{
              position: "fixed",
              right: { xs: 16, sm: 28 },
              bottom: { xs: 16, sm: 28 },
              zIndex: (tema) => tema.zIndex.drawer + 1,
            }}
          >
            <KeyboardArrowUpIcon />
          </Fab>
        </Tooltip>
      ) : null}
    </>
  );
}
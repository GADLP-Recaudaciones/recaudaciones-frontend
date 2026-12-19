"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import TableViewOutlinedIcon from "@mui/icons-material/TableViewOutlined";
import FilterAltOffOutlinedIcon from "@mui/icons-material/FilterAltOffOutlined";
import ExpandLessOutlinedIcon from "@mui/icons-material/ExpandLessOutlined";
import ExpandMoreOutlinedIcon from "@mui/icons-material/ExpandMoreOutlined";
import {
  ActiveFilters,
  type FiltroActivo,
} from "@/common/components/ActiveFilters";
import { EmptyState } from "@/common/components/EmptyState";
import { useToast } from "@/common/components/ToastProvider";
import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import {
  exportarReporteAction,
  listarArancelesDetalleReporteAction,
  listarCuentasBancariasReporteAction,
  listarReporteAction,
  listarUsuariosFiltroReporteAction,
} from "../acciones";
import {
  listarSubtiposTramiteAtencionAction,
  listarTiposTramiteAtencionAction,
} from "@/features/tributaria/atencion/acciones";
import type {
  ArchivoReporte,
  ArancelDetalleReporte,
  CuentaBancariaReporte,
  FilaReporte,
  FiltrosReporte,
  FormatoReporte,
  ModuloReporte,
  SubtipoTramiteReporte,
  TipoTramiteReporte,
  UsuarioFiltroReporte,
} from "../tipos";
import dayjs from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

const FILTROS_VACIOS: FiltrosReporte = {
  buscar: "",
  fecha_desde: "",
  fecha_hasta: "",
  fecha_liquidacion_desde: "",
  fecha_liquidacion_hasta: "",
  arancel_detalle_ids: [],
  cuenta_bancaria_id: "",
  estado_tramite: "TODOS",
  tipo_tramite_id: "",
  subtipo_tramite_id: "",
  tipo_bien: "TODOS",
  usuario_id: "",
};

const COLUMNAS = {
  tributaria: [
    ["nro_tramite", "N° trámite"],
    ["titular", "Solicitante"],
    ["subtipo", "Subtipo"],
    ["tipo_bien", "Bien"],
    ["fecha_ingreso", "Fecha ingreso"],
    ["total_pagar", "Total a pagar"],
    ["estado_tramite", "Estado"],
    ["comprobante", "Comprobante"],
  ],
  "tramite-aranceles": [
    ["nro_tramite", "N° trámite"],
    ["titular", "Titular"],
    ["tipo_tramite", "Tipo de trámite"],
    ["arancel_general_codigo", "Código arancel general"],
    ["arancel_general", "Arancel general"],
    ["arancel_detalle_codigo", "Código arancel detallado"],
    ["arancel_detalle", "Arancel detallado"],
    ["unidad_ejecutora", "Unidad ejecutora"],
    ["fecha_ingreso", "Fecha ingreso"],
    ["monto_total", "Monto total"],
    ["estado_tramite", "Estado"],
    ["nro_liquidacion", "Liquidación"],
  ],
} as const;

const ESTADOS_TRAMITE = [
  "TODOS",
  "REGISTRADO",
  "LIQUIDACION",
  "FINALIZACION",
  "CONCLUIDO",
  "FINALIZADO",
];

function texto(valor: FilaReporte[string] | undefined) {
  if (valor == null || valor === "") return "—";
  if (typeof valor === "string" && /^\d{4}-\d{2}-\d{2}(T|$)/.test(valor))
    return valor.slice(0, 10).split("-").reverse().join("/");
  return String(valor);
}

function monto(valor: FilaReporte[string] | undefined) {
  if (valor == null || valor === "") return "—";
  const numero = Number(valor);
  return Number.isFinite(numero)
    ? `Bs ${numero.toLocaleString("es-BO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : texto(valor);
}

function descargar(archivo: ArchivoReporte) {
  const binario = atob(archivo.base64);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  const url = URL.createObjectURL(
    new Blob([bytes], { type: archivo.contentType }),
  );
  const ancla = document.createElement("a");
  ancla.href = url;
  ancla.download = archivo.filename;
  document.body.appendChild(ancla);
  ancla.click();
  ancla.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export function ReportesPageClient({ modulo }: { modulo: ModuloReporte }) {
  const esTributaria = modulo === "tributaria";
  const sesion = useSession();
  const esAdministrador = ["ADMINISTRADOR", "ADMIN", "SUPER_ADMIN"].includes(
    (sesion.rolActivo?.codigo ?? "").trim().toUpperCase(),
  );
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  const [filas, setFilas] = useState<FilaReporte[]>([]);
  const [total, setTotal] = useState(0);
  const [buscado, setBuscado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [exportando, setExportando] = useState<FormatoReporte | null>(null);
  const [error, setError] = useState("");
  const [mostrarMasFiltros, setMostrarMasFiltros] = useState(false);
  const [filtrosAplicados, setFiltrosAplicados] =
    useState<FiltrosReporte | null>(null);
  const [cuentasBancarias, setCuentasBancarias] = useState<
    CuentaBancariaReporte[]
  >([]);
  const [arancelesDetalle, setArancelesDetalle] = useState<
    ArancelDetalleReporte[]
  >([]);
  const [tiposTramite, setTiposTramite] = useState<TipoTramiteReporte[]>([]);
  const [subtiposTramite, setSubtiposTramite] = useState<
    SubtipoTramiteReporte[]
  >([]);
  const [usuarios, setUsuarios] = useState<UsuarioFiltroReporte[]>([]);
  const toast = useToast();
  const columnas = COLUMNAS[modulo] as readonly (readonly [string, string])[];
  const totalEstimado = useMemo(
    () =>
      filas.reduce(
        (suma, fila) =>
          suma +
          Number(fila[esTributaria ? "total_pagar" : "monto_total"] ?? 0),
        0,
      ),
    [filas, esTributaria],
  );

  const esVistaParcial = total > filas.length;
  const filtrosSucios = Boolean(
    buscado &&
    filtrosAplicados &&
    JSON.stringify(filtros) !== JSON.stringify(filtrosAplicados),
  );
  const filtrosAvanzadosActivos = [
    filtros.fecha_liquidacion_desde,
    filtros.fecha_liquidacion_hasta,
    filtros.tipo_tramite_id,
    filtros.subtipo_tramite_id,
    filtros.tipo_bien !== "TODOS" ? filtros.tipo_bien : "",
    filtros.arancel_detalle_ids.length > 0 ? "arancel" : "",
    filtros.cuenta_bancaria_id,
    filtros.usuario_id,
  ].filter(Boolean).length;

  function nombreTipo(id: string) {
    return tiposTramite.find((tipo) => tipo.id === id)?.nombre ?? id;
  }

  function nombreSubtipo(id: string) {
    return subtiposTramite.find((subtipo) => subtipo.id === id)?.nombre ?? id;
  }

  function nombreCuenta(id: string) {
    const cuenta = cuentasBancarias.find((item) => item.id === id);
    return cuenta
      ? `${cuenta.banco} · ${cuenta.nro_cuenta} · ${cuenta.nombre_cuenta}`
      : id;
  }

  function nombreUsuario(id: string) {
    const usuario = usuarios.find((item) => item.id === id);
    return usuario ? `${usuario.nombre} · ${usuario.username}` : id;
  }

  const filtrosActivos: FiltroActivo[] = [
    ...(filtros.buscar.trim()
      ? [
          {
            key: "buscar",
            label:
              filtros.buscar.trim().length > 32
                ? `Búsqueda: “${filtros.buscar.trim().slice(0, 32)}…”`
                : `Búsqueda: “${filtros.buscar.trim()}”`,
            onRemove: () => setFiltros((actual) => ({ ...actual, buscar: "" })),
          },
        ]
      : []),
    ...(filtros.fecha_desde
      ? [
          {
            key: "fecha_desde",
            label: `Ingreso desde: ${texto(filtros.fecha_desde)}`,
            onRemove: () =>
              setFiltros((actual) => ({ ...actual, fecha_desde: "" })),
          },
        ]
      : []),
    ...(filtros.fecha_hasta
      ? [
          {
            key: "fecha_hasta",
            label: `Ingreso hasta: ${texto(filtros.fecha_hasta)}`,
            onRemove: () =>
              setFiltros((actual) => ({ ...actual, fecha_hasta: "" })),
          },
        ]
      : []),
    ...(filtros.estado_tramite !== "TODOS"
      ? [
          {
            key: "estado_tramite",
            label: `Estado: ${filtros.estado_tramite.replaceAll("_", " ")}`,
            onRemove: () =>
              setFiltros((actual) => ({
                ...actual,
                estado_tramite: "TODOS",
              })),
          },
        ]
      : []),
    ...(filtros.fecha_liquidacion_desde
      ? [
          {
            key: "fecha_liquidacion_desde",
            label: `Liquidación desde: ${texto(filtros.fecha_liquidacion_desde)}`,
            onRemove: () =>
              setFiltros((actual) => ({
                ...actual,
                fecha_liquidacion_desde: "",
              })),
          },
        ]
      : []),
    ...(filtros.fecha_liquidacion_hasta
      ? [
          {
            key: "fecha_liquidacion_hasta",
            label: `Liquidación hasta: ${texto(filtros.fecha_liquidacion_hasta)}`,
            onRemove: () =>
              setFiltros((actual) => ({
                ...actual,
                fecha_liquidacion_hasta: "",
              })),
          },
        ]
      : []),
    ...(filtros.tipo_tramite_id
      ? [
          {
            key: "tipo_tramite_id",
            label: `Tipo: ${nombreTipo(filtros.tipo_tramite_id)}`,
            onRemove: () =>
              setFiltros((actual) => ({
                ...actual,
                tipo_tramite_id: "",
                subtipo_tramite_id: "",
              })),
          },
        ]
      : []),
    ...(filtros.subtipo_tramite_id
      ? [
          {
            key: "subtipo_tramite_id",
            label: `Subtipo: ${nombreSubtipo(filtros.subtipo_tramite_id)}`,
            onRemove: () =>
              setFiltros((actual) => ({
                ...actual,
                subtipo_tramite_id: "",
              })),
          },
        ]
      : []),
    ...(filtros.tipo_bien !== "TODOS"
      ? [
          {
            key: "tipo_bien",
            label: `Bien: ${
              filtros.tipo_bien === "INMUEBLE" ? "Inmueble" : "Mueble"
            }`,
            onRemove: () =>
              setFiltros((actual) => ({ ...actual, tipo_bien: "TODOS" })),
          },
        ]
      : []),
    ...(filtros.arancel_detalle_ids.length > 0
      ? [
          {
            key: "arancel_detalle_ids",
            label: `Aranceles: ${filtros.arancel_detalle_ids.length} seleccionado${
              filtros.arancel_detalle_ids.length === 1 ? "" : "s"
            }`,
            onRemove: () =>
              setFiltros((actual) => ({
                ...actual,
                arancel_detalle_ids: [],
              })),
          },
        ]
      : []),
    ...(filtros.cuenta_bancaria_id
      ? [
          {
            key: "cuenta_bancaria_id",
            label: `Cuenta: ${nombreCuenta(filtros.cuenta_bancaria_id)}`,
            onRemove: () =>
              setFiltros((actual) => ({
                ...actual,
                cuenta_bancaria_id: "",
              })),
          },
        ]
      : []),
    ...(filtros.usuario_id
      ? [
          {
            key: "usuario_id",
            label: `Usuario: ${nombreUsuario(filtros.usuario_id)}`,
            onRemove: () =>
              setFiltros((actual) => ({ ...actual, usuario_id: "" })),
          },
        ]
      : []),
  ];

  const textoAlcanceExportacion = filtrosSucios
    ? "Los filtros cambiaron desde la última búsqueda. La exportación usará los filtros actuales."
    : buscado
      ? `Se exportarán ${total.toLocaleString("es-BO")} registros que coinciden con los filtros.`
      : "Se exportarán los registros que coincidan con los filtros actuales.";

  function aplicarPeriodoIngreso(desde: string, hasta: string) {
    setFiltros((actual) => ({
      ...actual,
      fecha_desde: desde,
      fecha_hasta: hasta,
    }));
  }

  useEffect(() => {
    let activo = true;
    void Promise.all([
      listarCuentasBancariasReporteAction(modulo, sesion.rolActivo?.codigo),
      modulo === "tramite-aranceles"
        ? listarArancelesDetalleReporteAction(modulo)
        : Promise.resolve(null),
      esTributaria ? listarTiposTramiteAtencionAction() : Promise.resolve(null),
      esAdministrador
        ? listarUsuariosFiltroReporteAction(modulo)
        : Promise.resolve(null),
    ]).then(([cuentas, detalles, tipos, usuariosDisponibles]) => {
      if (!activo) return;
      if (cuentas.ok) setCuentasBancarias(cuentas.datos);
      if (detalles?.ok) setArancelesDetalle(detalles.datos);
      if (tipos?.ok) setTiposTramite(tipos.opciones);
      if (usuariosDisponibles?.ok) setUsuarios(usuariosDisponibles.datos);
      else if (!esAdministrador) setUsuarios([]);
    });
    return () => {
      activo = false;
    };
  }, [modulo, esTributaria, esAdministrador]);

  useEffect(() => {
    if (!esAdministrador && filtros.usuario_id) {
      setFiltros((actual) => ({ ...actual, usuario_id: "" }));
    }
  }, [esAdministrador, filtros.usuario_id]);

  useEffect(() => {
    let activo = true;
    setSubtiposTramite([]);
    if (!esTributaria || !filtros.tipo_tramite_id)
      return () => {
        activo = false;
      };
    void listarSubtiposTramiteAtencionAction(filtros.tipo_tramite_id).then(
      (resultado) => {
        if (activo && resultado.ok) setSubtiposTramite(resultado.opciones);
      },
    );
    return () => {
      activo = false;
    };
  }, [esTributaria, filtros.tipo_tramite_id]);

  async function buscar() {
    const filtrosConsultados = {
      ...filtros,
      arancel_detalle_ids: [...filtros.arancel_detalle_ids],
    };
    setCargando(true);
    setError("");
    const resultado = await listarReporteAction(
      modulo,
      filtrosConsultados,
      sesion.rolActivo?.codigo ?? undefined,
    );
    setCargando(false);
    setBuscado(true);
    setFiltrosAplicados(filtrosConsultados);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      setFilas([]);
      setTotal(0);
      return;
    }
    setFilas(resultado.datos.items);
    setTotal(resultado.datos.total);
  }

  function limpiar() {
    setFiltros(FILTROS_VACIOS);
    setFilas([]);
    setTotal(0);
    setBuscado(false);
    setFiltrosAplicados(null);
    setError("");
  }

  async function exportar(formato: FormatoReporte) {
    setExportando(formato);
    setError("");
    const resultado = await exportarReporteAction(
      modulo,
      formato,
      filtros,
      sesion.rolActivo?.codigo ?? undefined,
    );
    setExportando(null);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      toast.error("No se pudo generar el reporte", resultado.mensaje);
      return;
    }
    descargar(resultado.datos);
    toast.success(
      "Reporte descargado",
      formato === "excel"
        ? "Se generó el archivo Excel."
        : "Se generó el archivo PDF.",
    );
  }

  return (
    <Stack spacing={2.5}>
      {/* ─────────── Card de filtros ─────────── */}
      <Card variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
        <Box
          sx={{
            px: { xs: 2, md: 2.5 },
            py: 1.75,
            bgcolor: "primary.main",
            color: "primary.contrastText",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
            flexWrap: "wrap",
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: 16 }}>
              Encuentre y exporte información
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.85 }}>
              Filtre por periodo de ingreso, trámite, pago o estado. Los
              archivos respetan estos filtros.
            </Typography>
          </Box>
          <Chip
            size="small"
            label={
              filtrosAvanzadosActivos > 0
                ? `${filtrosAvanzadosActivos} filtro(s) avanzado(s)`
                : "Filtros básicos"
            }
            sx={{
              bgcolor: "rgba(255,255,255,0.18)",
              color: "inherit",
              fontWeight: 700,
            }}
          />
        </Box>

        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          <Stack spacing={2}>
            {/* Barra superior: búsqueda + fechas + estado + buscar */}
            <Grid container spacing={1.5} sx={{ alignItems: "flex-end" }}>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Buscar trámite, persona o documento"
                  value={filtros.buscar}
                  onChange={(e) =>
                    setFiltros((actual) => ({
                      ...actual,
                      buscar: e.target.value,
                    }))
                  }
                  slotProps={{
                    input: {
                      startAdornment: (
                        <SearchOutlinedIcon
                          sx={{ mr: 1, color: "text.secondary", fontSize: 20 }}
                        />
                      ),
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 2 }}>
                <DatePicker
                  label="Ingreso desde"
                  format="DD/MM/YYYY"
                  maxDate={
                    filtros.fecha_hasta ? dayjs(filtros.fecha_hasta) : undefined
                  }
                  value={
                    filtros.fecha_desde ? dayjs(filtros.fecha_desde) : null
                  }
                  onChange={(fecha) =>
                    setFiltros((actual) => ({
                      ...actual,
                      fecha_desde: fecha?.isValid()
                        ? fecha.format("YYYY-MM-DD")
                        : "",
                    }))
                  }
                  slotProps={{
                    textField: { fullWidth: true, size: "small" },
                    field: { clearable: true },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 2 }}>
                <DatePicker
                  label="Ingreso hasta"
                  format="DD/MM/YYYY"
                  minDate={
                    filtros.fecha_desde ? dayjs(filtros.fecha_desde) : undefined
                  }
                  value={
                    filtros.fecha_hasta ? dayjs(filtros.fecha_hasta) : null
                  }
                  onChange={(fecha) =>
                    setFiltros((actual) => ({
                      ...actual,
                      fecha_hasta: fecha?.isValid()
                        ? fecha.format("YYYY-MM-DD")
                        : "",
                    }))
                  }
                  slotProps={{
                    textField: { fullWidth: true, size: "small" },
                    field: { clearable: true },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 2 }}>
                <TextField
                  fullWidth
                  select
                  size="small"
                  label="Estado del trámite"
                  value={filtros.estado_tramite}
                  onChange={(e) =>
                    setFiltros((actual) => ({
                      ...actual,
                      estado_tramite: e.target.value,
                    }))
                  }
                >
                  {ESTADOS_TRAMITE.map((estado) => (
                    <MenuItem key={estado} value={estado}>
                      {estado === "TODOS"
                        ? "Todos los estados"
                        : estado.replaceAll("_", " ")}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, md: 2 }}>
                <Button
                  variant="contained"
                  startIcon={
                    cargando ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <SearchOutlinedIcon />
                    )
                  }
                  disabled={cargando}
                  onClick={() => void buscar()}
                  fullWidth
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  {cargando ? "Buscando..." : "Buscar"}
                </Button>
              </Grid>
            </Grid>

            {/* Atajos de ingreso + Más filtros */}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              sx={{
                alignItems: { xs: "stretch", sm: "center" },
                justifyContent: "space-between",
              }}
            >
              <Stack
                direction="row"
                spacing={0.75}
                useFlexGap
                sx={{ alignItems: "center", flexWrap: "wrap" }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mr: 0.5, fontWeight: 600 }}
                >
                  Atajos de ingreso:
                </Typography>
                <Chip
                  size="small"
                  label="Hoy"
                  variant="outlined"
                  onClick={() => {
                    const hoy = dayjs().format("YYYY-MM-DD");
                    aplicarPeriodoIngreso(hoy, hoy);
                  }}
                />
                <Chip
                  size="small"
                  label="Ayer"
                  variant="outlined"
                  onClick={() => {
                    const ayer = dayjs()
                      .subtract(1, "day")
                      .format("YYYY-MM-DD");
                    aplicarPeriodoIngreso(ayer, ayer);
                  }}
                />
                <Chip
                  size="small"
                  label="Últimos 7 días"
                  variant="outlined"
                  onClick={() =>
                    aplicarPeriodoIngreso(
                      dayjs().subtract(6, "day").format("YYYY-MM-DD"),
                      dayjs().format("YYYY-MM-DD"),
                    )
                  }
                />
                <Chip
                  size="small"
                  label="Mes actual"
                  variant="outlined"
                  onClick={() =>
                    aplicarPeriodoIngreso(
                      dayjs().startOf("month").format("YYYY-MM-DD"),
                      dayjs().format("YYYY-MM-DD"),
                    )
                  }
                />
              </Stack>

              <Button
                variant="text"
                size="small"
                onClick={() => setMostrarMasFiltros((valor) => !valor)}
                aria-expanded={mostrarMasFiltros}
                endIcon={
                  mostrarMasFiltros ? (
                    <ExpandLessOutlinedIcon />
                  ) : (
                    <ExpandMoreOutlinedIcon />
                  )
                }
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  alignSelf: { xs: "flex-start", sm: "center" },
                }}
              >
                Más filtros
                {filtrosAvanzadosActivos > 0
                  ? ` (${filtrosAvanzadosActivos})`
                  : ""}
              </Button>
            </Stack>

            {/* Filtros avanzados en 3 columnas */}
            {mostrarMasFiltros ? (
              <>
                <Divider />
                <Grid container spacing={2}>
                  {/* Columna 1: Periodo de liquidación */}
                  <Grid size={{ xs: 12, md: 4 }}>
                    <Stack spacing={1.25}>
                      <Typography
                        variant="overline"
                        color="text.secondary"
                        sx={{ fontWeight: 700, letterSpacing: 0.6 }}
                      >
                        Periodo de liquidación
                      </Typography>
                      <DatePicker
                        label="Liquidación desde"
                        format="DD/MM/YYYY"
                        maxDate={
                          filtros.fecha_liquidacion_hasta
                            ? dayjs(filtros.fecha_liquidacion_hasta)
                            : undefined
                        }
                        value={
                          filtros.fecha_liquidacion_desde
                            ? dayjs(filtros.fecha_liquidacion_desde)
                            : null
                        }
                        onChange={(fecha) =>
                          setFiltros((actual) => ({
                            ...actual,
                            fecha_liquidacion_desde: fecha?.isValid()
                              ? fecha.format("YYYY-MM-DD")
                              : "",
                          }))
                        }
                        slotProps={{
                          textField: { fullWidth: true, size: "small" },
                          field: { clearable: true },
                        }}
                      />
                      <DatePicker
                        label="Liquidación hasta"
                        format="DD/MM/YYYY"
                        minDate={
                          filtros.fecha_liquidacion_desde
                            ? dayjs(filtros.fecha_liquidacion_desde)
                            : undefined
                        }
                        value={
                          filtros.fecha_liquidacion_hasta
                            ? dayjs(filtros.fecha_liquidacion_hasta)
                            : null
                        }
                        onChange={(fecha) =>
                          setFiltros((actual) => ({
                            ...actual,
                            fecha_liquidacion_hasta: fecha?.isValid()
                              ? fecha.format("YYYY-MM-DD")
                              : "",
                          }))
                        }
                        slotProps={{
                          textField: { fullWidth: true, size: "small" },
                          field: { clearable: true },
                        }}
                      />
                    </Stack>
                  </Grid>

                  {/* Columna 2: Trámite */}
                  <Grid size={{ xs: 12, md: 4 }}>
                    <Stack spacing={1.25}>
                      <Typography
                        variant="overline"
                        color="text.secondary"
                        sx={{ fontWeight: 700, letterSpacing: 0.6 }}
                      >
                        Trámite
                      </Typography>
                      {esTributaria ? (
                        <>
                          <TextField
                            fullWidth
                            select
                            size="small"
                            label="Tipo de trámite"
                            value={filtros.tipo_tramite_id}
                            onChange={(e) =>
                              setFiltros((actual) => ({
                                ...actual,
                                tipo_tramite_id: e.target.value,
                                subtipo_tramite_id: "",
                              }))
                            }
                          >
                            <MenuItem value="">Todos los tipos</MenuItem>
                            {tiposTramite.map((tipo) => (
                              <MenuItem key={tipo.id} value={tipo.id}>
                                {tipo.nombre}
                              </MenuItem>
                            ))}
                          </TextField>
                          <TextField
                            fullWidth
                            select
                            size="small"
                            label="Subtipo de trámite"
                            value={filtros.subtipo_tramite_id}
                            disabled={!filtros.tipo_tramite_id}
                            onChange={(e) =>
                              setFiltros((actual) => ({
                                ...actual,
                                subtipo_tramite_id: e.target.value,
                              }))
                            }
                          >
                            <MenuItem value="">Todos los subtipos</MenuItem>
                            {subtiposTramite.map((subtipo) => (
                              <MenuItem key={subtipo.id} value={subtipo.id}>
                                {subtipo.nombre}
                              </MenuItem>
                            ))}
                          </TextField>
                          <TextField
                            fullWidth
                            select
                            size="small"
                            label="Tipo de bien"
                            value={filtros.tipo_bien}
                            onChange={(e) =>
                              setFiltros((actual) => ({
                                ...actual,
                                tipo_bien: e.target.value,
                              }))
                            }
                          >
                            <MenuItem value="TODOS">Todos los bienes</MenuItem>
                            <MenuItem value="INMUEBLE">Inmueble</MenuItem>
                            <MenuItem value="MUEBLE">Mueble</MenuItem>
                          </TextField>
                        </>
                      ) : (
                        <Autocomplete
                          multiple
                          size="small"
                          options={arancelesDetalle}
                          value={arancelesDetalle.filter((detalle) =>
                            filtros.arancel_detalle_ids.includes(detalle.id),
                          )}
                          getOptionLabel={(detalle) =>
                            `${detalle.nro_arancel} · ${detalle.descripcion}`
                          }
                          isOptionEqualToValue={(opcion, valor) =>
                            opcion.id === valor.id
                          }
                          onChange={(_evento, seleccionados) =>
                            setFiltros((actual) => ({
                              ...actual,
                              arancel_detalle_ids: seleccionados.map(
                                (detalle) => detalle.id,
                              ),
                            }))
                          }
                          renderOption={(props, detalle, { selected }) => {
                            const { key, ...optionProps } = props;
                            return (
                              <Box
                                component="li"
                                key={key}
                                {...optionProps}
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  textAlign: "left",
                                  width: "100%",
                                  gap: 1,
                                  py: 0.75,
                                  px: 1,
                                }}
                              >
                                <Checkbox
                                  checked={selected}
                                  size="small"
                                  sx={{ p: 0.5, flexShrink: 0 }}
                                />
                                <Typography
                                  sx={{
                                    fontWeight: 800,
                                    fontSize: 14,
                                    color: "primary.main",
                                    flexShrink: 0,
                                    lineHeight: 1.3,
                                  }}
                                >
                                  {detalle.nro_arancel}
                                </Typography>
                                <Typography
                                  color="text.secondary"
                                  sx={{ flexShrink: 0, lineHeight: 1.3 }}
                                >
                                  ·
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.primary"
                                  sx={{
                                    lineHeight: 1.35,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {detalle.descripcion}
                                </Typography>
                              </Box>
                            );
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              size="small"
                              label="Arancel detallado"
                              placeholder="Buscar y seleccionar uno o varios"
                              helperText="Seleccione uno o varios. Use la X de cada etiqueta para quitar."
                            />
                          )}
                        />
                      )}
                    </Stack>
                  </Grid>

                  {/* Columna 3: Pago */}
                  <Grid size={{ xs: 12, md: 4 }}>
                    <Stack spacing={1.25}>
                      <Typography
                        variant="overline"
                        color="text.secondary"
                        sx={{ fontWeight: 700, letterSpacing: 0.6 }}
                      >
                        Pago
                      </Typography>
                      <Autocomplete
                        fullWidth
                        size="small"
                        options={cuentasBancarias}
                        value={
                          cuentasBancarias.find(
                            (cuenta) =>
                              cuenta.id === filtros.cuenta_bancaria_id,
                          ) ?? null
                        }
                        getOptionLabel={(cuenta) =>
                          `${cuenta.banco} · ${cuenta.nro_cuenta} · ${cuenta.nombre_cuenta}`
                        }
                        isOptionEqualToValue={(opcion, valor) =>
                          opcion.id === valor.id
                        }
                        onChange={(_evento, cuenta) =>
                          setFiltros((actual) => ({
                            ...actual,
                            cuenta_bancaria_id: cuenta?.id ?? "",
                          }))
                        }
                        renderOption={(props, cuenta) => {
                          const { key, ...opcionProps } = props;
                          return (
                            <Box
                              component="li"
                              key={key}
                              {...opcionProps}
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "flex-start",
                                justifyContent: "flex-start",
                                textAlign: "left",
                                width: "100%",
                                gap: 0.25,
                                py: 1,
                                px: 1.5,
                                "& .MuiTypography-root": { textAlign: "left" },
                              }}
                            >
                              <Typography
                                sx={{
                                  fontWeight: 800,
                                  fontSize: 14,
                                  color: "primary.main",
                                  lineHeight: 1.3,
                                  textAlign: "left",
                                  width: "100%",
                                }}
                              >
                                {cuenta.banco}
                              </Typography>
                              <Typography
                                variant="body2"
                                color="text.primary"
                                sx={{
                                  lineHeight: 1.35,
                                  textAlign: "left",
                                  width: "100%",
                                }}
                              >
                                {cuenta.nro_cuenta} · {cuenta.nombre_cuenta}
                              </Typography>
                            </Box>
                          );
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            size="small"
                            label="Cuenta bancaria"
                            placeholder="Buscar cuenta…"
                          />
                        )}
                        noOptionsText="No se encontraron cuentas"
                      />
                      {esAdministrador ? (
                        <TextField
                          fullWidth
                          select
                          size="small"
                          label="Usuario"
                          value={filtros.usuario_id}
                          onChange={(e) =>
                            setFiltros((actual) => ({
                              ...actual,
                              usuario_id: e.target.value,
                            }))
                          }
                        >
                          <MenuItem value="">Todos los usuarios</MenuItem>
                          {usuarios.map((usuario) => (
                            <MenuItem key={usuario.id} value={usuario.id}>
                              {usuario.nombre} · {usuario.username}
                            </MenuItem>
                          ))}
                        </TextField>
                      ) : null}
                    </Stack>
                  </Grid>
                </Grid>
              </>
            ) : null}

            <ActiveFilters filters={filtrosActivos} />

            <Divider />

            {/* Acciones */}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{
                justifyContent: "space-between",
                alignItems: { xs: "stretch", sm: "center" },
              }}
            >
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<FilterAltOffOutlinedIcon />}
                onClick={limpiar}
                sx={{ textTransform: "none" }}
              >
                Limpiar filtros
              </Button>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1}
                sx={{ alignItems: "center" }}
              >
                <Button
                  variant="outlined"
                  startIcon={
                    exportando === "pdf" ? (
                      <CircularProgress size={16} />
                    ) : (
                      <PictureAsPdfOutlinedIcon />
                    )
                  }
                  disabled={Boolean(exportando)}
                  onClick={() => void exportar("pdf")}
                  sx={{ textTransform: "none" }}
                >
                  Exportar PDF
                </Button>
                <Button
                  variant="outlined"
                  startIcon={
                    exportando === "excel" ? (
                      <CircularProgress size={16} />
                    ) : (
                      <TableViewOutlinedIcon />
                    )
                  }
                  disabled={Boolean(exportando)}
                  onClick={() => void exportar("excel")}
                  sx={{ textTransform: "none" }}
                >
                  Exportar Excel
                </Button>
              </Stack>
            </Stack>

            <Typography
              variant="caption"
              color={filtrosSucios ? "warning.main" : "text.secondary"}
              sx={{ textAlign: { xs: "left", sm: "right" } }}
            >
              {textoAlcanceExportacion}
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      {error ? (
        <Alert severity="error" onClose={() => setError("")}>
          {error}
        </Alert>
      ) : null}

      {filtrosSucios ? (
        <Alert severity="warning">
          Los filtros cambiaron desde la última búsqueda. Vuelva a buscar para
          actualizar la vista previa; la exportación usará los filtros actuales.
        </Alert>
      ) : null}

      {buscado ? (
        <>
          <Grid container spacing={1.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card
                variant="outlined"
                sx={{
                  borderRadius: 2,
                  borderLeft: "4px solid",
                  borderLeftColor: "primary.main",
                }}
              >
                <CardContent>
                  <Typography variant="overline" color="text.secondary">
                    Registros que coinciden
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 750 }}>
                    {total.toLocaleString("es-BO")}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {esVistaParcial
                      ? `La vista previa muestra los primeros ${filas.length} de ${total.toLocaleString("es-BO")} registros.`
                      : total === 0
                        ? "La búsqueda no devolvió registros."
                        : "Se muestran todos los registros encontrados."}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card
                variant="outlined"
                sx={{
                  borderRadius: 2,
                  borderLeft: "4px solid",
                  borderLeftColor: "success.main",
                }}
              >
                <CardContent>
                  <Typography variant="overline" color="text.secondary">
                    {filas.length === 0
                      ? "Sin registros en la vista previa"
                      : esVistaParcial
                        ? `Suma de los primeros ${filas.length} registros`
                        : "Total de los registros mostrados"}
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 750 }}>
                    {monto(totalEstimado)}
                  </Typography>
                  {esVistaParcial ? (
                    <Typography variant="caption" color="text.secondary">
                      La suma no incluye los registros fuera de la vista previa.
                    </Typography>
                  ) : null}
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Card variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
            <CardContent sx={{ pb: 1 }}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                sx={{
                  alignItems: { xs: "flex-start", sm: "center" },
                  justifyContent: "space-between",
                  gap: 1,
                }}
              >
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 750 }}>
                    Vista previa
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Revise los resultados antes de descargar.
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  color="primary"
                  variant="outlined"
                  label={
                    esVistaParcial
                      ? `Vista previa de ${filas.length} de ${total.toLocaleString("es-BO")}`
                      : `${total.toLocaleString("es-BO")} registros`
                  }
                />
              </Stack>
            </CardContent>
            <TableContainer sx={{ maxHeight: 560 }}>
              <Table
                stickyHeader
                size="small"
                aria-label="Vista previa del reporte"
              >
                <TableHead>
                  <TableRow>
                    {columnas.map(([clave, etiqueta]) => {
                      const esColumnaMonto =
                        clave === "total_pagar" || clave === "monto_total";
                      return (
                        <TableCell
                          key={clave}
                          align={esColumnaMonto ? "right" : "left"}
                          sx={{
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                            bgcolor: "grey.50",
                            borderBottom: "1px solid",
                            borderColor: "divider",
                          }}
                        >
                          {etiqueta}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filas.length ? (
                    filas.map((fila, indice) => (
                      <TableRow
                        hover
                        key={`${fila.nro_tramite}-${indice}`}
                        sx={{
                          "&:nth-of-type(even)": {
                            bgcolor: "grey.50",
                          },
                        }}
                      >
                        {columnas.map(([clave]) => {
                          const esColumnaMonto =
                            clave === "total_pagar" || clave === "monto_total";
                          return (
                            <TableCell
                              key={clave}
                              align={esColumnaMonto ? "right" : "left"}
                              sx={{
                                minWidth: clave === "titular" ? 180 : 120,
                                fontVariantNumeric: esColumnaMonto
                                  ? "tabular-nums"
                                  : undefined,
                              }}
                            >
                              {esColumnaMonto
                                ? monto(fila[clave])
                                : texto(fila[clave])}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={columnas.length}
                        align="center"
                        sx={{ py: 5, color: "text.secondary" }}
                      >
                        No se encontraron trámites con esos filtros.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </>
      ) : (
        <EmptyState
          title="Aún no hay resultados"
          description="Configure los filtros y seleccione Buscar para revisar la vista previa. También puede exportar los registros que coincidan con los filtros actuales."
          icon={<SearchOutlinedIcon color="primary" sx={{ fontSize: 48 }} />}
          minHeight={260}
        />
      )}
    </Stack>
  );
}

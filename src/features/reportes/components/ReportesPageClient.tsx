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
  "SOLICITUD",
  "REGISTRADO",
  "DOCUMENTOS",
  "PARTICIPANTES",
  "BIEN_SERVICIOS",
  "LIQUIDACION",
  "PAGO",
  "FINALIZACION",
  "EN_PROCESO",
  "FINALIZADO",
  "ANULADO",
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
  const titulo = esTributaria
    ? "Reporte tributario"
    : "Reporte de trámites aranceles";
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

  useEffect(() => {
    let activo = true;
    void Promise.all([
      listarCuentasBancariasReporteAction(modulo),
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
    setCargando(true);
    setError("");
    const resultado = await listarReporteAction(modulo, filtros);
    setCargando(false);
    setBuscado(true);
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
    setError("");
  }

  async function exportar(formato: FormatoReporte) {
    setExportando(formato);
    setError("");
    const resultado = await exportarReporteAction(modulo, formato, filtros);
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
      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Stack spacing={2.25}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 750 }}>
                Encuentre y exporte información
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.4 }}
              >
                Filtre por fecha de ingreso, fecha de liquidación, arancel o
                estado. Los archivos respetan estos filtros.
              </Typography>
            </Box>
            <Grid container spacing={1.5}>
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
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Ingreso del trámite desde"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={filtros.fecha_desde}
                  onChange={(e) =>
                    setFiltros((actual) => ({
                      ...actual,
                      fecha_desde: e.target.value,
                    }))
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Ingreso del trámite hasta"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={filtros.fecha_hasta}
                  onChange={(e) =>
                    setFiltros((actual) => ({
                      ...actual,
                      fecha_hasta: e.target.value,
                    }))
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Fecha de liquidación desde"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={filtros.fecha_liquidacion_desde}
                  onChange={(e) =>
                    setFiltros((actual) => ({
                      ...actual,
                      fecha_liquidacion_desde: e.target.value,
                    }))
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Fecha de liquidación hasta"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={filtros.fecha_liquidacion_hasta}
                  onChange={(e) =>
                    setFiltros((actual) => ({
                      ...actual,
                      fecha_liquidacion_hasta: e.target.value,
                    }))
                  }
                />
              </Grid>
              {esTributaria ? (
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
                </Grid>
              ) : null}
              {esTributaria ? (
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
                </Grid>
              ) : null}
              {esTributaria ? (
                <Grid size={{ xs: 12, sm: 6, md: 2 }}>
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
                </Grid>
              ) : null}
              {esAdministrador ? (
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
                </Grid>
              ) : null}
              {!esTributaria ? (
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <Autocomplete
                    multiple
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
                        <li key={key} {...optionProps}>
                          <Checkbox
                            checked={selected}
                            size="small"
                            sx={{ mr: 1 }}
                          />
                          {detalle.nro_arancel} · {detalle.descripcion}
                        </li>
                      );
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        size="small"
                        label="Arancel detallado"
                        placeholder="Buscar y seleccionar uno o varios"
                      />
                    )}
                  />
                </Grid>
              ) : null}
              <Grid size={{ xs: 12, sm: 6, md: esTributaria ? 2 : 4 }}>
                <TextField
                  fullWidth
                  select
                  size="small"
                  label="Cuenta bancaria"
                  value={filtros.cuenta_bancaria_id}
                  onChange={(e) =>
                    setFiltros((actual) => ({
                      ...actual,
                      cuenta_bancaria_id: e.target.value,
                    }))
                  }
                >
                  <MenuItem value="">Todas las cuentas</MenuItem>
                  {cuentasBancarias.map((cuenta) => (
                    <MenuItem key={cuenta.id} value={cuenta.id}>
                      {cuenta.banco} · {cuenta.nro_cuenta} ·{" "}
                      {cuenta.nombre_cuenta}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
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
            </Grid>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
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
              >
                Limpiar filtros
              </Button>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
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
                >
                  Exportar Excel
                </Button>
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
                >
                  {cargando ? "Buscando..." : "Buscar"}
                </Button>
              </Stack>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {error ? (
        <Alert severity="error" onClose={() => setError("")}>
          {error}
        </Alert>
      ) : null}

      {buscado ? (
        <>
          <Grid container spacing={1.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card variant="outlined" sx={{ borderRadius: 2.5 }}>
                <CardContent>
                  <Typography variant="overline" color="text.secondary">
                    Registros encontrados
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 750 }}>
                    {total.toLocaleString("es-BO")}
                  </Typography>
                  {total > filas.length ? (
                    <Typography variant="caption" color="text.secondary">
                      Vista previa de los primeros {filas.length} registros
                    </Typography>
                  ) : null}
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card variant="outlined" sx={{ borderRadius: 2.5 }}>
                <CardContent>
                  <Typography variant="overline" color="text.secondary">
                    Total en vista previa
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 750 }}>
                    {monto(totalEstimado)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
          <Card variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
            <CardContent sx={{ pb: 1 }}>
              <Stack
                direction="row"
                sx={{
                  alignItems: "center",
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
                  label={`${total} registros`}
                />
              </Stack>
            </CardContent>
            <TableContainer sx={{ maxHeight: 560 }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    {columnas.map(([clave, etiqueta]) => (
                      <TableCell
                        key={clave}
                        sx={{
                          fontWeight: 700,
                          whiteSpace: "nowrap",
                          bgcolor: "background.default",
                        }}
                      >
                        {etiqueta}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filas.length ? (
                    filas.map((fila, indice) => (
                      <TableRow hover key={`${fila.nro_tramite}-${indice}`}>
                        {columnas.map(([clave]) => (
                          <TableCell
                            key={clave}
                            sx={{ minWidth: clave === "titular" ? 180 : 120 }}
                          >
                            {clave === "total_pagar" || clave === "monto_total"
                              ? monto(fila[clave])
                              : texto(fila[clave])}
                          </TableCell>
                        ))}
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
        <Alert severity="info" variant="outlined">
          Configure los filtros y seleccione <strong>Buscar</strong> para
          revisar los resultados. Puede exportar todos los registros que
          coincidan con sus filtros.
        </Alert>
      )}
    </Stack>
  );
}

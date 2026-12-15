"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import { useToast } from "@/common/components/ToastProvider";
import type { ChipProps } from "@mui/material/Chip";
import type { GridColDef } from "@mui/x-data-grid";
import { DataTable } from "@/common/components/DataTable";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
import type { ParametrosListado } from "@/features/seguridad/comun/tipos";
import { PASOS_ATENCION } from "@/features/tributaria/atencion/tipos";
import {
  listarSubtiposTramiteAtencionAction,
  listarTiposTramiteAtencionAction,
} from "@/features/tributaria/atencion/acciones";
import type {
  SubtipoTramiteAtencion,
  TipoTramiteAtencion,
} from "@/features/tributaria/atencion/tipos-api";
import { listarTransmisionesAction } from "../acciones";
import { obtenerFormularioDeclaracionTributariaActionTR } from "@/features/tributaria/atencion/acciones-tributaria";
import type { Transmision } from "../tipos";

type ColorEstado = NonNullable<ChipProps["color"]>;
type TipoBienFiltro = "" | "INMUEBLE" | "MUEBLE";

function normalizar(valor: string | null | undefined): string {
  return valor?.trim().toUpperCase().replace(/[\s-]+/g, "_") ?? "";
}

function fechaCorta(valor: string | null | undefined): string {
  if (!valor) return "—";
  const [anio, mes, dia] = valor.slice(0, 10).split("-");
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : "—";
}

function colorPaso(valor: string | null | undefined): ColorEstado {
  switch (normalizar(valor)) {
    case "DOCUMENTOS":
      return "warning";
    case "PARTICIPANTES":
      return "secondary";
    case "BIEN_SERVICIOS":
      return "info";
    case "LIQUIDACION":
      return "primary";
    case "PAGO":
      return "warning";
    case "FINALIZACION":
    case "FINALIZADO":
      return "success";
    case "SOLICITUD":
    default:
      return "default";
  }
}

function TextoCelda({ texto, destacado = false }: { texto: string; destacado?: boolean }) {
  return (
    <Tooltip title={texto} placement="top-start">
      <Typography
        variant="body2"
        noWrap
        sx={{ width: "100%", minWidth: 0, fontWeight: destacado ? 650 : 400, lineHeight: 1.35 }}
      >
        {texto}
      </Typography>
    </Tooltip>
  );
}

/** Determina si una transmisión es de inmueble o mueble. */
function tipoBienDe(row: Transmision): "INMUEBLE" | "MUEBLE" | null {
  if (row.inmueble_id || row.inmueble_datos) return "INMUEBLE";
  if (row.mueble_id || row.mueble_datos) return "MUEBLE";
  return null;
}

/** Fila principal del bien (dirección / marca + modelo / descripción). */
function descripcionBien(row: Transmision): string {
  if (row.inmueble_datos) {
    const d = row.inmueble_datos;
    return d.direccion || `Inmueble ${d.numero_inmueble}` || "Inmueble registrado";
  }
  if (row.mueble_datos) {
    const d = row.mueble_datos;
    const marcaModelo = [d.marca, d.modelo].filter(Boolean).join(" ");
    return marcaModelo || d.descripcion || d.tipo_bien || `Mueble ${d.numero_mueble}`;
  }
  return "Pendiente de registro";
}

/** Identificador secundario (catastro / placa / matrícula). */
function identificadorBien(row: Transmision): string {
  if (row.inmueble_datos) {
    const d = row.inmueble_datos;
    if (d.codigo_catastral) return `Catastro ${d.codigo_catastral}`;
    if (d.folio_real) return `Folio ${d.folio_real}`;
    return "Sin catastro";
  }
  if (row.mueble_datos) {
    const d = row.mueble_datos;
    if (d.placa) return `Placa ${d.placa}`;
    if (d.matricula) return `Matrícula ${d.matricula}`;
    return "Sin placa / matrícula";
  }
  return "—";
}

export function TablaTransmisiones() {
  const toast = useToast();
  const [cargandoPdfId, setCargandoPdfId] = useState<string | null>(null);
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [htmlFormulario, setHtmlFormulario] = useState("");
  const [papelFormulario, setPapelFormulario] = useState<"oficio" | "carta">("oficio");
  const [tipoBienFormulario, setTipoBienFormulario] = useState<"INMUEBLE" | "MUEBLE" | null>(null);
  const iframeFormulario = useRef<HTMLIFrameElement>(null);
  const [tipoTramiteId, setTipoTramiteId] = useState("");
  const [subtipoTramiteId, setSubtipoTramiteId] = useState("");
  const [tipoBien, setTipoBien] = useState<TipoBienFiltro>("");
  const [tipos, setTipos] = useState<TipoTramiteAtencion[]>([]);
  const [subtipos, setSubtipos] = useState<SubtipoTramiteAtencion[]>([]);
  const [cargandoTipos, setCargandoTipos] = useState(true);
  const [cargandoSubtipos, setCargandoSubtipos] = useState(false);
  const [errorCatalogos, setErrorCatalogos] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    void listarTiposTramiteAtencionAction()
      .then((resultado) => {
        if (!vigente) return;
        if (resultado.ok) setTipos(resultado.opciones);
        else setErrorCatalogos(resultado.mensaje);
        setCargandoTipos(false);
      })
      .catch(() => {
        if (!vigente) return;
        setErrorCatalogos("No se pudieron cargar los tipos de trámite.");
        setCargandoTipos(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  useEffect(() => {
    if (!tipoTramiteId) {
      setSubtipos([]);
      setSubtipoTramiteId("");
      setCargandoSubtipos(false);
      return;
    }
    let vigente = true;
    setCargandoSubtipos(true);
    void listarSubtiposTramiteAtencionAction(tipoTramiteId)
      .then((resultado) => {
        if (!vigente) return;
        if (resultado.ok) setSubtipos(resultado.opciones);
        else {
          setSubtipos([]);
          setErrorCatalogos(resultado.mensaje);
        }
        setCargandoSubtipos(false);
      })
      .catch(() => {
        if (!vigente) return;
        setSubtipos([]);
        setErrorCatalogos("No se pudieron cargar los subtipos del trámite.");
        setCargandoSubtipos(false);
      });
    return () => {
      vigente = false;
    };
  }, [tipoTramiteId]);

  const cargar = useMemo(
    () => (parametros: ParametrosListado) =>
      listarTransmisionesAction({
        ...parametros,
        tipo_tramite_id: tipoTramiteId || undefined,
        subtipo_tramite_id: subtipoTramiteId || undefined,
        tipo_bien: tipoBien || undefined,
      }),
    [tipoTramiteId, subtipoTramiteId, tipoBien],
  );

  const listado = useListadoSeguridad<Transmision>(cargar, {
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "DESC",
  });

  const abrirFormulario = useCallback(
    async (transmisionId: string, tipoBien: "INMUEBLE" | "MUEBLE" | null) => {
      setCargandoPdfId(transmisionId);
      try {
        const resultado = await obtenerFormularioDeclaracionTributariaActionTR(transmisionId);
        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }
        setHtmlFormulario(resultado.html);
        setTipoBienFormulario(tipoBien);
        setPapelFormulario("oficio");
        setFormularioAbierto(true);
      } catch {
        toast.error("No se pudo generar el formulario. Intente nuevamente.");
      } finally {
        setCargandoPdfId(null);
      }
    },
    [toast],
  );

  const columnas = useMemo<GridColDef<Transmision>[]>(
    () => [
      {
        field: "nro_tramite",
        headerName: "N.º de trámite",
        minWidth: 132,
        flex: 0.8,
        valueGetter: (_value, row) => row.nro_tramite || row.tramite_id,
        renderCell: ({ value }) => <TextoCelda texto={String(value ?? "—")} destacado />,
      },
      {
        field: "persona_nombre",
        headerName: "Solicitante",
        minWidth: 180,
        flex: 1.15,
        renderCell: ({ row }) => (
          <Stack spacing={0.2} sx={{ width: "100%", minWidth: 0, overflow: "hidden" }}>
            <TextoCelda texto={row.persona_nombre || "Sin solicitante"} destacado />
            <Typography variant="caption" color="text.secondary" noWrap sx={{ lineHeight: 1.2 }}>
              {row.persona_documento || "Documento no registrado"}
            </Typography>
          </Stack>
        ),
      },
      {
        field: "tipo_tramite_nombre",
        headerName: "Tipo de trámite",
        minWidth: 150,
        flex: 0.95,
        renderCell: ({ value }) => <TextoCelda texto={String(value ?? "—")} />,
      },
      {
        field: "subtipo_tramite_nombre",
        headerName: "Subtipo",
        minWidth: 155,
        flex: 1,
        renderCell: ({ value }) => <TextoCelda texto={String(value ?? "—")} />,
      },
      {
        field: "tipo_bien",
        headerName: "Tipo de bien",
        minWidth: 120,
        flex: 0.75,
        valueGetter: (_value, row) => tipoBienDe(row),
        renderCell: ({ row }) => {
          const tipo = tipoBienDe(row);
          if (!tipo) {
            return (
              <Chip
                size="small"
                variant="outlined"
                label="Pendiente"
                color="default"
                sx={{ fontWeight: 600 }}
              />
            );
          }
          return (
            <Chip
              size="small"
              label={tipo === "INMUEBLE" ? "Inmueble" : "Mueble"}
              color={tipo === "INMUEBLE" ? "primary" : "success"}
              sx={{ fontWeight: 600 }}
            />
          );
        },
      },
      {
        field: "bien_descripcion",
        headerName: "Bien asociado",
        minWidth: 220,
        flex: 1.3,
        valueGetter: (_value, row) => descripcionBien(row),
        renderCell: ({ row }) => (
          <Stack spacing={0.2} sx={{ width: "100%", minWidth: 0, overflow: "hidden" }}>
            <TextoCelda texto={descripcionBien(row)} destacado />
            <Typography variant="caption" color="text.secondary" noWrap sx={{ lineHeight: 1.2 }}>
              {identificadorBien(row)}
            </Typography>
          </Stack>
        ),
      },
      {
        field: "fecha_ingreso",
        headerName: "Recepción",
        minWidth: 120,
        flex: 0.75,
        valueFormatter: (value) => fechaCorta(value ? String(value) : null),
      },
      {
        field: "estado_tramite",
        headerName: "Estado de trámite",
        minWidth: 150,
        flex: 0.95,
        valueGetter: (_value, row) => {
          const paso = normalizar(row.estado_tramite) || "SOLICITUD";
          if (paso === "FINALIZADO") return "Finalizado";
          return PASOS_ATENCION.find((item) => item.id.toUpperCase() === paso)?.titulo ?? "Solicitud y persona";
        },
        renderCell: ({ row, value }) => (
          <Chip
            size="small"
            variant="outlined"
            label={String(value ?? "Solicitud y persona")}
            color={colorPaso(row.estado_tramite)}
            sx={{ fontWeight: 600, maxWidth: "100%", bgcolor: "background.paper", "& .MuiChip-label": { overflow: "hidden", textOverflow: "ellipsis" } }}
          />
        ),
      },
      {
        field: "acciones",
        headerName: "Acciones",
        minWidth: 188,
        flex: 1,
        sortable: false,
        filterable: false,
        renderCell: ({ row }) => (
          <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
            <Tooltip title="Ver detalle completo">
              <IconButton
                component={Link}
                href={`/tributaria/transmision/${encodeURIComponent(row.id)}`}
                size="small"
                aria-label={`Ver detalle del trámite ${row.nro_tramite ?? ""}`}
              >
                <VisibilityOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            {normalizar(row.estado_tramite) === "FINALIZADO" && normalizar(row.estado_pago) === "PAGADO" ? (
              <Tooltip title="Imprimir / guardar formulario como PDF">
                <span>
                  <IconButton
                    size="small"
                    aria-label={`Generar formulario PDF del trámite ${row.nro_tramite ?? ""}`}
                    disabled={cargandoPdfId === row.id}
                    onClick={() => void abrirFormulario(row.id, tipoBienDe(row))}
                    color="error"
                  >
                    {cargandoPdfId === row.id ? (
                      <CircularProgress size={17} />
                    ) : (
                      <PictureAsPdfOutlinedIcon fontSize="small" />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
            ) : null}
            {normalizar(row.estado_tramite) !== "FINALIZADO" ? (
              <Button
                component={Link}
                href={`/tributaria/atencion?transmisionId=${encodeURIComponent(row.id)}`}
                size="small"
                variant="outlined"
                sx={{ whiteSpace: "nowrap", fontWeight: 650 }}
              >
                Continuar
              </Button>
            ) : null}
          </Stack>
        ),
      },
    ],
    [abrirFormulario, cargandoPdfId],
  );

  return (
    <>
      {listado.error ? <Alert severity="error" sx={{ mb: 2 }}>{listado.error}</Alert> : null}
      {errorCatalogos ? <Alert severity="warning" sx={{ mb: 2 }} onClose={() => setErrorCatalogos(null)}>{errorCatalogos}</Alert> : null}
      <Paper variant="outlined" sx={{ p: { xs: 1.5, md: 2 }, mb: 2, borderRadius: 2 }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { sm: "center" }, mb: 1.5 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Filtros de trámite</Typography>
            <Typography variant="body2" color="text.secondary">Seleccione un tipo para filtrar y, si lo necesita, precise el subtipo o el tipo de bien.</Typography>
          </Box>
          {cargandoTipos ? <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}><CircularProgress size={18} /><Typography variant="body2">Cargando catálogos…</Typography></Stack> : null}
          <Tooltip title="Restablecer filtros y búsqueda">
            <span>
              <IconButton
                aria-label="Restablecer filtros y búsqueda"
                color="primary"
                onClick={() => {
                  setTipoTramiteId("");
                  setSubtipoTramiteId("");
                  setTipoBien("");
                  listado.limpiarFiltrosYRecargar();
                }}
                disabled={!tipoTramiteId && !subtipoTramiteId && !tipoBien && !listado.busqueda.trim() && listado.parametros.page === 1}
                sx={{ border: 1, borderColor: "divider" }}
              >
                <RestartAltIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" },
            gap: 1.5,
          }}
        >
          <TextField
            select
            label="Tipo de trámite"
            size="small"
            value={tipoTramiteId}
            onChange={(event) => {
              const id = event.target.value;
              setTipoTramiteId(id);
              setSubtipoTramiteId("");
              listado.actualizarFiltro("tipo_tramite_id", id || undefined);
              listado.actualizarFiltro("subtipo_tramite_id", undefined);
            }}
            disabled={cargandoTipos}
          >
            <MenuItem value="">Todos los tipos</MenuItem>
            {tipos.map((tipo) => (
              <MenuItem key={tipo.id} value={tipo.id}>{tipo.nombre}</MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Subtipo de trámite"
            size="small"
            value={subtipoTramiteId}
            disabled={!tipoTramiteId || cargandoSubtipos}
            onChange={(event) => {
              const id = event.target.value;
              setSubtipoTramiteId(id);
              listado.actualizarFiltro("subtipo_tramite_id", id || undefined);
            }}
          >
            <MenuItem value="">Todos los subtipos</MenuItem>
            {subtipos.map((subtipo) => (
              <MenuItem key={subtipo.id} value={subtipo.id}>{subtipo.nombre}</MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Tipo de bien"
            size="small"
            value={tipoBien}
            onChange={(event) => {
              const valor = event.target.value as TipoBienFiltro;
              setTipoBien(valor);
              listado.actualizarFiltro("tipo_bien", valor || undefined);
            }}
          >
            <MenuItem value="">Todos los bienes</MenuItem>
            <MenuItem value="INMUEBLE">Inmuebles</MenuItem>
            <MenuItem value="MUEBLE">Muebles</MenuItem>
          </TextField>
        </Box>
      </Paper>
      <DataTable<Transmision>
        rows={listado.filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={listado.busqueda}
        onSearchChange={listado.setBusqueda}
        searchPlaceholder="Buscar por trámite, persona, documento o bien…"
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(m) => listado.cambiarOrden(m[0]?.field, m[0]?.sort === "asc" ? "ASC" : "DESC")}
        minHeight={350}
        density="standard"
      />
      <Dialog
        open={formularioAbierto}
        onClose={() => setFormularioAbierto(false)}
        fullWidth
        maxWidth="xl"
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {tipoBienFormulario === "INMUEBLE"
            ? "Formulario 01 · Declaración jurada"
            : tipoBienFormulario === "MUEBLE"
              ? "Formulario 02 · Declaración jurada"
              : "Formulario de declaración jurada"}
          <IconButton aria-label="Cerrar formulario" onClick={() => setFormularioAbierto(false)} size="small">
            <CloseOutlinedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0, height: { xs: "68vh", md: "78vh" } }}>
          <iframe
            ref={iframeFormulario}
            title="Formulario tributario"
            srcDoc={htmlFormulario}
            style={{ width: "100%", height: "100%", border: 0 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 1.5, gap: 1 }}>
          <FormControlLabel
            control={
              <Switch
                checked={papelFormulario === "carta"}
onChange={(_, checked) => {
  const nuevo = checked ? "carta" : "oficio";
  setPapelFormulario(nuevo);
  const doc = iframeFormulario.current?.contentDocument;
  if (doc) {
    const style = doc.getElementById("page-size") as HTMLStyleElement | null;
    if (style) {
      const size = nuevo === "carta" ? "279.4mm 215.9mm" : "330mm 216mm";
      style.textContent = `@page{size:${size};margin:0}`;
    }
  }
}}
                color="primary"
              />
            }
            label={
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {papelFormulario === "carta" ? "Carta horizontal" : "Oficio horizontal"}
              </Typography>
            }
            sx={{ mr: 2 }}
          />
          <Box sx={{ flex: 1 }} />
          <Button onClick={() => setFormularioAbierto(false)} startIcon={<CloseOutlinedIcon />} sx={{ textTransform: "none" }}>
            Cerrar
          </Button>
          <Button
            variant="contained"
            onClick={() => iframeFormulario.current?.contentWindow?.print()}
            startIcon={<PrintOutlinedIcon />}
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            {tipoBienFormulario === "INMUEBLE"
              ? "Imprimir Formulario 01"
              : tipoBienFormulario === "MUEBLE"
                ? "Imprimir Formulario 02"
                : "Imprimir / Guardar PDF"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

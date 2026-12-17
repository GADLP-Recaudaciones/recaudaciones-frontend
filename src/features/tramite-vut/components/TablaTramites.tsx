"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { GridColDef } from "@mui/x-data-grid";
import {
  Alert,
  Button,
  Chip,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import MoreVertOutlinedIcon from "@mui/icons-material/MoreVertOutlined";
import { DataTable } from "@/common/components/DataTable";
import { ActiveFilters } from "@/common/components/ActiveFilters";
import { DateField } from "@/common/components/DateField";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
import type { ParametrosListado } from "@/features/seguridad/comun/tipos";
import { RUTAS } from "@/features/seguridad/comun/constantes";
import {
  listarTramitesVutActionTA,
  obtenerDisponiblesNuevaLiquidacionActionTA,
} from "../acciones";
import { FinalizarTramiteVut } from "./FinalizarTramiteVut";
import type { Tramite } from "../tipos";

const ETAPAS = [
  "REGISTRADO",
  "DOCUMENTOS",
  "LIQUIDACION",
  "PAGO",
  "FINALIZACION",
  "CONCLUIDO",
  "FINALIZADO",
] as const;

function pasoTramite(estado: string) {
  switch (estado) {
    case "REGISTRADO":
      return "Registrado";
    case "DOCUMENTOS":
      return "Documentos";
    case "LIQUIDACION":
      return "Liquidación";
    case "PAGO":
      return "Pago";
    case "FINALIZACION":
      return "Finalización";
    case "CONCLUIDO":
      return "Concluido";
    case "FINALIZADO":
      return "Finalizado";
    default:
      return estado.replaceAll("_", " ");
  }
}

function colorEstadoTramite(
  estado: string,
): "default" | "info" | "warning" | "secondary" | "primary" | "success" {
  switch (estado) {
    case "REGISTRADO":
      return "default";
    case "DOCUMENTOS":
      return "info";
    case "LIQUIDACION":
      return "warning";
    case "PAGO":
      return "secondary";
    case "FINALIZACION":
      return "primary";
    case "CONCLUIDO":
      return "success";
    case "FINALIZADO":
      return "success";
    default:
      return "default";
  }
}

function rutaContinuar(tramite: Tramite) {
  const base = `/tramite-aranceles/expedientes/${encodeURIComponent(tramite.id)}`;
  switch (tramite.estado_tramite) {
    case "LIQUIDACION":
      return `${base}/liquidacion`;
    case "PAGO":
      return `${base}/pago`;
    case "FINALIZACION":
    case "CONCLUIDO":
      return `${base}/finalizacion`;
    case "FINALIZADO":
      return `${base}/resumen`;
    default:
      return base;
  }
}

function fechaCorta(valor: string | null | undefined) {
  if (!valor) return "—";
  const fecha = new Date(`${valor}T12:00:00`);
  return Number.isNaN(fecha.getTime())
    ? "—"
    : fecha.toLocaleDateString("es-BO");
}

function TextoCelda({
  texto,
  destacado = false,
}: {
  texto: string;
  destacado?: boolean;
}) {
  return (
    <Stack
      spacing={0.2}
      sx={{
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
        justifyContent: "center",
        height: "100%",
      }}
    >
      <Tooltip title={texto} placement="top-start">
        <Typography
          variant="body2"
          noWrap
          sx={{ fontWeight: destacado ? 700 : 400, lineHeight: 1.35 }}
        >
          {texto || "—"}
        </Typography>
      </Tooltip>
    </Stack>
  );
}

export function TablaTramites() {
  const router = useRouter();
  const theme = useTheme();
  const mostrarSecundarias = useMediaQuery(theme.breakpoints.up("xl"), {
    noSsr: true,
  });
  const [menuAcciones, setMenuAcciones] = useState<{
    anchorEl: HTMLElement;
    tramite: Tramite;
  } | null>(null);
  const [disponiblesNuevaLiq, setDisponiblesNuevaLiq] = useState<
    Record<string, boolean>
  >({});
  const [consultandoNuevaLiq, setConsultandoNuevaLiq] = useState<string | null>(
    null,
  );

  async function abrirMenuAcciones(
    anchorEl: HTMLElement,
    tramite: Tramite,
  ) {
    setMenuAcciones({ anchorEl, tramite });
    if (
      tramite.estado_tramite === "CONCLUIDO" &&
      disponiblesNuevaLiq[tramite.id] === undefined
    ) {
      setConsultandoNuevaLiq(tramite.id);
      const resultado =
        await obtenerDisponiblesNuevaLiquidacionActionTA(tramite.id);
      setConsultandoNuevaLiq(null);
      setDisponiblesNuevaLiq((actual) => ({
        ...actual,
        [tramite.id]: resultado.ok ? resultado.puedeNuevaLiquidacion : false,
      }));
    }
  }

  const cargar = useCallback(
    (params: ParametrosListado) => listarTramitesVutActionTA(params),
    [],
  );
  const listado = useListadoSeguridad<Tramite>(cargar, {
    limit: 20,
    sortBy: "fecha_ingreso",
    sortOrder: "DESC",
  });
  const recargar = listado.recargar;

  const etapa = listado.parametros.estado_tramite ?? "TODOS";
  const desde = listado.parametros.startDate ?? "";
  const busqueda = listado.busqueda.trim();
  const hayFiltros = busqueda !== "" || etapa !== "TODOS" || Boolean(desde);

  const filtrosActivos = [
    ...(busqueda
      ? [
          {
            key: "busqueda",
            label:
              busqueda.length > 32
                ? `Búsqueda: “${busqueda.slice(0, 32)}…”`
                : `Búsqueda: “${busqueda}”`,
            onRemove: () => listado.setBusqueda(""),
          },
        ]
      : []),
    ...(etapa !== "TODOS"
      ? [
          {
            key: "estado_tramite",
            label: `Etapa: ${pasoTramite(etapa)}`,
            onRemove: () => listado.actualizarFiltro("estado_tramite", undefined),
          },
        ]
      : []),
    ...(desde
      ? [
          {
            key: "startDate",
            label: `Ingreso desde: ${fechaCorta(desde)}`,
            onRemove: () => listado.actualizarFiltro("startDate", undefined),
          },
        ]
      : []),
  ];

  const columnVisibilityModel = useMemo(
    () => ({
      documento: mostrarSecundarias,
      gestion: mostrarSecundarias,
    }),
    [mostrarSecundarias],
  );

  const columnas = useMemo<GridColDef<Tramite>[]>(
    () => [
      {
        field: "nro_tramite",
        headerName: "N.º trámite",
        minWidth: 130,
        flex: 0.8,
        renderCell: ({ value }) => (
          <TextoCelda texto={String(value ?? "—")} destacado />
        ),
      },
      {
        field: "tipo_tramite",
        headerName: "Tipo de atención",
        minWidth: 160,
        flex: 1,
        sortable: false,
        valueGetter: (_value, row) => row.tipo_tramite?.nombre ?? "—",
        renderCell: ({ value }) => (
          <TextoCelda texto={String(value ?? "—")} />
        ),
      },
      {
        field: "titular",
        headerName: "Titular",
        minWidth: 190,
        flex: 1.1,
        sortable: false,
        valueGetter: (_value, row) => row.titular?.nombre ?? "—",
        renderCell: ({ value }) => (
          <TextoCelda texto={String(value ?? "—")} destacado />
        ),
      },
      {
        field: "documento",
        headerName: "Documento",
        minWidth: 130,
        sortable: false,
        valueGetter: (_value, row) => row.titular?.documento ?? "—",
      },
      {
        field: "fecha_ingreso",
        headerName: "Fecha de recepción",
        minWidth: 130,
        renderCell: ({ value }) => fechaCorta(value as string),
      },
      {
        field: "gestion",
        headerName: "Gestión",
        minWidth: 80,
        align: "center",
        headerAlign: "center",
      },
      {
        field: "estado_tramite",
        headerName: "Etapa del trámite",
        minWidth: 130,
        renderCell: ({ row }) => (
          <Chip
            size="small"
            label={pasoTramite(row.estado_tramite)}
            color={colorEstadoTramite(row.estado_tramite)}
            variant={
              ["CONCLUIDO", "FINALIZADO"].includes(row.estado_tramite)
                ? "filled"
                : "outlined"
            }
            sx={{ fontWeight: 600 }}
          />
        ),
      },
      {
        field: "acciones",
        headerName: "Atención",
        minWidth: 200,
        sortable: false,
        filterable: false,
        renderCell: ({ row }) => (
          <Stack
            direction="row"
            spacing={0.5}
            sx={{ alignItems: "center", height: "100%" }}
          >
            {row.estado_tramite !== "FINALIZADO" ? (
              <Button
                component={Link}
                href={rutaContinuar(row)}
                size="small"
                variant="outlined"
                sx={{ fontWeight: 650 }}
              >
                Continuar
              </Button>
            ) : null}
            {row.estado_tramite === "CONCLUIDO" ? (
              <FinalizarTramiteVut
                tramiteId={row.id}
                nroTramite={row.nro_tramite}
                onFinalizado={recargar}
                compact
              />
            ) : null}
            <Tooltip title="Más acciones">
              <IconButton
                size="small"
                aria-label={`Más acciones para el trámite ${row.nro_tramite}`}
                onClick={(event) =>
                  void abrirMenuAcciones(event.currentTarget, row)
                }
              >
                <MoreVertOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        ),
      },
    ],
    [recargar],
  );

  return (
    <>
      {listado.error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {listado.error}
        </Alert>
      ) : null}

      <ActiveFilters filters={filtrosActivos} />

      <DataTable<Tramite>
        rows={listado.filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={listado.busqueda}
        onSearchChange={listado.setBusqueda}
        searchPlaceholder="Buscar por número de trámite o persona…"
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(model) =>
          listado.cambiarOrden(
            model[0]?.field,
            model[0]?.sort === "asc" ? "ASC" : "DESC",
          )
        }
        onCreate={() => router.push(RUTAS.tramiteVutAtencion)}
        createLabel="Iniciar atención"
        onRefresh={listado.limpiarFiltrosYRecargar}
        filtersActive={hayFiltros}
        ariaLabel="Atenciones de trámites de aranceles"
        density="compact"
        columnVisibilityModel={columnVisibilityModel}
        extraToolbar={
          <>
            <TextField
              select
              fullWidth
              size="small"
              label="Etapa"
              value={etapa}
              onChange={(event) =>
                listado.actualizarFiltro(
                  "estado_tramite",
                  event.target.value === "TODOS"
                    ? undefined
                    : event.target.value,
                )
              }
            >
              <MenuItem value="TODOS">Todas</MenuItem>
              {ETAPAS.map((valor) => (
                <MenuItem key={valor} value={valor}>
                  {pasoTramite(valor)}
                </MenuItem>
              ))}
            </TextField>
            <DateField
              label="Ingreso desde"
              size="small"
              value={desde}
              onChange={(valor) =>
                listado.actualizarFiltro("startDate", valor || undefined)
              }
            />
          </>
        }
        minHeight={430}
      />

      <Menu
        open={Boolean(menuAcciones)}
        anchorEl={menuAcciones?.anchorEl}
        onClose={() => setMenuAcciones(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {menuAcciones ? (
          <MenuItem
            component={Link}
            href={`/tramite-aranceles/expedientes/${encodeURIComponent(menuAcciones.tramite.id)}/resumen`}
            onClick={() => setMenuAcciones(null)}
          >
            <ListItemIcon>
              <VisibilityOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Ver resumen</ListItemText>
          </MenuItem>
        ) : null}
        {menuAcciones?.tramite.estado_tramite === "CONCLUIDO" ? (
          consultandoNuevaLiq === menuAcciones.tramite.id ? (
            <MenuItem disabled>
              <ListItemIcon>
                <AddCircleOutlineOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Verificando disponibilidad…</ListItemText>
            </MenuItem>
          ) : disponiblesNuevaLiq[menuAcciones.tramite.id] ? (
            <MenuItem
              component={Link}
              href={`/tramite-aranceles/expedientes/${encodeURIComponent(menuAcciones.tramite.id)}/nueva-liquidacion`}
              onClick={() => setMenuAcciones(null)}
            >
              <ListItemIcon>
                <AddCircleOutlineOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Nueva liquidación</ListItemText>
            </MenuItem>
          ) : (
            <MenuItem disabled>
              <ListItemIcon>
                <AddCircleOutlineOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Sin aranceles adicionales</ListItemText>
            </MenuItem>
          )
        ) : null}
      </Menu>
    </>
  );
}

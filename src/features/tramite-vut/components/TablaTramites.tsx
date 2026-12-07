"use client";

import Link from "next/link";
import { useCallback, useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import {
  Alert,
  Box,
  Button,
  Chip,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import { DataTable } from "@/common/components/DataTable";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
import type { ParametrosListado } from "@/features/seguridad/comun/tipos";
import { listarTramitesVutAction } from "../acciones";
import { FinalizarTramiteVut } from "./FinalizarTramiteVut";
import type { Tramite } from "../tipos";

function pasoTramite(estado: string) {
  switch (estado) {
    case "REGISTRADO":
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

/** Color del chip según el estado del trámite. */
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

function colorEstadoRegistro(estado: string): "success" | "default" | "error" {
  switch (estado) {
    case "ACTIVO":
      return "success";
    case "INACTIVO":
      return "error";
    default:
      return "default";
  }
}

function calcularAntiguedad(fecha: string): number {
  const ingreso = new Date(`${fecha}T12:00:00`);
  const hoy = new Date();

  ingreso.setHours(0, 0, 0, 0);
  hoy.setHours(0, 0, 0, 0);

  return Math.max(
    0,
    Math.floor((hoy.getTime() - ingreso.getTime()) / 86400000),
  );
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

export function TablaTramites() {
  const cargar = useCallback(
    (params: ParametrosListado) => listarTramitesVutAction(params),
    [],
  );
  const listado = useListadoSeguridad<Tramite>(cargar, {
    limit: 10,
    sortBy: "fecha_ingreso",
    sortOrder: "ASC",
  });
  const recargar = listado.recargar;

  const columnas = useMemo<GridColDef<Tramite>[]>(
    () => [
      {
        field: "nro_tramite",
        headerName: "N.º trámite",
        minWidth: 155,
        flex: 0.8,
      },
      {
        field: "tipo_tramite",
        headerName: "Tipo de atención",
        minWidth: 190,
        flex: 1,
        valueGetter: (_value, row) => row.tipo_tramite?.nombre ?? "—",
      },
      {
        field: "titular",
        headerName: "Titular",
        minWidth: 220,
        flex: 1.2,
        valueGetter: (_value, row) => row.titular?.nombre ?? "—",
      },
      {
        field: "documento",
        headerName: "Documento",
        minWidth: 150,
        valueGetter: (_value, row) => row.titular?.documento ?? "—",
      },
      {
        field: "fecha_ingreso",
        headerName: "Fecha de recepción",
        minWidth: 160,
        renderCell: ({ value }) => {
          if (!value) return "—";
        },
      },
      {
        field: "gestion",
        headerName: "Gestión",
        minWidth: 90,
        align: "center",
        headerAlign: "center",
      },
      {
        field: "estado_tramite",
        headerName: "Etapa del trámite",
        minWidth: 155,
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
          />
        ),
      },
      {
        field: "estado",
        headerName: "Estado registro",
        minWidth: 125,
        renderCell: ({ row }) => (
          <Chip
            size="small"
            label={row.estado}
            color={colorEstadoRegistro(row.estado)}
            variant="outlined"
          />
        ),
      },
      {
        field: "observaciones",
        headerName: "Observaciones",
        minWidth: 145,
        sortable: false,
        renderCell: ({ row }) => (
          <Typography
            variant="body2"
            color={row.observaciones?.trim() ? "text.primary" : "text.disabled"}
          >
            {row.observaciones?.trim()
              ? row.observaciones
              : "Sin observaciones"}
          </Typography>
        ),
      },
      {
        field: "acciones",
        headerName: "Atención",
        minWidth: 340,
        sortable: false,
        filterable: false,
        renderCell: ({ row }) => (
          <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
            {row.estado_tramite !== "FINALIZADO" ? (
              <Button
                component={Link}
                href={rutaContinuar(row)}
                size="small"
                variant="outlined"
              >
                Continuar
              </Button>
            ) : null}
            {row.estado_tramite === "CONCLUIDO" ? (
              <>
                <IconButton
                  size="small"
                  component={Link}
                  href={`/tramite-aranceles/expedientes/${encodeURIComponent(row.id)}/nueva-liquidacion`}
                  aria-label={`Nueva liquidación para el trámite ${row.nro_tramite}`}
                  title="Nueva liquidación"
                  color="primary"
                >
                  <AddCircleOutlineOutlinedIcon fontSize="small" />
                </IconButton>
                <FinalizarTramiteVut
                  tramiteId={row.id}
                  nroTramite={row.nro_tramite}
                  onFinalizado={recargar}
                />
              </>
            ) : null}
            <IconButton
              size="small"
              component={Link}
              href={`/tramite-aranceles/expedientes/${encodeURIComponent(row.id)}/resumen`}
              aria-label={`Ver resumen del expediente ${row.nro_tramite}`}
              title="Ver resumen del expediente"
            >
              <VisibilityOutlinedIcon fontSize="small" />
            </IconButton>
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
        onRefresh={listado.limpiarFiltrosYRecargar}
        minHeight={430}
      />
    </>
  );
}

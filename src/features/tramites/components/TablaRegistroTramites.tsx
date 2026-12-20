"use client";

import { useCallback, useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Alert, Chip, IconButton, MenuItem, TextField } from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { DataTable } from "@/common/components/DataTable";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
import type { ParametrosListado } from "@/features/seguridad/comun/tipos";
import { listarTramitesAction } from "../acciones";
import type { Tramite } from "../tipos";

export function TablaRegistroTramites() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filtroGrupo = searchParams.get("grupo") ?? "";

  const cambiarFiltroGrupo = (valor: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (valor) {
      params.set("grupo", valor);
    } else {
      params.delete("grupo");
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  };

  const cargar = useCallback(
    (params: ParametrosListado) =>
      listarTramitesAction({ ...params, grupo: filtroGrupo || undefined }),
    [filtroGrupo],
  );

  const listado = useListadoSeguridad<Tramite>(cargar, {
    limit: 10,
    sortBy: "fecha_ingreso",
    sortOrder: "DESC",
  });

  const columnas = useMemo<GridColDef<Tramite>[]>(
    () => [
      {
        field: "nro_tramite",
        headerName: "N.º trámite",
        minWidth: 170,
        flex: 0.8,
      },
      {
        field: "tipo_tramite",
        headerName: "Tipo de trámite",
        minWidth: 200,
        flex: 1,
        valueGetter: (_value, row) => row.tipo_tramite?.nombre ?? "—",
      },
      {
        field: "tipo_tramite_grupo",
        headerName: "Grupo",
        minWidth: 130,
        renderCell: ({ value }) => (
          <Chip
            size="small"
            label={
              value === "ARANCEL"
                ? "Arancel"
                : value === "TRIBUTARIO"
                  ? "Tributario"
                  : "—"
            }
            color={
              value === "ARANCEL"
                ? "primary"
                : value === "TRIBUTARIO"
                  ? "secondary"
                  : "default"
            }
            variant="outlined"
          />
        ),
      },
      {
        field: "titular",
        headerName: "Titular",
        minWidth: 220,
        flex: 1.2,
        valueGetter: (_value, row) => row.titular?.nombre ?? "—",
      },
      {
        field: "fecha_ingreso",
        headerName: "Fecha de registro",
        minWidth: 160,
        valueFormatter: (value) =>
          value
            ? new Date(`${String(value)}T12:00:00`).toLocaleDateString("es-BO")
            : "—",
      },
      { field: "gestion", headerName: "Gestión", minWidth: 110 },
      {
        field: "estado",
        headerName: "Estado",
        minWidth: 130,
        renderCell: ({ row }) => (
          <Chip
            size="small"
            label={row.estado}
            color={row.estado === "ACTIVO" ? "success" : "default"}
          />
        ),
      },
      {
        field: "acciones",
        headerName: "Detalle",
        minWidth: 110,
        sortable: false,
        filterable: false,
        renderCell: ({ row }) => (
          <IconButton
            size="small"
            component={Link}
            href={`/tramites/${encodeURIComponent(row.id)}`}
            aria-label={`Ver resumen del trámite ${row.nro_tramite}`}
            title="Ver resumen del trámite"
          >
            <VisibilityOutlinedIcon fontSize="small" />
          </IconButton>
        ),
      },
    ],
    [],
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
        onRefresh={() => {
          cambiarFiltroGrupo("");
          listado.limpiarFiltrosYRecargar();
        }}
        minHeight={430}
        extraToolbar={
          <TextField
            select
            size="small"
            label="Tipo de trámite"
            value={filtroGrupo}
            onChange={(e) => cambiarFiltroGrupo(e.target.value)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">Todos</MenuItem>
            <MenuItem value="ARANCEL">Aranceles</MenuItem>
            <MenuItem value="TRIBUTARIO">Tributario</MenuItem>
          </TextField>
        }
      />
    </>
  );
}
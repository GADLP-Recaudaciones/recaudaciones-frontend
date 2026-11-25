"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Alert, Button, Chip, MenuItem, TextField } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { DataTable } from "@/common/components/DataTable";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
import type { ParametrosListado } from "@/features/seguridad/comun/tipos";
import { listarTransmisionesAction } from "../acciones";
import type { Transmision } from "../tipos";

export function TablaTransmisiones() {
  const [estadoTransmision, setEstadoTransmision] = useState("");
  const cargar = useMemo(
    () => (parametros: ParametrosListado) =>
      listarTransmisionesAction({ ...parametros, estado_transmision: estadoTransmision }),
    [estadoTransmision],
  );
  const listado = useListadoSeguridad<Transmision>(cargar, {
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "DESC",
  });

  const columnas = useMemo<GridColDef<Transmision>[]>(
    () => [
      { field: "tramite_id", headerName: "Trámite", minWidth: 180, flex: 1 },
      { field: "subtipo_tramite_nombre", headerName: "Subtipo", minWidth: 170, flex: 1 },
      {
        field: "bien",
        headerName: "Bien asociado",
        minWidth: 160,
        valueGetter: (_value, row) => row.inmueble_id ? "Inmueble" : row.mueble_id ? "Mueble" : "Sin bien",
      },
      { field: "fecha_hecho_generador", headerName: "Hecho generador", minWidth: 150 },
      {
        field: "estado_transmision",
        headerName: "Estado de transmisión",
        minWidth: 190,
        renderCell: ({ value }) => <EtiquetaEstado estado={String(value ?? "")} />,
      },
      {
        field: "paso_actual",
        headerName: "Paso actual",
        minWidth: 150,
        valueGetter: (_value, row) =>
          row.paso_actual
            ? row.paso_actual.charAt(0) + row.paso_actual.slice(1).toLowerCase()
            : "Solicitud",
        renderCell: ({ value }) => (
          <Chip size="small" variant="outlined" label={String(value ?? "Solicitud")} />
        ),
      },
      {
        field: "acciones",
        headerName: "Atención",
        minWidth: 145,
        sortable: false,
        filterable: false,
        renderCell: ({ row }) => (
          <Button
            component={Link}
            href={`/tributaria/atencion?transmisionId=${encodeURIComponent(row.id)}`}
            size="small"
            variant="outlined"
          >
            Continuar
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <>
      {listado.error ? <Alert severity="error" sx={{ mb: 2 }}>{listado.error}</Alert> : null}
      <DataTable<Transmision>
        rows={listado.filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={listado.busqueda}
        onSearchChange={listado.setBusqueda}
        searchPlaceholder="Buscar transmisiones…"
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(m) => listado.cambiarOrden(m[0]?.field, m[0]?.sort === "asc" ? "ASC" : "DESC")}
        extraToolbar={
          <TextField
            select
            size="small"
            label="Estado de transmisión"
            value={estadoTransmision}
            onChange={(e) => setEstadoTransmision(e.target.value)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">Todos</MenuItem>
            <MenuItem value="PENDIENTE">Pendiente</MenuItem>
            <MenuItem value="OBSERVADO">Observado</MenuItem>
            <MenuItem value="LIQUIDADO">Liquidado</MenuItem>
          </TextField>
        }
      />
    </>
  );
}

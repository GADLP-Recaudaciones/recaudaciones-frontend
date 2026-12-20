"use client";

import { useMemo } from "react";
import { Alert, Chip, Tooltip, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { DataTable } from "@/common/components/DataTable";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
import type { ParametrosListado } from "@/features/seguridad/comun/tipos";
import { listarCalculosTributariosAction } from "../acciones";
import type { CalculoTributario } from "../tipos";

function fechaLegible(valor: string | null | undefined): string {
  if (!valor) return "—";
  const [anio, mes, dia] = valor.slice(0, 10).split("-");
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : "—";
}

function dinero(valor: string | null | undefined): string {
  const numero = Number(valor);
  return Number.isFinite(numero)
    ? `Bs ${new Intl.NumberFormat("es-BO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(numero)}`
    : "—";
}

function Texto({ valor }: { valor: string }) {
  return <Tooltip title={valor}><Typography variant="body2" noWrap sx={{ width: "100%" }}>{valor}</Typography></Tooltip>;
}

export function TablaCalculosTributarios() {
  const cargar = useMemo(
    () => (parametros: ParametrosListado) => listarCalculosTributariosAction(parametros),
    [],
  );
  const listado = useListadoSeguridad<CalculoTributario>(cargar, {
    limit: 10,
    sortBy: "fecha_calculo",
    sortOrder: "DESC",
  });

  const columnas = useMemo<GridColDef<CalculoTributario>[]>(() => [
    {
      field: "nro_tramite",
      headerName: "N.º de trámite",
      minWidth: 145,
      flex: 0.8,
      valueGetter: (_value, row) => row.nro_tramite || row.transmision_id,
      renderCell: ({ value }) => <Texto valor={String(value ?? "—")} />,
    },
    {
      field: "persona_nombre",
      headerName: "Solicitante",
      minWidth: 185,
      flex: 1,
      renderCell: ({ value }) => <Texto valor={String(value ?? "Sin solicitante")} />,
    },
    {
      field: "subtipo_tramite_nombre",
      headerName: "Subtipo",
      minWidth: 175,
      flex: 1,
      renderCell: ({ value }) => <Texto valor={String(value ?? "—")} />,
    },
    {
      field: "fecha_calculo",
      headerName: "Fecha de cálculo",
      minWidth: 140,
      valueFormatter: (value) => fechaLegible(value ? String(value) : null),
    },
    {
      field: "base_imponible",
      headerName: "Base imponible",
      minWidth: 145,
      valueFormatter: (value) => dinero(value ? String(value) : null),
    },
    {
      field: "alicuota_aplicada",
      headerName: "Alícuota",
      minWidth: 110,
      valueFormatter: (value) => `${Number(value ?? 0).toLocaleString("es-BO", { maximumFractionDigits: 4 })} %`,
    },
    {
      field: "total_pagar",
      headerName: "Total a pagar",
      minWidth: 145,
      valueFormatter: (value) => dinero(value ? String(value) : null),
    },
    {
      field: "fecha_limite_pago",
      headerName: "Fecha límite",
      minWidth: 130,
      valueFormatter: (value) => fechaLegible(value ? String(value) : null),
    },
    {
      field: "estado_transmision",
      headerName: "Estado de liquidación",
      minWidth: 155,
      renderCell: ({ row }) => (
        <Chip
          size="small"
          variant="outlined"
          color={row.estado_transmision === "EXENCION" ? "warning" : "primary"}
          label={row.estado_transmision}
        />
      ),
    },
    {
      field: "estado",
      headerName: "Estado",
      minWidth: 125,
      renderCell: ({ row }) => <Chip size="small" variant="outlined" color={row.estado === "ACTIVO" ? "success" : "default"} label={row.estado === "INACTIVO" ? "INACTIVO" : "ACTIVO"} />,
    },
  ], []);

  return (
    <>
      {listado.error ? <Alert severity="error" sx={{ mb: 2 }}>{listado.error}</Alert> : null}
      <DataTable<CalculoTributario>
        rows={listado.filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(modelo) => listado.cambiarOrden(modelo[0]?.field, modelo[0]?.sort === "asc" ? "ASC" : "DESC")}
        minHeight={360}
        density="standard"
      />
    </>
  );
}

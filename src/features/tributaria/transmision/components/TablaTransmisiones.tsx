"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Alert, Button, Chip, Stack, Tooltip, Typography } from "@mui/material";
import type { ChipProps } from "@mui/material/Chip";
import type { GridColDef } from "@mui/x-data-grid";
import { DataTable } from "@/common/components/DataTable";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
import type { ParametrosListado } from "@/features/seguridad/comun/tipos";
import { PASOS_ATENCION } from "@/features/tributaria/atencion/tipos";
import { listarTransmisionesAction } from "../acciones";
import type { Transmision } from "../tipos";

type ColorEstado = NonNullable<ChipProps["color"]>;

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

export function TablaTransmisiones() {
  const cargar = useMemo(
    () => (parametros: ParametrosListado) => listarTransmisionesAction(parametros),
    [],
  );
  const listado = useListadoSeguridad<Transmision>(cargar, {
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "DESC",
  });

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
        field: "bien",
        headerName: "Bien asociado",
        minWidth: 175,
        flex: 1,
        valueGetter: (_value, row) => row.bien_descripcion || (row.inmueble_id ? "Inmueble registrado" : row.mueble_id ? "Mueble registrado" : "Pendiente de registro"),
        renderCell: ({ value }) => <TextoCelda texto={String(value ?? "Pendiente de registro")} />,
      },
      {
        field: "fecha_ingreso",
        headerName: "Recepción",
        minWidth: 120,
        flex: 0.75,
        valueFormatter: (value) => fechaCorta(value ? String(value) : null),
      },
      {
        field: "fecha_hecho_generador",
        headerName: "Hecho generador",
        minWidth: 125,
        flex: 0.8,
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
        headerName: "Atención",
        minWidth: 112,
        flex: 0.7,
        sortable: false,
        filterable: false,
        renderCell: ({ row }) => (
          <Button
            component={Link}
            href={`/tributaria/atencion?transmisionId=${encodeURIComponent(row.id)}`}
            size="small"
            variant="outlined"
            sx={{ whiteSpace: "nowrap", fontWeight: 650 }}
          >
            {normalizar(row.estado_tramite) === "FINALIZADO" ? "Ver trámite" : "Continuar"}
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
        searchPlaceholder="Buscar por trámite, persona, documento o bien…"
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(m) => listado.cambiarOrden(m[0]?.field, m[0]?.sort === "asc" ? "ASC" : "DESC")}
        minHeight={350}
        density="standard"
      />
    </>
  );
}

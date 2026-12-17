'use client';

import { useCallback, useMemo } from 'react';
import Link from 'next/link';
import type { GridColDef } from '@mui/x-data-grid';
import { Alert, Chip, IconButton, MenuItem, TextField, Tooltip, Typography } from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { DataTable } from '@/common/components/DataTable';
import { ActiveFilters } from '@/common/components/ActiveFilters';
import { DateField } from '@/common/components/DateField';
import { useListadoSeguridad } from '@/features/seguridad/comun/hooks/useListadoSeguridad';
import type { ParametrosListado } from '@/features/seguridad/comun/tipos';
import { estadoEstilo } from '@/theme/tokens';
import { listarPagosTramitesAction } from '../acciones';
import type { PagoTramite } from '../tipos';

function monto(valor: string | number | null | undefined, moneda: string | null | undefined) {
  if (valor == null) return '—';
  const n = Number(valor);
  if (Number.isNaN(n)) return String(valor);
  return `${moneda ?? 'BOB'} ${n.toFixed(2)}`;
}

function fechaCorta(valor: string | Date | null | undefined) {
  if (!valor) return '—';
  const d = typeof valor === 'string' ? new Date(`${valor}T12:00:00`) : valor;
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-BO');
}

function TextoCelda({ texto, destacado = false }: { texto: string; destacado?: boolean }) {
  return (
    <Tooltip title={texto} placement="top-start">
      <Typography
        variant="body2"
        noWrap
        sx={{ width: "100%", minWidth: 0, fontWeight: destacado ? 700 : 400, lineHeight: 1.35 }}
      >
        {texto}
      </Typography>
    </Tooltip>
  );
}

export function TablaPagos() {
  const cargar = useCallback(
    (params: ParametrosListado) =>
      listarPagosTramitesAction(params, {
        status: params.estado_pago === 'TODOS' ? undefined : params.estado_pago,
        startDate: params.startDate,
        endDate: params.endDate,
      }),
    [],
  );

  const listado = useListadoSeguridad<PagoTramite>(cargar, {
    limit: 20,
    sortBy: 'fecha',
    sortOrder: 'DESC',
  });

  const estadoPago = listado.parametros.estado_pago ?? 'TODOS';
  const desde = listado.parametros.startDate ?? '';
  const hasta = listado.parametros.endDate ?? '';
  const busqueda = listado.busqueda.trim();
  const hayFiltros =
    busqueda !== '' || estadoPago !== 'TODOS' || Boolean(desde) || Boolean(hasta);

  const filtrosActivos = [
    ...(busqueda
      ? [
          {
            key: 'busqueda',
            label:
              busqueda.length > 32
                ? `Búsqueda: “${busqueda.slice(0, 32)}…”`
                : `Búsqueda: “${busqueda}”`,
            onRemove: () => listado.setBusqueda(''),
          },
        ]
      : []),
    ...(estadoPago !== 'TODOS'
      ? [
          {
            key: 'estado_pago',
            label: `Estado: ${estadoEstilo(estadoPago).label}`,
            onRemove: () => listado.actualizarFiltro('estado_pago', undefined),
          },
        ]
      : []),
    ...(desde
      ? [
          {
            key: 'startDate',
            label: `Pago desde: ${fechaCorta(desde)}`,
            onRemove: () => listado.actualizarFiltro('startDate', undefined),
          },
        ]
      : []),
    ...(hasta
      ? [
          {
            key: 'endDate',
            label: `Pago hasta: ${fechaCorta(hasta)}`,
            onRemove: () => listado.actualizarFiltro('endDate', undefined),
          },
        ]
      : []),
  ];

  const columnas = useMemo<GridColDef<PagoTramite>[]>(
    () => [
      {
        field: 'fecha',
        headerName: 'Fecha',
        minWidth: 120,
        flex: 0.5,
        sortable: false,
        valueFormatter: (value) => fechaCorta(value as string),
      },
      {
        field: 'nro_tramite',
        headerName: 'N.º trámite',
        minWidth: 160,
        flex: 0.8,
        sortable: false,
        valueGetter: (_value, row) => row.tramite?.nro_tramite ?? '—',
        renderCell: ({ value }) => <TextoCelda texto={String(value ?? '—')} destacado />,
      },
      {
        field: 'nombre_pagador',
        headerName: 'Pagador',
        minWidth: 190,
        flex: 1,
        sortable: false,
        valueGetter: (_value, row) => row.nombre_pagador ?? '—',
        renderCell: ({ value }) => <TextoCelda texto={String(value ?? '—')} />,
      },
      {
        field: 'nro_comprobante',
        headerName: 'Comprobante',
        minWidth: 160,
        flex: 0.8,
        sortable: false,
        valueGetter: (_value, row) => row.nro_comprobante ?? row.referencia_pago ?? '—',
        renderCell: ({ value }) => <TextoCelda texto={String(value ?? '—')} destacado />,
      },
      {
        field: 'monto',
        headerName: 'Monto',
        minWidth: 130,
        flex: 0.6,
        sortable: false,
        align: 'right',
        headerAlign: 'right',
        valueGetter: (_value, row) => monto(row.monto, row.moneda),
        renderCell: ({ value }) => <TextoCelda texto={String(value ?? '—')} destacado />,
      },
      {
        field: 'estado_pago',
        headerName: 'Estado',
        minWidth: 120,
        flex: 0.55,
        sortable: false,
        renderCell: ({ row }) => {
          const estado = estadoEstilo(row.estado_pago);
          return (
            <Chip
              size="small"
              label={estado.label}
              sx={{
                color: estado.color,
                bgcolor: estado.background,
                fontWeight: 600,
              }}
            />
          );
        },
      },
      {
        field: 'acciones',
        headerName: 'Detalle',
        minWidth: 72,
        flex: 0,
        sortable: false,
        filterable: false,
        renderCell: ({ row }) => (
          <IconButton
            size="small"
            component={Link}
            href={`/tramites/pagos/${encodeURIComponent(row.id)}`}
            aria-label={`Ver detalle del pago ${row.nro_comprobante ?? row.referencia_pago}`}
            title="Ver detalle del pago"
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
      {listado.error ? <Alert severity="error" sx={{ mb: 2 }}>{listado.error}</Alert> : null}

      <ActiveFilters filters={filtrosActivos} />

      <DataTable<PagoTramite>
        rows={listado.filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={listado.busqueda}
        onSearchChange={listado.setBusqueda}
        searchPlaceholder="Buscar por trámite, comprobante, referencia o pagador…"
        onPaginationChange={listado.cambiarPagina}
        onRefresh={listado.limpiarFiltrosYRecargar}
        filtersActive={hayFiltros}
        ariaLabel="Pagos de trámites"
        density="compact"
        extraToolbar={
          <>
            <TextField
              select
              fullWidth
              size="small"
              label="Estado de pago"
              value={estadoPago}
              onChange={(event) =>
                listado.actualizarFiltro(
                  'estado_pago',
                  event.target.value === 'TODOS' ? undefined : event.target.value,
                )
              }
            >
              <MenuItem value="TODOS">Todos</MenuItem>
              <MenuItem value="PENDIENTE">Pendiente</MenuItem>
              <MenuItem value="PAGADO">Pagado</MenuItem>
            </TextField>
            <DateField
              label="Pago desde"
              size="small"
              value={desde}
              maxDate={hasta || undefined}
              onChange={(valor) =>
                listado.actualizarFiltro('startDate', valor || undefined)
              }
            />
            <DateField
              label="Pago hasta"
              size="small"
              value={hasta}
              minDate={desde || undefined}
              onChange={(valor) =>
                listado.actualizarFiltro('endDate', valor || undefined)
              }
            />
          </>
        }
        minHeight={430}
      />
    </>
  );
}

'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import type { GridColDef } from '@mui/x-data-grid';
import { Alert, Chip, IconButton, MenuItem, TextField, InputAdornment, Typography, Tooltip, Stack } from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import SearchIcon from '@mui/icons-material/Search';
import { DataTable } from '@/common/components/DataTable';
import { useListadoSeguridad } from '@/features/seguridad/comun/hooks/useListadoSeguridad';
import type { ParametrosListado } from '@/features/seguridad/comun/tipos';
import { listarPagosTramitesAction } from '../acciones';
import type { PagoTramite } from '../tipos';

const ESTADOS_PAGO = ['PENDIENTE', 'PAGADO'] as const;
const GRUPOS = ['TODOS', 'ARANCEL', 'TRIBUTARIO'] as const;

function colorEstado(estado: string): 'success' | 'warning' | 'error' | 'default' {
  const e = estado.toUpperCase();
  if (['PAGADO', 'CONFIRMADO'].includes(e)) return 'success';
  if (['PENDIENTE', 'EN_VERIFICACION'].includes(e)) return 'warning';
  if (['RECHAZADO', 'ANULADO'].includes(e)) return 'error';
  return 'default';
}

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
  const [grupo, setGrupo] = useState<(typeof GRUPOS)[number]>('TODOS');
  const [estadoPago, setEstadoPago] = useState<string>('TODOS');

  const cargar = useCallback(
    (params: ParametrosListado) =>
      listarPagosTramitesAction(params, {
        status: estadoPago === 'TODOS' ? undefined : estadoPago,
      }),
    [estadoPago],
  );

  const listado = useListadoSeguridad<PagoTramite>(cargar, {
    limit: 10,
    sortBy: 'fecha',
    sortOrder: 'DESC',
  });

  const filas = useMemo(() => {
    if (grupo === 'TODOS') return listado.filas;
    return listado.filas.filter((fila) => (fila.tramite?.tipo_tramite?.grupo ?? '').toUpperCase() === grupo);
  }, [grupo, listado.filas]);

  const columnas = useMemo<GridColDef<PagoTramite>[]>(() => [
    {
      field: 'fecha',
      headerName: 'Fecha',
      minWidth: 120,
      flex: 0.5,
      valueFormatter: (value) => fechaCorta(value as string),
    },
    {
      field: 'nro_tramite',
      headerName: 'N.º trámite',
      minWidth: 160,
      flex: 0.8,
      valueGetter: (_value, row) => row.tramite?.nro_tramite ?? '—',
      renderCell: ({ value }) => <TextoCelda texto={String(value ?? '—')} destacado />,
    },
    {
      field: 'tipo_tramite',
      headerName: 'Tipo de trámite',
      minWidth: 180,
      flex: 1,
      valueGetter: (_value, row) => {
        const tipo = row.tramite?.tipo_tramite;
        return tipo ? `${tipo.nombre} (${tipo.grupo})` : '—';
      },
      renderCell: ({ value }) => <TextoCelda texto={String(value ?? '—')} />,
    },
    {
      field: 'nro_comprobante',
      headerName: 'Comprobante',
      minWidth: 160,
      flex: 0.8,
      valueGetter: (_value, row) => row.nro_comprobante ?? row.referencia_pago ?? '—',
      renderCell: ({ value }) => <TextoCelda texto={String(value ?? '—')} destacado />,
    },
    {
      field: 'tipo_pago',
      headerName: 'Tipo',
      minWidth: 130,
      flex: 0.6,
    },
    {
      field: 'monto',
      headerName: 'Monto',
      minWidth: 130,
      flex: 0.6,
      align: 'right',
      headerAlign: 'right',
      valueGetter: (_value, row) => monto(row.monto, row.moneda),
      renderCell: ({ value }) => <TextoCelda texto={String(value ?? '—')} destacado />,
    },
    {
      field: 'estado_pago',
      headerName: 'Estado',
      minWidth: 140,
      flex: 0.6,
      renderCell: ({ row }) => (
        <Chip size="small" label={row.estado_pago} color={colorEstado(row.estado_pago)} sx={{ fontWeight: 600 }} />
      ),
    },
    {
      field: 'fecha_confirmacion',
      headerName: 'Confirmación',
      minWidth: 160,
      flex: 0.8,
      valueGetter: (_value, row) =>
        row.fecha_confirmacion
          ? new Date(row.fecha_confirmacion).toLocaleString('es-BO')
          : '—',
    },
    {
      field: 'acciones',
      headerName: 'Detalle',
      minWidth: 90,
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
  ], []);

  return (
    <>
      {listado.error ? <Alert severity="error" sx={{ mb: 2 }}>{listado.error}</Alert> : null}
      <DataTable<PagoTramite>
        rows={filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={listado.busqueda}
        onSearchChange={listado.setBusqueda}
        searchPlaceholder="Buscar por trámite, comprobante, referencia o pagador…"
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(model) => listado.cambiarOrden(model[0]?.field, model[0]?.sort === 'asc' ? 'ASC' : 'DESC')}
        onRefresh={listado.limpiarFiltrosYRecargar}
        extraToolbar={
          <>
            <TextField
              select
              size="small"
              label="Tipo de trámite"
              value={grupo}
              onChange={(event) => setGrupo(event.target.value as (typeof GRUPOS)[number])}
            >
              {GRUPOS.map((opcion) => (
                <MenuItem key={opcion} value={opcion}>{opcion === 'TODOS' ? 'Todos' : opcion}</MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              label="Estado de pago"
              value={estadoPago}
              onChange={(event) => setEstadoPago(event.target.value)}
            >
              <MenuItem value="TODOS">Todos</MenuItem>
              {ESTADOS_PAGO.map((opcion) => (
                <MenuItem key={opcion} value={opcion}>{opcion}</MenuItem>
              ))}
            </TextField>
          </>
        }
        minHeight={430}
      />
    </>
  );
}
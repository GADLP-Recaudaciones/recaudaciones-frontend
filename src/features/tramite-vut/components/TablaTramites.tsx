'use client';

import Link from 'next/link';
import { useCallback, useMemo } from 'react';
import type { GridColDef } from '@mui/x-data-grid';
import { Alert, Button, Chip, IconButton, Stack } from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import { DataTable } from '@/common/components/DataTable';
import { useListadoSeguridad } from '@/features/seguridad/comun/hooks/useListadoSeguridad';
import type { ParametrosListado } from '@/features/seguridad/comun/tipos';
import { listarTramitesVutAction } from '../acciones';
import type { Tramite } from '../tipos';

function pasoTramite(estado: string) {
  switch (estado) {
    case 'REGISTRADO':
    case 'DOCUMENTOS': return 'Documentos';
    case 'LIQUIDACION': return 'Liquidación';
    case 'PAGO': return 'Pago';
    case 'FINALIZACION': return 'Finalización';
    case 'CONCLUIDO': return 'Concluido';
    default: return estado.replaceAll('_', ' ');
  }
}

function rutaContinuar(tramite: Tramite) {
  const base = `/tramite-vut/expedientes/${encodeURIComponent(tramite.id)}`;
  switch (tramite.estado_tramite) {
    case 'LIQUIDACION': return `${base}/liquidacion`;
    case 'PAGO': return `${base}/pago`;
    case 'FINALIZACION':
    case 'CONCLUIDO': return `${base}/finalizacion`;
    default: return base;
  }
}

export function TablaTramites() {
  const cargar = useCallback((params: ParametrosListado) => listarTramitesVutAction(params), []);
  const listado = useListadoSeguridad<Tramite>(cargar, { limit: 10, sortBy: 'fecha_ingreso', sortOrder: 'DESC' });
  const columnas = useMemo<GridColDef<Tramite>[]>(() => [
    { field: 'nro_tramite', headerName: 'N.º trámite', minWidth: 170, flex: 0.8 },
    { field: 'tipo_tramite', headerName: 'Tipo de atención', minWidth: 180, flex: 1, valueGetter: (_value, row) => row.tipo_tramite?.nombre ?? '—' },
        { field: 'persona', headerName: 'Titular', minWidth: 200, flex: 1.2, valueGetter: (_value, row) => row.persona ?? '—' },
    { field: 'fecha_ingreso', headerName: 'Fecha de recepción', minWidth: 160, valueFormatter: (value) => value ? new Date(`${String(value)}T12:00:00`).toLocaleDateString('es-BO') : '—' },
    { field: 'estado_tramite', headerName: 'Paso actual', minWidth: 150, renderCell: ({ row }) => <Chip size="small" label={pasoTramite(row.estado_tramite)} color={row.estado_tramite === 'CONCLUIDO' ? 'success' : 'default'} /> },
    {
      field: 'acciones',
      headerName: 'Atención',
      minWidth: 200,
      sortable: false,
      filterable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
          <Button component={Link} href={rutaContinuar(row)} size="small" variant="outlined">Continuar</Button>
          {row.estado_tramite === 'CONCLUIDO' ? (
            <IconButton
              size="small"
              component={Link}
              href={`/tramite-vut/expedientes/${encodeURIComponent(row.id)}/nueva-liquidacion`}
              aria-label={`Nueva liquidación para el trámite ${row.nro_tramite}`}
              title="Nueva liquidación"
              color="primary"
            >
              <AddCircleOutlineOutlinedIcon fontSize="small" />
            </IconButton>
          ) : null}
          <IconButton
            size="small"
            component={Link}
            href={`/tramite-vut/expedientes/${encodeURIComponent(row.id)}/resumen`}
            aria-label={`Ver resumen del expediente ${row.nro_tramite}`}
            title="Ver resumen del expediente"
          >
            <VisibilityOutlinedIcon fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ], []);

  return <>
    {listado.error ? <Alert severity="error" sx={{ mb: 2 }}>{listado.error}</Alert> : null}
    <DataTable<Tramite>
      rows={listado.filas}
      columns={columnas}
      loading={listado.cargando}
      meta={listado.paginacion}
      search={listado.busqueda}
      onSearchChange={listado.setBusqueda}
      searchPlaceholder="Buscar por número de trámite o persona…"
      onPaginationChange={listado.cambiarPagina}
      onSortChange={(model) => listado.cambiarOrden(model[0]?.field, model[0]?.sort === 'asc' ? 'ASC' : 'DESC')}
      onRefresh={listado.limpiarFiltrosYRecargar}
      minHeight={430}
    />
  </>;
}

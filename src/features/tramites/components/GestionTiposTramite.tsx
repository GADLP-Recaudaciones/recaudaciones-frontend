'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GridColDef } from '@mui/x-data-grid';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { DataTable } from '@/common/components/DataTable';
import { useToast } from '@/common/components/ToastProvider';
import { crearTipoTramiteAction, listarTiposTramiteAction } from '../acciones';
import type { TipoTramite } from '../tipos';

export function GestionTiposTramite() {
  const toast = useToast();
  const [filas, setFilas] = useState<TipoTramite[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [abierto, setAbierto] = useState(false);
  const [nombre, setNombre] = useState('');
  const [grupo, setGrupo] = useState<TipoTramite['grupo']>('VUT');
  const [descripcion, setDescripcion] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    listarTiposTramiteAction().then((resultado) => {
      if (!vigente) return;
      if (resultado.ok) {
        setFilas(resultado.tipos);
        setError('');
      } else {
        setFilas([]);
        setError(resultado.mensaje);
      }
    }).catch(() => {
      if (vigente) setError('No se pudieron cargar los tipos de trámite.');
    }).finally(() => {
      if (vigente) setCargando(false);
    });
    return () => { vigente = false; };
  }, [version]);

  const crear = async () => {
    setGuardando(true);
    const resultado = await crearTipoTramiteAction({ nombre, grupo, descripcion });
    setGuardando(false);
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      setError(resultado.mensaje);
      return;
    }
    toast.success(resultado.mensaje);
    setNombre('');
    setGrupo('VUT');
    setDescripcion('');
    setAbierto(false);
    setCargando(true);
    setVersion((actual) => actual + 1);
  };

  const columnas = useMemo<GridColDef<TipoTramite>[]>(() => [
    { field: 'nombre', headerName: 'Nombre', minWidth: 220, flex: 1 },
    { field: 'grupo', headerName: 'Grupo', minWidth: 150 },
    { field: 'descripcion', headerName: 'Descripción', minWidth: 280, flex: 1.5, valueGetter: (_value, row) => row.descripcion || '—' },
    { field: 'estado', headerName: 'Estado', minWidth: 130 },
  ], []);
  const recargar = useCallback(() => {
    setCargando(true);
    setVersion((actual) => actual + 1);
  }, []);

  return <>
    {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
    <DataTable<TipoTramite>
      rows={filas}
      columns={columnas}
      loading={cargando}
      paginationMode="client"
      onCreate={() => { setError(''); setAbierto(true); }}
      createLabel="Nuevo tipo de trámite"
      onRefresh={recargar}
      minHeight={360}
    />
    <Dialog open={abierto} onClose={() => !guardando && setAbierto(false)} fullWidth maxWidth="sm">
      <DialogTitle>Nuevo tipo de trámite</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField autoFocus required label="Nombre" value={nombre} onChange={(event) => setNombre(event.target.value)} slotProps={{ htmlInput: { maxLength: 150 } }} />
          <TextField select required label="Grupo" value={grupo} onChange={(event) => setGrupo(event.target.value as TipoTramite['grupo'])}>
            <MenuItem value="VUT">VUT</MenuItem>
            <MenuItem value="TRIBUTARIO">Tributario</MenuItem>
          </TextField>
          <TextField multiline minRows={3} label="Descripción" value={descripcion} onChange={(event) => setDescripcion(event.target.value)} />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={() => setAbierto(false)} disabled={guardando}>Cancelar</Button>
        <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={crear} disabled={guardando || !nombre.trim()}>
          {guardando ? 'Guardando…' : 'Registrar'}
        </Button>
      </DialogActions>
    </Dialog>
  </>;
}

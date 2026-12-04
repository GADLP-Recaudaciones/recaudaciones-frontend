'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Alert, Box, Button, Chip, Divider, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import AttachFileOutlinedIcon from '@mui/icons-material/AttachFileOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { useToast } from '@/common/components/ToastProvider';
import { actualizarRequisitoEntregadoAction, avanzarTramiteVutAction, subirAdjuntoAction } from '../acciones';
import type { AdjuntoVut, AtencionVut } from '../tipos';

const PASOS = ['Solicitud y persona', 'Documentos', 'Liquidación', 'Pago', 'Finalización'];
const ESTADOS_REVISION = [
  { valor: 'PENDIENTE', etiqueta: 'Pendiente' },
  { valor: 'OBSERVADO', etiqueta: 'Observado' },
  { valor: 'VERIFICADO', etiqueta: 'Verificado' },
] as const;

function etiquetaEstado(estado: string) {
  return ESTADOS_REVISION.find((item) => item.valor === estado)?.etiqueta ?? estado;
}

function fechaHora(valor: string) {
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? '—' : fecha.toLocaleString('es-BO');
}

export function DetalleAtencionVut({ atencion }: { atencion: AtencionVut }) {
  const router = useRouter();
  const toast = useToast();
  const [requisitos, setRequisitos] = useState(atencion.requisitos);
  const [actualizandoId, setActualizandoId] = useState('');
  const [subiendoId, setSubiendoId] = useState('');
  const [avanzando, setAvanzando] = useState(false);
  const [error, setError] = useState('');
  const observacionInputs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});
  const fecha = atencion.tramite.fecha_ingreso
    ? new Date(`${atencion.tramite.fecha_ingreso}T12:00:00`).toLocaleDateString('es-BO')
    : '—';
  const verificados = requisitos.filter((item) => item.estado_revision === 'VERIFICADO').length;
  const expedienteCompleto = requisitos.every((item) => item.estado_revision === 'VERIFICADO');

  async function cambiarEstado(id: string, estado: typeof ESTADOS_REVISION[number]['valor']) {
    const actual = requisitos.find((item) => item.id === id);
    if (!actual) return;
    const observacionActual = observacionInputs.current[id]?.value ?? actual.observacion ?? '';
    setActualizandoId(id);
    const resultado = await actualizarRequisitoEntregadoAction(id, {
      estado_revision: estado,
      ...(estado === 'OBSERVADO' ? { observacion: observacionActual } : {}),
    });
    setActualizandoId('');
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      return;
    }
    setRequisitos((actuales) => actuales.map((item) => item.id === id
      ? {
          ...item,
          estado_revision: estado,
          ...(estado === 'OBSERVADO' ? { observacion: observacionActual } : {}),
        }
      : item));
    toast.success(resultado.mensaje);
  }

  async function guardarObservacion(id: string, observacion: string) {
    const actual = requisitos.find((item) => item.id === id);
    if (!actual || (actual.observacion ?? '') === observacion) return;
    setActualizandoId(id);
    const resultado = await actualizarRequisitoEntregadoAction(id, { observacion });
    setActualizandoId('');
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      setError(resultado.mensaje);
      return;
    }
    setRequisitos((actuales) => actuales.map((item) =>
      item.id === id ? { ...item, observacion } : item,
    ));
    setError('');
    toast.success(resultado.mensaje);
  }

  async function adjuntar(requisitoId: string, archivo?: File) {
    if (!archivo) return;
    setSubiendoId(requisitoId);
    setError('');
    const datos = new FormData();
    datos.set('requisito_entregado_id', requisitoId);
    datos.set('descripcion', archivo.name);
    datos.set('archivo', archivo);
    const resultado = await subirAdjuntoAction(datos);
    setSubiendoId('');
    if (!resultado.ok) {
      setError(resultado.mensaje);
      toast.error(resultado.mensaje);
      return;
    }
    setRequisitos((actuales) => actuales.map((item) => item.id === requisitoId
      ? { ...item, adjuntos: [...item.adjuntos, resultado.adjunto] }
      : item));
    toast.success(resultado.mensaje);
  }

  function verFaltantes() {
    const faltantes = requisitos.filter((item) => item.estado_revision !== 'VERIFICADO');
    if (faltantes.length) {
      toast.error(`Faltan ${faltantes.length} requisito(s) por verificar: ${faltantes.map((item) => item.nombre).join(', ')}.`);
      return;
    }
    toast.success('Todos los requisitos del servicio están verificados.');
  }

  async function continuarALiquidacion() {
    if (!expedienteCompleto) {
      verFaltantes();
      return;
    }
    setAvanzando(true);
    const resultado = await avanzarTramiteVutAction(atencion.tramite.id, 'LIQUIDACION');
    setAvanzando(false);
    if (!resultado.ok) {
      toast.error(resultado.mensaje);
      setError(resultado.mensaje);
      return;
    }
    router.push(`/tramite-aranceles/expedientes/${encodeURIComponent(atencion.tramite.id)}/liquidacion?ingreso=${encodeURIComponent(atencion.ingreso_tramite_id)}`);
  }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '220px minmax(0, 1fr)' }, gap: 2 }}>
      <Paper variant="outlined" sx={{ p: 2, alignSelf: 'start', borderRadius: 2 }}>
        <Typography sx={{ mb: 1.5, fontWeight: 700 }}>Pasos de esta atención</Typography>
        <Stack spacing={0.5}>
          {PASOS.map((paso, index) => (
            <Stack key={paso} direction="row" spacing={1} sx={{ alignItems: 'center', p: 1, borderRadius: 1, bgcolor: index === 1 ? 'action.selected' : 'transparent', color: index === 1 ? 'primary.main' : 'text.secondary' }}>
              {index === 0 ? <CheckCircleOutlineOutlinedIcon fontSize="small" color="success" /> : <Chip size="small" label={index + 1} variant="outlined" sx={{ width: 24, height: 24, '& .MuiChip-label': { px: 0 } }} />}
              <Typography variant="body2" sx={{ fontWeight: index === 1 ? 700 : 500 }}>{paso}</Typography>
            </Stack>
          ))}
        </Stack>
                <Divider sx={{ my: 1.5 }} />
        <Button component={Link} href="/tramite-aranceles/expedientes" size="small" startIcon={<ArrowBackOutlinedIcon />}>Ver trámites</Button>
      </Paper>

      <Box sx={{ minWidth: 0 }}>
        <Typography variant="overline" color="primary.main" sx={{ fontWeight: 800 }}>PASO 2 DE 5</Typography>
        <Typography variant="h5" sx={{ fontWeight: 750 }}>Documentos</Typography>
        <Typography color="text.secondary" sx={{ mb: 1.5 }}>Registre la recepción, revisión y archivos de cada requisito.</Typography>

        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, mb: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' }, gap: 1, mb: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Documentos de la atención</Typography>
              <Typography variant="body2" color="text.secondary">Trámite {atencion.tramite.nro_tramite} · Recepción {fecha}</Typography>
              <Typography variant="body2" color="text.secondary">{atencion.servicio.nro_arancel} · {atencion.servicio.descripcion}</Typography>
            </Box>
            <Chip label={`${verificados} de ${requisitos.length} verificados`} color={expedienteCompleto ? 'success' : 'warning'} />
          </Stack>

          {error ? <Alert severity="error" sx={{ mb: 1.5 }}>{error}</Alert> : null}
          {!requisitos.length ? (
            <Box sx={{ py: 5, textAlign: 'center' }}>
              <DescriptionOutlinedIcon color="disabled" sx={{ mb: 1 }} />
              <Typography sx={{ fontWeight: 700 }}>El servicio no tiene requisitos configurados</Typography>
              <Typography variant="body2" color="text.secondary">No hay documentos por validar en este trámite.</Typography>
            </Box>
          ) : requisitos.map((requisito) => (
            <Paper key={requisito.id} variant="outlined" sx={{ p: 2, mb: 1.5, borderRadius: 2 }}>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { md: 'flex-start' } }}>
                <Box sx={{ display: 'flex', gap: 1.25, minWidth: 0 }}>
                  <DescriptionOutlinedIcon color="action" />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 700 }}>{requisito.orden}. {requisito.nombre}</Typography>
                    <Typography variant="body2" color="text.secondary">{requisito.descripcion || requisito.codigo}</Typography>
                    <Chip size="small" sx={{ mt: 0.75 }} label={etiquetaEstado(requisito.estado_revision)} color={requisito.estado_revision === 'VERIFICADO' ? 'success' : requisito.estado_revision === 'OBSERVADO' ? 'error' : 'warning'} />
                  </Box>
                </Box>
                <TextField
                  select
                  size="small"
                  label="Estado de revisión"
                  value={requisito.estado_revision}
                  disabled={actualizandoId === requisito.id}
                  onChange={(event) => void cambiarEstado(requisito.id, event.target.value as typeof ESTADOS_REVISION[number]['valor'])}
                  sx={{ minWidth: { xs: '100%', md: 210 } }}
                >
                  {ESTADOS_REVISION.map((estado) => <MenuItem key={estado.valor} value={estado.valor}>{estado.etiqueta}</MenuItem>)}
                </TextField>
              </Stack>

              <TextField
                fullWidth
                multiline
                minRows={2}
                label="Observación"
                value={requisito.observacion ?? ''}
                inputRef={(element: HTMLInputElement | HTMLTextAreaElement | null) => {
                  observacionInputs.current[requisito.id] = element;
                }}
                onChange={(event) => {
                  setRequisitos((actuales) => actuales.map((item) => item.id === requisito.id ? { ...item, observacion: event.target.value } : item));
                }}
                onBlur={(event) => void guardarObservacion(requisito.id, event.target.value)}
                sx={{ mt: 1.5 }}
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 1, mt: 1.5, mb: requisito.adjuntos.length ? 1 : 0 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Adjuntos ({requisito.adjuntos.length})</Typography>
                <Button component="label" size="small" variant="outlined" startIcon={<AttachFileOutlinedIcon />} disabled={subiendoId === requisito.id}>
                  {subiendoId === requisito.id ? 'Subiendo…' : 'Adjuntar archivo'}
                  <input hidden type="file" onChange={(event) => { void adjuntar(requisito.id, event.target.files?.[0]); event.currentTarget.value = ''; }} />
                </Button>
              </Stack>

              {requisito.adjuntos.length ? (
                <Box sx={{ width: '100%', overflowX: 'auto' }}>
                  <Table size="small" aria-label={`Adjuntos de ${requisito.nombre}`}>
                    <TableHead><TableRow><TableCell>Archivo</TableCell><TableCell>Descripción</TableCell><TableCell>Fecha</TableCell><TableCell align="right">Acción</TableCell></TableRow></TableHead>
                    <TableBody>
                      {requisito.adjuntos.map((adjunto: AdjuntoVut) => (
                        <TableRow key={adjunto.id}>
                          <TableCell>{adjunto.nombre_origen}</TableCell>
                          <TableCell>{adjunto.descripcion || '—'}</TableCell>
                          <TableCell>{fechaHora(adjunto.created_at)}</TableCell>
                          <TableCell align="right"><Button component={Link} href={`/api/tramite-vut/adjuntos/${encodeURIComponent(adjunto.id)}/descargar`} size="small" startIcon={<DownloadOutlinedIcon />}>Descargar</Button></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              ) : null}
            </Paper>
          ))}
                    <Alert severity="info" sx={{ mt: 1.5 }}>Cada requisito del servicio se controla por trámite. Para avanzar, todos los requisitos asociados deben estar verificados.</Alert>
          <Stack direction="row" sx={{ mt: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={verFaltantes}>Ver qué falta</Button>
          </Stack>
        </Paper>

         <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 2 }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
            <Button component={Link} href="/tramite-aranceles/expedientes">← Trámites</Button>
            <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>{expedienteCompleto ? 'Requisitos completos. Puede generar la liquidación.' : 'Verifique los requisitos para continuar.'}</Typography>
            <Button onClick={() => void continuarALiquidacion()} variant="contained" disabled={!expedienteCompleto || avanzando}>{avanzando ? 'Guardando…' : 'Ir a liquidación →'}</Button>
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
}

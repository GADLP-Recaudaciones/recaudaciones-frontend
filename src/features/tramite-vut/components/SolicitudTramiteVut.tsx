'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Box, Button, Card, CardActionArea, CardContent, Checkbox, CircularProgress, FormControlLabel, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import { useToast } from '@/common/components/ToastProvider';
import { PersonaCatalogoPicker, type PersonaSeleccionada } from '@/features/tributaria/atencion/components/PersonaCatalogoPicker';
import type { ArancelGeneral } from '@/features/aranceles/arancel-general/tipos';
import type { ArancelDetalle } from '@/features/aranceles/detalles/tipos';
import { listarTiposTramiteAction } from '@/features/tramites/acciones';
import { crearTramiteAction, listarArancelesVutAction, listarDetallesArancelVutAction } from '../acciones';
import type { TipoTramite } from '../tipos';

function fechaLocalActual(): string {
  const ahora = new Date();
  return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`;
}

export function SolicitudTramiteVut() {
  const router = useRouter();
  const toast = useToast();
  const [tipos, setTipos] = useState<TipoTramite[]>([]);
  const [tipoId, setTipoId] = useState('');
  const [aranceles, setAranceles] = useState<ArancelGeneral[]>([]);
  const [detalles, setDetalles] = useState<ArancelDetalle[]>([]);
  const [arancelGeneralId, setArancelGeneralId] = useState('');
  const [arancelDetalleId, setArancelDetalleId] = useState('');
  const [busquedaServicio, setBusquedaServicio] = useState('');
  const [persona, setPersona] = useState<PersonaSeleccionada | null>(null);
  const [esRepresentante, setEsRepresentante] = useState(false);
  const [representante, setRepresentante] = useState<PersonaSeleccionada | null>(null);
  const [fecha, setFecha] = useState(fechaLocalActual);
  const [observaciones, setObservaciones] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    void Promise.all([listarTiposTramiteAction('VUT'), listarArancelesVutAction(), listarDetallesArancelVutAction()]).then(([resultadoTipos, resultadoAranceles, resultadoDetalles]) => {
      if (!vigente) return;
      const errorCarga = [resultadoTipos, resultadoAranceles, resultadoDetalles].find((resultado) => !resultado.ok);
      if (errorCarga && !errorCarga.ok) setError(errorCarga.mensaje);
      else {
        if (resultadoTipos.ok) {
          const tiposVut = resultadoTipos.tipos.filter((tipo) => tipo.grupo === 'VUT');
          setTipos(tiposVut);
          if (tiposVut.length === 1) setTipoId(tiposVut[0].id);
        }
        if (resultadoAranceles.ok) setAranceles(resultadoAranceles.opciones);
        if (resultadoDetalles.ok) setDetalles(resultadoDetalles.opciones);
        setError('');
      }
      setCargando(false);
    }).catch(() => {
      if (vigente) {
        setError('No se pudieron cargar las opciones para iniciar la atención.');
        setCargando(false);
      }
    });
    return () => { vigente = false; };
  }, [version]);

  const detallesVisibles = useMemo(() => detalles.filter((detalle) =>
    detalle.arancel_general_id === arancelGeneralId &&
    (!busquedaServicio.trim() || `${detalle.nro_arancel} ${detalle.descripcion}`.toLocaleLowerCase().includes(busquedaServicio.trim().toLocaleLowerCase())),
  ), [arancelGeneralId, busquedaServicio, detalles]);
  const detalleSeleccionado = detalles.find((detalle) => detalle.id === arancelDetalleId);

  async function registrar() {
        if (!tipoId || !fecha || !arancelGeneralId || !arancelDetalleId || !persona) {
      setError('Complete el tipo de atención, fecha, servicio y titular.');
      return;
    }
    if (esRepresentante && !representante) {
      setError('Indique el representante legal o solicitante distinto al titular.');
      return;
    }
    setGuardando(true);
    setError('');
    const resultado = await crearTramiteAction({
      tipo_tramite_id: tipoId,
      arancel_detalle_id: arancelDetalleId,
      persona_natural_id: persona.tipo === 'NATURAL' ? persona.id : undefined,
      persona_juridica_id: persona.tipo === 'JURIDICA' ? persona.id : undefined,
      fecha_ingreso: fecha,
      observaciones: observaciones.trim() || undefined,
      representante_natural_id: esRepresentante && representante ? representante.id : undefined,
    });
    setGuardando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      toast.error(resultado.mensaje);
      return;
    }
    toast.success(`Se inició la atención ${resultado.tramite.nro_tramite}.`);
    router.push(`/tramite-vut/expedientes/${encodeURIComponent(resultado.tramite.id)}`);
  }

  return (
    <Stack spacing={2}>
      {error ? <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => { setCargando(true); setError(''); setVersion((value) => value + 1); }}>Reintentar</Button>}>{error}</Alert> : null}
      {cargando ? <Paper variant="outlined" sx={{ p: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress size={28} /></Paper> : (
        <>
          <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
            <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 700 }}>Solicitud y persona</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Seleccione el tipo de atención y el servicio que se registrarán en el trámite VUT.</Typography>
            {tipos.length ? (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 1.5, mb: 2 }}>
                {tipos.map((tipo) => (
                  <Card key={tipo.id} variant="outlined" sx={{ borderColor: tipoId === tipo.id ? 'primary.main' : 'divider', bgcolor: tipoId === tipo.id ? 'action.selected' : 'background.paper' }}>
                    <CardActionArea onClick={() => setTipoId(tipo.id)}>
                      <CardContent sx={{ p: 1.5 }}><Typography sx={{ fontWeight: 700 }}>{tipo.nombre}</Typography><Typography variant="body2" color="text.secondary">{tipo.descripcion || 'Atención de trámites y servicios.'}</Typography></CardContent>
                    </CardActionArea>
                  </Card>
                ))}
              </Box>
            ) : <Alert severity="warning" sx={{ mb: 2 }}>No hay tipos de atención configurados.</Alert>}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <TextField required type="date" label="Fecha de recepción" value={fecha} onChange={(event) => setFecha(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
              <TextField select required label="Arancel general" value={arancelGeneralId} onChange={(event) => { setArancelGeneralId(event.target.value); setArancelDetalleId(''); setBusquedaServicio(''); }}>
                <MenuItem value=""><em>Seleccione el grupo de aranceles</em></MenuItem>
                {aranceles.map((arancel) => <MenuItem key={arancel.id} value={arancel.id}>{arancel.nombre}</MenuItem>)}
              </TextField>
              <TextField label="Buscar arancel detallado" value={busquedaServicio} onChange={(event) => setBusquedaServicio(event.target.value)} disabled={!arancelGeneralId} helperText="Puede escribir el número o parte de la descripción." />
              <TextField select required label="Arancel detallado / servicio" value={arancelDetalleId} onChange={(event) => setArancelDetalleId(event.target.value)} disabled={!arancelGeneralId}>
                <MenuItem value=""><em>{arancelGeneralId ? 'Seleccione el servicio' : 'Primero seleccione el arancel general'}</em></MenuItem>
                {detallesVisibles.map((detalle) => <MenuItem key={detalle.id} value={detalle.id}>{detalle.nro_arancel} · {detalle.descripcion}</MenuItem>)}
              </TextField>
            </Box>
            {detalleSeleccionado ? <Alert severity="info" sx={{ mt: 2 }}>Servicio seleccionado: {detalleSeleccionado.descripcion}{detalleSeleccionado.monto != null ? ` · Bs ${detalleSeleccionado.monto}` : ''}</Alert> : null}
            {aranceles.length === 0 ? <Alert severity="warning" sx={{ mt: 2 }}>No hay aranceles generales activos disponibles.</Alert> : null}
          </Paper>

                    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
            <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 700 }}>Titular del trámite</Typography>
            {persona ? (
              <Paper
                variant="outlined"
                sx={{ p: 1.75, borderColor: 'success.main', bgcolor: 'action.hover' }}
              >
                <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 1.5 }}>
                  <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                    <CheckCircleOutlinedIcon color="success" />
                    <Box>
                      <Typography variant="caption" color="success.dark" sx={{ fontWeight: 800, textTransform: 'uppercase' }}>
                        Titular seleccionado
                      </Typography>
                      <Typography sx={{ fontWeight: 700 }}>{persona.nombre}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {persona.tipo === 'NATURAL' ? 'Persona natural' : 'Persona jurídica'} · {persona.documento}
                      </Typography>
                    </Box>
                  </Stack>
                  <Button variant="outlined" onClick={() => { setPersona(null); setEsRepresentante(false); setRepresentante(null); }}>Cambiar persona</Button>
                </Stack>
              </Paper>
            ) : (
              <>
                <PersonaCatalogoPicker compact onSeleccionar={setPersona} />
                <Typography variant="caption" color="text.secondary">Busque antes de registrar una nueva persona. La ficha podrá reutilizarse en cualquier atención.</Typography>
              </>
            )}

            <FormControlLabel
              sx={{ mt: 2 }}
              control={<Checkbox checked={esRepresentante} onChange={(event) => { setEsRepresentante(event.target.checked); if (!event.target.checked) setRepresentante(null); }} />}
              label="El trámite será presentado por un representante legal o solicitante distinto al titular"
            />

            {esRepresentante ? (
              <Box sx={{ mt: 1.5 }}>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>Representante / solicitante</Typography>
                {representante ? (
                  <Paper variant="outlined" sx={{ p: 1.75, borderColor: 'info.main', bgcolor: 'action.hover' }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 1.5 }}>
                      <Box>
                        <Typography sx={{ fontWeight: 700 }}>{representante.nombre}</Typography>
                        <Typography variant="body2" color="text.secondary">{representante.tipo === 'NATURAL' ? 'Persona natural' : 'Persona jurídica'} · {representante.documento}</Typography>
                      </Box>
                      <Button variant="outlined" onClick={() => setRepresentante(null)}>Cambiar representante</Button>
                    </Stack>
                  </Paper>
                ) : (
                  <PersonaCatalogoPicker compact onSeleccionar={setRepresentante} />
                )}
              </Box>
            ) : null}
          </Paper>

          <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
            <Typography variant="h6" sx={{ mb: 1.5, fontWeight: 700 }}>Información adicional</Typography>
            <TextField fullWidth multiline minRows={3} label="Observaciones" value={observaciones} onChange={(event) => setObservaciones(event.target.value)} />
          </Paper>

          <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
            <Stack direction={{ xs: 'column-reverse', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
              <Button href="/tramite-vut" color="inherit">Cancelar</Button>
              <Button variant="contained" onClick={() => void registrar()} disabled={guardando || tipos.length === 0 || aranceles.length === 0} endIcon={guardando ? <CircularProgress size={16} color="inherit" /> : <ArrowForwardOutlinedIcon />}>
                {guardando ? 'Registrando atención…' : 'Registrar e iniciar atención'}
              </Button>
            </Stack>
          </Paper>
        </>
      )}
    </Stack>
  );
}

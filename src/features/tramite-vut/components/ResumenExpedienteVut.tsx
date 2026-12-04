'use client';

import Link from 'next/link';
import {
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import RadioButtonUncheckedOutlinedIcon from '@mui/icons-material/RadioButtonUncheckedOutlined';
import type { AtencionVut } from '../tipos';
import { PersonasTramiteVut } from './PersonasTramiteVut';
import { PagosTramiteVut } from './PagosTramiteVut';

const PASOS = [
  { clave: 'REGISTRADO', etiqueta: 'Solicitud y persona', ruta: '' },
  { clave: 'DOCUMENTOS', etiqueta: 'Documentos', ruta: '' },
  { clave: 'LIQUIDACION', etiqueta: 'Liquidación', ruta: '/liquidacion' },
  { clave: 'PAGO', etiqueta: 'Pago', ruta: '/pago' },
  { clave: 'FINALIZACION', etiqueta: 'Finalización', ruta: '/finalizacion' },
] as const;

const ORDEN_ESTADO: Record<string, number> = {
  REGISTRADO: 0,
  DOCUMENTOS: 1,
  LIQUIDACION: 2,
  PAGO: 3,
  FINALIZACION: 4,
  CONCLUIDO: 5,
  FINALIZADO: 5,
};

function Campo({ etiqueta, valor }: { etiqueta: string; valor: React.ReactNode }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>{etiqueta}</Typography>
      <Typography variant="body2">{valor || '—'}</Typography>
    </Box>
  );
}

function fecha(valor: string | null | undefined) {
  if (!valor) return '—';
  const d = new Date(`${valor}T12:00:00`);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-BO');
}

export function ResumenExpedienteVut({ atencion }: { atencion: AtencionVut }) {
  const { tramite, servicio, requisitos } = atencion;
  const base = `/tramite-aranceles/expedientes/${encodeURIComponent(tramite.id)}`;
  const ciclo = `?ingreso=${encodeURIComponent(atencion.ingreso_tramite_id)}`;
  const estadoActual = ORDEN_ESTADO[tramite.estado_tramite] ?? 0;
  const verificados = requisitos.filter((r: AtencionVut['requisitos'][number]) => r.estado_revision === 'VERIFICADO').length; 
  const siguientePaso = PASOS.find((paso, index) => index > estadoActual && paso.ruta) ?? null;
  const rutaContinuar = siguientePaso ? `${base}${siguientePaso.ruta}${ciclo}` : `${base}${ciclo}`;

  return (
    <Stack spacing={2}>
      {/* Datos del trámite */}
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' }, gap: 1, mb: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>{tramite.nro_tramite}</Typography>
            <Typography variant="body2" color="text.secondary">
              {tramite.tipo_tramite?.nombre ?? 'Trámite VUT'} · Gestión {tramite.gestion}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Chip
              size="small"
              label={tramite.estado_tramite.replaceAll('_', ' ')}
              color={['CONCLUIDO', 'FINALIZADO'].includes(tramite.estado_tramite) ? 'success' : 'default'}
            />
            <Chip
              size="small"
              variant="outlined"
              label={tramite.estado}
              color={tramite.estado === 'ACTIVO' ? 'success' : 'default'}
            />
          </Stack>
        </Stack>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))', md: 'repeat(3, minmax(0,1fr))' }, gap: 2 }}>
          <Campo etiqueta="Titular" valor={tramite.persona} />
          <Campo etiqueta="Fecha de recepción" valor={fecha(tramite.fecha_ingreso)} />
          <Campo etiqueta="Observaciones" valor={tramite.observaciones} />
        </Box>
      </Paper>

      {/* Servicio */}
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>Servicio solicitado</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' }, gap: 2 }}>
          <Campo etiqueta="Nro. arancel" valor={servicio.nro_arancel} />
          <Campo etiqueta="Descripción" valor={servicio.descripcion} />
          <Campo etiqueta="Monto" valor={servicio.monto != null ? `Bs ${servicio.monto}` : 'Variable'} />
          <Campo etiqueta="Requisitos verificados" valor={`${verificados} de ${requisitos.length}`} />
        </Box>
      </Paper>


      {/* Personas del trámite (solo lectura) */}
      <PersonasTramiteVut tramiteId={tramite.id} />
      {/* Pagos del trámite (solo lectura) */}
      <PagosTramiteVut tramiteId={tramite.id} />

      {/* Progreso por pasos */}
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>Avance del expediente</Typography>
        <Stack spacing={1}>
          {PASOS.map((paso, index) => {
            const completado = index < estadoActual;
            const actual = index === estadoActual;
            return (
              <Stack
                key={paso.clave}
                direction={{ xs: 'column', sm: 'row' }}
                sx={{
                  alignItems: { sm: 'center' },
                  justifyContent: 'space-between',
                  gap: 1,
                  p: 1.25,
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: actual ? 'primary.main' : 'divider',
                  bgcolor: actual ? 'action.selected' : 'transparent',
                }}
              >
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  {completado
                    ? <CheckCircleOutlineOutlinedIcon fontSize="small" color="success" />
                    : <RadioButtonUncheckedOutlinedIcon fontSize="small" color={actual ? 'primary' : 'disabled'} />}
                  <Typography sx={{ fontWeight: actual ? 700 : 500 }}>{index + 1}. {paso.etiqueta}</Typography>
                  {actual ? <Chip size="small" label="En curso" color="primary" /> : null}
                  {completado ? <Chip size="small" label="Completado" color="success" variant="outlined" /> : null}
                </Stack>
                {tramite.estado_tramite !== 'FINALIZADO' && paso.ruta && index <= estadoActual + 1 ? (
                  <Button
                    component={Link}
                    href={`${base}${paso.ruta}${ciclo}`}
                    size="small"
                    variant={actual ? 'contained' : 'outlined'}
                    endIcon={<ArrowForwardOutlinedIcon />}
                  >
                    {actual ? 'Ir al paso' : 'Ver'}
                  </Button>
                ) : null}
              </Stack>
            );
          })}
        </Stack>
        <Divider sx={{ my: 2 }} />
        <Stack direction={{ xs: 'column-reverse', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
          <Button component={Link} href="/tramite-aranceles" color="inherit">← Volver al listado</Button>
          {tramite.estado_tramite === 'FINALIZADO' ? (
            <Chip icon={<CheckCircleOutlineOutlinedIcon />} color="success" label="Trámite finalizado definitivamente" />
          ) : (
            <Button component={Link} href={rutaContinuar} variant="contained" endIcon={<ArrowForwardOutlinedIcon />}>
              Continuar donde quedó
            </Button>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
}

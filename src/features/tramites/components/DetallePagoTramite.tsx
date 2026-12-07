'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Fab,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import type { PagoTramiteDetalle } from '../tipos';

function fecha(valor: string | null | undefined) {
  if (!valor) return '—';
  const d = new Date(`${valor.slice(0, 10)}T12:00:00`);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-BO');
}

function fechaHora(valor: string | null | undefined) {
  if (!valor) return '—';
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('es-BO');
}

function dinero(valor: string | number | null | undefined, moneda: string | null | undefined) {
  const n = Number(valor ?? 0);
  if (!Number.isFinite(n)) return '—';
  const formateado = new Intl.NumberFormat('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
  return `${moneda ?? 'BOB'} ${formateado}`;
}

function colorEstadoPago(estado: string): 'success' | 'warning' | 'error' | 'default' {
  const e = estado.toUpperCase();
  if (['PAGADO', 'CONFIRMADO'].includes(e)) return 'success';
  if (['PENDIENTE', 'EN_VERIFICACION'].includes(e)) return 'warning';
  if (['RECHAZADO', 'ANULADO'].includes(e)) return 'error';
  return 'default';
}

function Campo({ etiqueta, valor }: { etiqueta: string; valor: React.ReactNode }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
        {etiqueta}
      </Typography>
      <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
        {valor || '—'}
      </Typography>
    </Box>
  );
}

function Seccion({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
        {titulo}
      </Typography>
      {children}
    </Paper>
  );
}

function nombreTitular(pago: PagoTramiteDetalle) {
  const natural = pago.tramite?.persona_natural;
  const juridica = pago.tramite?.persona_juridica;
  if (natural) {
    return [natural.nombres, natural.apellido_paterno, natural.apellido_materno]
      .filter(Boolean)
      .join(' ');
  }
  return juridica?.razon_social ?? '—';
}

function documentoTitular(pago: PagoTramiteDetalle) {
  const natural = pago.tramite?.persona_natural;
  const juridica = pago.tramite?.persona_juridica;
  if (natural?.numero_documento) return natural.numero_documento;
  if (juridica?.nit) return `NIT ${juridica.nit}`;
  return '—';
}

export function DetallePagoTramite({ pago }: { pago: PagoTramiteDetalle }) {
  const [mostrarFlechaArriba, setMostrarFlechaArriba] = useState(false);

  useEffect(() => {
    const actualizar = () => setMostrarFlechaArriba(window.scrollY > 350);
    actualizar();
    window.addEventListener('scroll', actualizar, { passive: true });
    return () => window.removeEventListener('scroll', actualizar);
  }, []);

  const tipo = pago.tramite?.tipo_tramite;

  return (
    <Stack spacing={2}>
      {/* Barra superior: título + botón volver */}
      <Paper variant="outlined" sx={{ px: { xs: 1.5, sm: 2.5 }, py: 1.5, borderRadius: 2 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 750 }}>
              Detalle de pago
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Comprobante, pagador, cuenta destino y trámite asociado.
            </Typography>
          </Box>
          <Button
            component={Link}
            href="/tramites/pagos"
            variant="outlined"
            startIcon={<ArrowBackOutlinedIcon />}
          >
            Volver a pagos
          </Button>
        </Stack>
      </Paper>

      {/* Comprobante */}
      <Seccion titulo="Comprobante">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))', md: 'repeat(3, minmax(0,1fr))' },
            gap: 2,
          }}
        >
          <Campo etiqueta="Nro. comprobante" valor={pago.nro_comprobante ?? '—'} />
          <Campo etiqueta="Referencia de pago" valor={pago.referencia_pago} />
          <Campo etiqueta="Nro. transacción" valor={pago.nro_transaccion ?? '—'} />
          <Campo etiqueta="Fecha del pago" valor={fecha(pago.fecha)} />
          <Campo etiqueta="Tipo de pago" valor={pago.tipo_pago} />
          <Campo etiqueta="Origen del registro" valor={pago.origen_registro} />
          <Campo etiqueta="Monto" valor={dinero(pago.monto, pago.moneda)} />
          <Campo
            etiqueta="Estado del pago"
            valor={<Chip size="small" label={pago.estado_pago} color={colorEstadoPago(pago.estado_pago)} />}
          />
          <Campo
            etiqueta="Estado del registro"
            valor={
              <Chip
                size="small"
                variant="outlined"
                label={pago.estado}
                color={pago.estado === 'ACTIVO' ? 'success' : 'default'}
              />
            }
          />
        </Box>
      </Seccion>

      {/* Pagador */}
      <Seccion titulo="Pagador">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' },
            gap: 2,
          }}
        >
          <Campo etiqueta="Nombre del pagador" valor={pago.nombre_pagador ?? '—'} />
          <Campo etiqueta="Documento" valor={pago.documento_pagador ?? '—'} />
        </Box>
      </Seccion>

      {/* Cuenta destino */}
      <Seccion titulo="Cuenta bancaria destino">
        {pago.cuenta_bancaria ? (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))', md: 'repeat(3, minmax(0,1fr))' },
              gap: 2,
            }}
          >
            <Campo etiqueta="Número de cuenta" valor={pago.cuenta_bancaria.nro_cuenta} />
            <Campo etiqueta="Nombre de la cuenta" valor={pago.cuenta_bancaria.nombre_cuenta} />
            <Campo etiqueta="Tipo" valor={pago.cuenta_bancaria.tipo} />
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Sin cuenta bancaria asociada.
          </Typography>
        )}
      </Seccion>

      {/* Trámite asociado */}
      <Seccion titulo="Trámite asociado">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' },
            gap: 2,
          }}
        >
          <Campo etiqueta="Nro. trámite" valor={pago.tramite?.nro_tramite ?? '—'} />
          <Campo
            etiqueta="Tipo de trámite"
            valor={tipo ? `${tipo.nombre} (${tipo.grupo})` : '—'}
          />
          <Campo etiqueta="Titular" valor={nombreTitular(pago)} />
          <Campo etiqueta="Documento del titular" valor={documentoTitular(pago)} />
          <Campo etiqueta="Fecha de ingreso" valor={fecha(pago.tramite?.fecha_ingreso)} />
        </Box>
        {pago.tramite?.id ? (
          <>
            <Divider sx={{ my: 2 }} />
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'flex-end' }}>
              <Button
                component={Link}
                href={`/tramites/${encodeURIComponent(pago.tramite.id)}`}
                size="small"
                variant="outlined"
              >
                Ver trámite
              </Button>
            </Stack>
          </>
        ) : null}
      </Seccion>

      {/* Verificación */}
      <Seccion titulo="Verificación">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' },
            gap: 2,
          }}
        >
          <Campo etiqueta="Fecha de transacción" valor={fechaHora(pago.fecha_transaccion)} />
          <Campo etiqueta="Fecha de confirmación" valor={fechaHora(pago.fecha_confirmacion)} />
          <Campo etiqueta="Verificado por" valor={pago.responsable_verificacion ?? '—'} />
          <Campo etiqueta="Observación general" valor={pago.observacion ?? '—'} />
          <Campo etiqueta="Motivo de rechazo" valor={pago.motivo_rechazo ?? '—'} />
          <Campo etiqueta="Observación de verificación" valor={pago.observacion_verificacion ?? '—'} />
        </Box>
      </Seccion>

      {/* Auditoría */}
      <Seccion titulo="Auditoría">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' },
            gap: 2,
          }}
        >
          <Campo etiqueta="Creado por" valor={pago.responsable_creacion ?? '—'} />
          <Campo etiqueta="Fecha de creación" valor={fechaHora(pago.created_at)} />
          <Campo etiqueta="Actualizado por" valor={pago.responsable_actualizacion ?? '—'} />
          <Campo etiqueta="Fecha de actualización" valor={fechaHora(pago.updated_at)} />
        </Box>
      </Seccion>

      {mostrarFlechaArriba ? (
        <Tooltip title="Volver al inicio">
          <Fab
            color="primary"
            size="medium"
            aria-label="Volver al inicio del detalle"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            sx={{
              position: 'fixed',
              right: { xs: 16, sm: 28 },
              bottom: { xs: 16, sm: 28 },
              zIndex: (tema) => tema.zIndex.drawer + 1,
            }}
          >
            <KeyboardArrowUpIcon />
          </Fab>
        </Tooltip>
      ) : null}
    </Stack>
  );
}
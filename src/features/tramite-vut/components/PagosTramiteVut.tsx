'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import { listarPagosTramiteVutAction } from '../acciones';
import type { PagoVut } from '../tipos';

function fechaCorta(valor: string | Date | null | undefined) {
  if (!valor) return '—';
  const d = typeof valor === 'string' ? new Date(`${valor}T12:00:00`) : valor;
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-BO');
}

function fechaHora(valor: string | Date | null | undefined) {
  if (!valor) return '—';
  const d = valor instanceof Date ? valor : new Date(valor);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('es-BO');
}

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

/**
 * Bloque "Pagos del trámite" en modo solo lectura.
 * Muestra todos los pagos registrados para el trámite.
 */
export function PagosTramiteVut({ tramiteId }: { tramiteId: string }) {
  const [pagos, setPagos] = useState<PagoVut[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    const resultado = await listarPagosTramiteVutAction(tramiteId);
    setCargando(false);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      return;
    }
    setError('');
    setPagos(resultado.pagos);
  }, [tramiteId]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  if (cargando) {
    return (
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress size={24} />
      </Paper>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 1, mb: 1.5 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Pagos del trámite</Typography>
          <Typography variant="body2" color="text.secondary">Total registrados: {pagos.length}</Typography>
        </Box>
      </Stack>

      <Box sx={{ width: '100%', overflowX: 'auto' }}>
        <Table size="small" aria-label="Pagos del trámite">
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell>Comprobante</TableCell>
              <TableCell>Tipo</TableCell>
              <TableCell align="right">Monto</TableCell>
              <TableCell>Pagador</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Confirmación</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pagos.map((pago) => (
              <TableRow key={pago.id}>
                <TableCell>{fechaCorta(pago.fecha)}</TableCell>
                <TableCell>{pago.nro_comprobante ?? pago.referencia_pago ?? '—'}</TableCell>
                <TableCell>{pago.tipo_pago}</TableCell>
                <TableCell align="right">{monto(pago.monto, pago.moneda)}</TableCell>
                <TableCell>
                  {pago.nombre_pagador
                    ? <>{pago.nombre_pagador}{pago.documento_pagador ? ` · ${pago.documento_pagador}` : ''}</>
                    : '—'}
                </TableCell>
                <TableCell>
                  <Chip size="small" color={colorEstado(pago.estado_pago)} label={pago.estado_pago} />
                </TableCell>
                <TableCell>{fechaHora(pago.fecha_confirmacion)}</TableCell>
              </TableRow>
            ))}
            {pagos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <Box sx={{ py: 3, textAlign: 'center' }}>
                    <PaymentsOutlinedIcon color="disabled" sx={{ mb: 0.5 }} />
                    <Typography variant="body2" color="text.secondary">Sin pagos registrados para este trámite.</Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Box>
    </Paper>
  );
}
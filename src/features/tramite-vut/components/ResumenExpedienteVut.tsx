'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Fab,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import RadioButtonUncheckedOutlinedIcon from '@mui/icons-material/RadioButtonUncheckedOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import type {
  AtencionPagoResumen,
  AtencionResumenTramite,
  AtencionVut,
  EstadoAtencionResumen,
} from '../tipos';
import { listarAtencionesVutAction, obtenerResumenPersonasTramiteAction } from '../acciones';
import { PersonasTramiteVut } from './PersonasTramiteVut';
import { AcordeonRecurso } from '@/features/aranceles/comun/components/AcordeonRecursoArancel';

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
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
        {etiqueta}
      </Typography>
      <Typography variant="body2">{valor || '—'}</Typography>
    </Box>
  );
}

function fecha(valor: string | null | undefined) {
  if (!valor) return '—';
  const d = new Date(`${valor}T12:00:00`);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-BO');
}

function fechaHora(valor: string | null | undefined) {
  if (!valor) return '—';
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('es-BO');
}

function moneda(valor: string | number | null | undefined) {
  const n = Number(valor ?? 0);
  if (!Number.isFinite(n)) return '0,00';
  return new Intl.NumberFormat('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

function etiquetaEstadoAtencion(estado: EstadoAtencionResumen) {
  switch (estado) {
    case 'CONCLUIDA':
      return 'Concluida y pagada';
    case 'EN_CURSO':
      return 'En curso';
    case 'PENDIENTE_LIQUIDACION':
    default:
      return 'Pendiente de liquidación';
  }
}

function colorEstadoAtencion(
  estado: EstadoAtencionResumen,
): 'success' | 'warning' | 'default' {
  if (estado === 'CONCLUIDA') return 'success';
  if (estado === 'EN_CURSO') return 'warning';
  return 'default';
}

function colorEstadoPago(estado: string): 'success' | 'warning' | 'error' | 'default' {
  const e = estado.toUpperCase();
  if (['PAGADO', 'CONFIRMADO'].includes(e)) return 'success';
  if (['PENDIENTE', 'EN_VERIFICACION'].includes(e)) return 'warning';
  if (['RECHAZADO', 'ANULADO'].includes(e)) return 'error';
  return 'default';
}

interface ItemAcordeonAtencion {
  id: string;
  titulo: string;
  subtitulo?: string;
  estado?: string;
  chipExtra?: React.ReactNode;
  acciones?: React.ReactNode;
  atencion: AtencionResumenTramite;
}

function TablaDetallesLiquidacion({
  atencion,
}: {
  atencion: AtencionResumenTramite;
}) {
  if (!atencion.liquidacion) {
    return (
      <Alert severity="info" sx={{ mb: 1.5 }}>
        Esta atención todavía no tiene liquidación registrada.
      </Alert>
    );
  }
  const { liquidacion } = atencion;
  return (
    <Box sx={{ width: '100%', overflowX: 'auto', mb: 1.5 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ justifyContent: 'space-between', gap: 1, mb: 1 }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <ReceiptLongOutlinedIcon fontSize="small" color="primary" />
          <Typography sx={{ fontWeight: 700 }}>
            Liquidación {liquidacion.nro_liquidacion}
          </Typography>
          <Chip
            size="small"
            label={liquidacion.estado_liquidacion}
            color={
              ['PAGADO', 'CONCLUIDO'].includes(liquidacion.estado_liquidacion)
                ? 'success'
                : 'warning'
            }
          />
        </Stack>
        <Stack direction="row" spacing={2}>
          <Typography variant="caption" color="text.secondary">
            Fecha: {fecha(liquidacion.fecha)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Total: Bs {moneda(liquidacion.monto_total)}
          </Typography>
        </Stack>
      </Stack>
      <Table size="small" aria-label={`Detalles de la liquidación ${liquidacion.nro_liquidacion}`}>
        <TableHead>
          <TableRow>
            <TableCell>Concepto</TableCell>
            <TableCell align="right">Cantidad</TableCell>
            <TableCell align="right">Precio unit.</TableCell>
            <TableCell align="right">Subtotal</TableCell>
            <TableCell>Nro. certificado</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {liquidacion.detalles.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5}>
                <Typography variant="body2" color="text.secondary">
                  La liquidación no tiene detalles.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            liquidacion.detalles.map((d) => (
              <TableRow key={d.id}>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {d.nro_arancel ?? '—'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {d.descripcion ?? '—'}
                  </Typography>
                </TableCell>
                <TableCell align="right">{d.cantidad}</TableCell>
                <TableCell align="right">Bs {moneda(d.precio_unitario)}</TableCell>
                <TableCell align="right">Bs {moneda(d.subtotal)}</TableCell>
                <TableCell>{d.codigo_certificado || '—'}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {liquidacion.observacion ? (
        <Alert severity="info" sx={{ mt: 1 }}>
          {liquidacion.observacion}
        </Alert>
      ) : null}
    </Box>
  );
}

function TablaPagosAtencion({ pagos }: { pagos: AtencionPagoResumen[] }) {
  return (
    <Box sx={{ width: '100%', overflowX: 'auto' }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
        <PaymentsOutlinedIcon fontSize="small" color="primary" />
        <Typography sx={{ fontWeight: 700 }}>Pagos de esta atención</Typography>
        <Chip size="small" label={`${pagos.length} registrados`} variant="outlined" />
      </Stack>
      <Table size="small" aria-label="Pagos de la atención">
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
          {pagos.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7}>
                <Typography variant="body2" color="text.secondary">
                  Sin pagos registrados para esta atención.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            pagos.map((p) => (
              <TableRow key={p.id}>
                <TableCell>{fecha(p.fecha)}</TableCell>
                <TableCell>{p.nro_comprobante ?? p.nro_transaccion ?? '—'}</TableCell>
                <TableCell>{p.tipo_pago}</TableCell>
                <TableCell align="right">
                  {p.moneda} {moneda(p.monto)}
                </TableCell>
                <TableCell>
                  {p.nombre_pagador
                    ? `${p.nombre_pagador}${p.documento_pagador ? ` · ${p.documento_pagador}` : ''}`
                    : '—'}
                </TableCell>
                <TableCell>
                  <Chip size="small" color={colorEstadoPago(p.estado_pago)} label={p.estado_pago} />
                </TableCell>
                <TableCell>{fechaHora(p.fecha_confirmacion)}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Box>
  );
}

/** Bloque informativo del avance del trámite. Sin botones (solo lectura). */
function AvanceExpedienteInformativo({ estadoTramite }: { estadoTramite: string }) {
  const estadoActual = ORDEN_ESTADO[estadoTramite] ?? 0;
  return (
    <Box>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
        Avance del expediente
      </Typography>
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
                {completado ? (
                  <CheckCircleOutlineOutlinedIcon fontSize="small" color="success" />
                ) : (
                  <RadioButtonUncheckedOutlinedIcon
                    fontSize="small"
                    color={actual ? 'primary' : 'disabled'}
                  />
                )}
                <Typography sx={{ fontWeight: actual ? 700 : 500 }}>
                  {index + 1}. {paso.etiqueta}
                </Typography>
                {actual ? <Chip size="small" label="En curso" color="primary" /> : null}
                {completado ? (
                  <Chip size="small" label="Completado" color="success" variant="outlined" />
                ) : null}
              </Stack>
            </Stack>
          );
        })}
      </Stack>
    </Box>
  );
}

function ContenidoAtencion({
  atencion,
  estadoTramite,
}: {
  atencion: AtencionResumenTramite;
  estadoTramite: string;
}) {
  return (
    <Stack spacing={2}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' },
          gap: 2,
        }}
      >
        <Campo
          etiqueta="Arancel detallado"
          valor={`${atencion.servicio.nro_arancel} · ${atencion.servicio.descripcion}`}
        />
        <Campo etiqueta="Arancel general" valor={atencion.servicio.arancel_general ?? '—'} />
        <Campo etiqueta="Fecha de ingreso" valor={fecha(atencion.fecha_ingreso)} />
        <Campo
          etiqueta="Total pagado / Saldo"
          valor={`Bs ${moneda(atencion.total_pagado)} / Bs ${moneda(atencion.saldo)}`}
        />
      </Box>

      <Divider />

      <TablaDetallesLiquidacion atencion={atencion} />

      <Divider />

      <TablaPagosAtencion pagos={atencion.pagos} />

      <Divider />

      <AvanceExpedienteInformativo estadoTramite={estadoTramite} />
    </Stack>
  );
}

export function ResumenExpedienteVut({ atencion }: { atencion: AtencionVut }) {
  const { tramite, requisitos } = atencion;
  const base = `/tramite-aranceles/expedientes/${encodeURIComponent(tramite.id)}`;
  const verificados = requisitos.filter(
    (r: AtencionVut['requisitos'][number]) => r.estado_revision === 'VERIFICADO',
  ).length;

  const [atenciones, setAtenciones] = useState<AtencionResumenTramite[]>([]);
  const [cargandoAtenciones, setCargandoAtenciones] = useState(true);
  const [errorAtenciones, setErrorAtenciones] = useState('');
  const [titularNombre, setTitularNombre] = useState<string | null>(null);
  const [mostrarFlechaArriba, setMostrarFlechaArriba] = useState(false);

  useEffect(() => {
    let vigente = true;
    setCargandoAtenciones(true);
    void listarAtencionesVutAction(tramite.id).then((resultado) => {
      if (!vigente) return;
      setCargandoAtenciones(false);
      if (!resultado.ok) {
        setErrorAtenciones(resultado.mensaje);
        return;
      }
      setErrorAtenciones('');
      setAtenciones(resultado.datos.atenciones);
    });
    return () => {
      vigente = false;
    };
  }, [tramite.id]);

  useEffect(() => {
    let vigente = true;
    // Si el TramiteResponse ya trae el titular, no hacemos la llamada extra.
    if (tramite.titular?.nombre || tramite.persona) {
      setTitularNombre(tramite.titular?.nombre ?? tramite.persona ?? null);
      return;
    }
    void obtenerResumenPersonasTramiteAction(tramite.id).then((resultado) => {
      if (!vigente) return;
      if (resultado.ok && resultado.resumen.titular?.persona) {
        setTitularNombre(resultado.resumen.titular.persona);
      }
    });
    return () => {
      vigente = false;
    };
  }, [tramite.id, tramite.titular?.nombre, tramite.persona]);

  useEffect(() => {
    const actualizar = () => setMostrarFlechaArriba(window.scrollY > 350);
    actualizar();
    window.addEventListener('scroll', actualizar, { passive: true });
    return () => window.removeEventListener('scroll', actualizar);
  }, []);

  const itemsAcordeon = useMemo<ItemAcordeonAtencion[]>(
    () =>
      atenciones.map((a, index) => ({
        id: a.ingreso_tramite_id,
        titulo: `#${index + 1} · ${a.servicio.nro_arancel} — ${a.servicio.descripcion}`,
        subtitulo: `Ingreso: ${fecha(a.fecha_ingreso)}`,
        estado: etiquetaEstadoAtencion(a.estado_atencion),
        chipExtra: (
          <Chip
            size="small"
            color={colorEstadoAtencion(a.estado_atencion)}
            label={a.liquidacion ? a.liquidacion.nro_liquidacion : 'Sin liquidación'}
            variant={a.estado_atencion === 'CONCLUIDA' ? 'filled' : 'outlined'}
          />
        ),
        atencion: a,
      })),
    [atenciones],
  );

  // Mostrar el bloque de "Servicio consultado" solo si hay UNA atención
  // (si hay varias, la información ya se ve dentro del acordeón).
  const mostrarServicioConsultado = atenciones.length <= 1;

  return (
    <Stack spacing={2}>
      {/* Barra superior: título de la página + botón volver al listado */}
      <Paper variant="outlined" sx={{ px: { xs: 1.5, sm: 2.5 }, py: 1.5, borderRadius: 2 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 750 }}>
              Expediente de arancel
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Resumen del trámite, personas vinculadas y avance por pasos.
            </Typography>
          </Box>
          <Button
            component={Link}
            href="/tramite-aranceles/expedientes"
            variant="outlined"
            startIcon={<ArrowBackOutlinedIcon />}
          >
            Volver al listado
          </Button>
        </Stack>
      </Paper>

      {/* Datos del trámite */}
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          sx={{
            justifyContent: 'space-between',
            alignItems: { sm: 'flex-start' },
            gap: 1,
            mb: 2,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {tramite.nro_tramite}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {tramite.tipo_tramite?.nombre ?? 'Trámite VUT'} · Gestión {tramite.gestion}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Chip
              size="small"
              label={tramite.estado_tramite.replaceAll('_', ' ')}
              color={
                ['CONCLUIDO', 'FINALIZADO'].includes(tramite.estado_tramite)
                  ? 'success'
                  : 'default'
              }
            />
            <Chip
              size="small"
              variant="outlined"
              label={tramite.estado}
              color={tramite.estado === 'ACTIVO' ? 'success' : 'default'}
            />
          </Stack>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0,1fr))',
              md: 'repeat(3, minmax(0,1fr))',
            },
            gap: 2,
          }}
        >
          <Campo
            etiqueta="Titular"
            valor={titularNombre ?? '—'}
          />
          <Campo etiqueta="Fecha de recepción" valor={fecha(tramite.fecha_ingreso)} />
          <Campo etiqueta="Observaciones" valor={tramite.observaciones} />
        </Box>
      </Paper>

      {/* Servicio consultado (solo si hay una única atención, si no es redundante) */}
      {mostrarServicioConsultado ? (
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
            Servicio consultado
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0,1fr))' },
              gap: 2,
            }}
          >
            <Campo etiqueta="Nro. arancel" valor={atencion.servicio.nro_arancel} />
            <Campo etiqueta="Descripción" valor={atencion.servicio.descripcion} />
            <Campo
              etiqueta="Requisitos verificados"
              valor={`${verificados} de ${requisitos.length}`}
            />
          </Box>
        </Paper>
      ) : null}

      {/* Personas del trámite (solo lectura) */}
      <PersonasTramiteVut tramiteId={tramite.id} />

      {/* Atenciones / liquidaciones del trámite (acordeón) */}
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          sx={{
            justifyContent: 'space-between',
            alignItems: { sm: 'center' },
            gap: 1,
            mb: 1.5,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Atenciones del trámite
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Cada liquidación generada para este trámite, con sus detalles y pagos.
            </Typography>
          </Box>
          <Chip size="small" label={`${atenciones.length} atención(es)`} variant="outlined" />
        </Stack>

        {errorAtenciones ? (
          <Alert severity="error" sx={{ mb: 1.5 }}>
            {errorAtenciones}
          </Alert>
        ) : null}

        {cargandoAtenciones ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={24} />
          </Box>
        ) : (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
              '& .MuiAccordion-root': {
                borderLeft: '4px solid',
                borderColor: 'divider',
                borderRadius: 2,
                overflow: 'hidden',
                transition: 'box-shadow .15s, border-color .15s',
                '&:hover': { boxShadow: 2 },
              },
              '& .MuiAccordion-root:nth-of-type(odd)': {
                borderLeftColor: 'primary.light',
              },
              '& .MuiAccordion-root:nth-of-type(even)': {
                borderLeftColor: 'secondary.light',
              },
              '& .MuiAccordionSummary-root': {
                bgcolor: 'action.hover',
              },
              '& .MuiAccordionSummary-root.Mui-expanded': {
                bgcolor: 'action.selected',
                borderBottom: '1px solid',
                borderBottomColor: 'divider',
              },
              '& .MuiAccordionDetails-root': {
                bgcolor: 'background.paper',
                pt: 2,
              },
            }}
          >
            <AcordeonRecurso<ItemAcordeonAtencion>
              items={itemsAcordeon}
              idInicial={itemsAcordeon[itemsAcordeon.length - 1]?.id ?? null}
              vacio="El trámite todavía no tiene atenciones registradas."
              renderContenido={(item) => (
                <ContenidoAtencion
                  atencion={item.atencion}
                  estadoTramite={tramite.estado_tramite}
                />
              )}
            />
          </Box>
        )}
      </Paper>

      {/* Footer mínimo */}
      <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
        <Stack
          direction={{ xs: 'column-reverse', sm: 'row' }}
          sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}
        >
          <Button component={Link} href="/tramite-aranceles" color="inherit">
            ← Volver al listado
          </Button>
          {tramite.estado_tramite === 'FINALIZADO' ? (
            <Chip
              icon={<CheckCircleOutlineOutlinedIcon />}
              color="success"
              label="Trámite finalizado definitivamente"
            />
          ) : null}
        </Stack>
      </Paper>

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
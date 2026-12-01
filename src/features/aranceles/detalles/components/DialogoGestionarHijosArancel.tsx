"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { Add, DeleteOutlineOutlined, SaveOutlined } from "@mui/icons-material";

import { useToast } from "@/common/components/ToastProvider";

import type {
  ArancelDetalle,
  ArancelDetalleRelacionItem,
  TipoRelacionArancel,
} from "../../detalles/tipos";

import {
  listarArancelesDetalleAction,
  obtenerHijosPorPadreAction,
  crearRelacionArancelDetalleAction,
  actualizarRelacionArancelDetalleAction,
  cambiarEstadoRelacionArancelDetalleAction,
} from "../../detalles/acciones";

interface Props {
  abierto: boolean;
  padreId: string;
  arancelGeneralId: string;
  onCerrar: () => void;
}

type HijoRelacionado = ArancelDetalleRelacionItem & {
  relacion_id: string;
};

const TIPOS_RELACION: {
  valor: TipoRelacionArancel;
  etiqueta: string;
}[] = [
  { valor: "SECUNDARIO", etiqueta: "Secundario" },
  { valor: "OPCIONAL", etiqueta: "Opcional" },
  { valor: "VALORES", etiqueta: "Valores" },
];

export function DialogoGestionarHijosArancel({
  abierto,
  padreId,
  arancelGeneralId,
  onCerrar,
}: Props) {
  const toast = useToast();

  const [cargando, setCargando] = useState(false);
  const [cargandoDetalles, setCargandoDetalles] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const [detallesDisponibles, setDetallesDisponibles] = useState<
    ArancelDetalle[]
  >([]);

  const [hijos, setHijos] = useState<HijoRelacionado[]>([]);

  const [hijoSeleccionado, setHijoSeleccionado] =
    useState<ArancelDetalle | null>(null);

  const [tipoNuevo, setTipoNuevo] = useState<TipoRelacionArancel>("SECUNDARIO");

  const [tiposEditados, setTiposEditados] = useState<
    Record<string, TipoRelacionArancel>
  >({});

  /**
   * Cerrar diálogo (handler, no effect).
   */
  const cerrarDialogo = useCallback(() => {
    onCerrar();
  }, [onCerrar]);

  /**
   * Cargar relaciones existentes.
   */
  const cargarHijos = useCallback(async () => {
    setCargando(true);

    try {
      const resultado = await obtenerHijosPorPadreAction(padreId);

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      const datos = resultado.datos as HijoRelacionado[];
      setHijos(datos);
      setTiposEditados(
        Object.fromEntries(
          datos.map((hijo) => [
            hijo.id,
            hijo.tipo_relacion as TipoRelacionArancel,
          ]),
        ),
      );
    } catch {
      toast.error("No fue posible cargar los hijos del arancel.");
    } finally {
      setCargando(false);
    }
  }, [padreId, toast]);

  /**
   * Cargar información al abrir el diálogo.
   * NOTA: los setState ocurren dentro de callbacks async, no en el cuerpo.
   */
  useEffect(() => {
    if (!abierto) return;

    let cancelado = false;

    const inicializar = async () => {
      try {
        setCargando(true);
        setCargandoDetalles(true);

        const [resultadoHijos, resultadoDetalles] = await Promise.all([
          obtenerHijosPorPadreAction(padreId),
          listarArancelesDetalleAction({
            page: 1,
            limit: 100,
            status: "ACTIVO",
          }),
        ]);

        if (cancelado) return;

        if (!resultadoHijos.ok) {
          toast.error(resultadoHijos.mensaje);
        } else {
          const datos = resultadoHijos.datos as HijoRelacionado[];
          setHijos(datos);
          setTiposEditados(
            Object.fromEntries(
              datos.map((hijo) => [
                hijo.id,
                hijo.tipo_relacion as TipoRelacionArancel,
              ]),
            ),
          );
        }

        if (!resultadoDetalles.ok) {
          toast.error(resultadoDetalles.mensaje);
        } else {
          setDetallesDisponibles(
            resultadoDetalles.pagina.items.filter(
              (detalle: ArancelDetalle) =>
                detalle.estado === "ACTIVO" &&
                detalle.arancel_general_id === arancelGeneralId &&
                detalle.id !== padreId,
            ),
          );
        }
      } catch {
        if (!cancelado) {
          toast.error("No fue posible cargar la información del diálogo.");
        }
      } finally {
        if (!cancelado) {
          setCargando(false);
          setCargandoDetalles(false);
        }
      }
    };

    void inicializar();

    return () => {
      cancelado = true;
    };
  }, [abierto, padreId, arancelGeneralId, toast]);

  /**
   * Excluir padre e hijos que ya están relacionados.
   */
  const opcionesHijos = useMemo(() => {
    const relacionados = new Set(hijos.map((hijo) => hijo.id));
    return detallesDisponibles.filter(
      (detalle) => !relacionados.has(detalle.id),
    );
  }, [detallesDisponibles, hijos]);

  /**
   * Registrar un nuevo hijo.
   */
  const agregarHijo = async () => {
    if (!hijoSeleccionado || guardando) return;

    setGuardando(true);

    try {
      const resultado = await crearRelacionArancelDetalleAction({
        padre_id: padreId,
        hijo_id: hijoSeleccionado.id,
        tipo_relacion: tipoNuevo,
      });

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      toast.success(resultado.mensaje);
      setHijoSeleccionado(null);
      setTipoNuevo("SECUNDARIO");
      await cargarHijos();
    } catch {
      toast.error("No fue posible registrar la relación.");
    } finally {
      setGuardando(false);
    }
  };

  /**
   * Actualizar el tipo de relación de un hijo.
   */
  const actualizarHijo = async (hijo: HijoRelacionado) => {
    if (guardando) return;

    const nuevoTipo = tiposEditados[hijo.id];

    if (!nuevoTipo || nuevoTipo === hijo.tipo_relacion) {
      return;
    }

    setGuardando(true);

    try {
      const resultado = await actualizarRelacionArancelDetalleAction(
        hijo.relacion_id,
        {
          padre_id: padreId,
          hijo_id: hijo.id,
          tipo_relacion: nuevoTipo,
        },
      );

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      toast.success(resultado.mensaje);
      await cargarHijos();
    } catch {
      toast.error("No fue posible actualizar la relación.");
    } finally {
      setGuardando(false);
    }
  };

  /**
   * Desactivar una relación existente.
   */
  const eliminarHijo = async (hijo: HijoRelacionado) => {
    if (guardando) return;

    const confirmar = window.confirm(
      `¿Deseas quitar la relación con "${hijo.nro_arancel} - ${hijo.descripcion}"?`,
    );

    if (!confirmar) return;

    setGuardando(true);

    try {
      const resultado = await cambiarEstadoRelacionArancelDetalleAction(
        hijo.relacion_id,
      );

      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }

      toast.success(resultado.mensaje);
      await cargarHijos();
    } catch {
      toast.error("No fue posible quitar la relación.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog
      open={abierto}
      onClose={guardando ? undefined : cerrarDialogo}
      fullWidth
      maxWidth="md"
    >
      <DialogTitle>Gestionar aranceles hijos</DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          {/* Agregar nuevo hijo */}

          {/* Agregar nuevo hijo */}
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2, sm: 2.5 },
              borderRadius: 2,
            }}
          >
            <Stack spacing={2}>
              <Box>
                <Typography variant="subtitle1">
                  Agregar arancel hijo
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Busca un arancel y configura el tipo de relación.
                </Typography>
              </Box>

              {/* BUSCADOR: FILA COMPLETA */}
              <Autocomplete
                fullWidth
                size="small"
                options={opcionesHijos}
                value={hijoSeleccionado}
                loading={cargandoDetalles}
                disabled={guardando || cargandoDetalles}
                getOptionLabel={(opcion) =>
                  `${opcion.nro_arancel} - ${opcion.descripcion}`
                }
                isOptionEqualToValue={(opcion, valor) => opcion.id === valor.id}
                onChange={(_, valor) => setHijoSeleccionado(valor)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Buscar arancel hijo"
                    placeholder="Escribe el número o descripción..."
                  />
                )}
                noOptionsText="No hay aranceles disponibles"
                loadingText="Cargando aranceles..."
              />

              {/* TIPO Y BOTÓN */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  gap: 1.5,
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <FormControl
                  size="small"
                  disabled={guardando}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <InputLabel id="tipo-relacion-nueva">
                    Tipo de relación
                  </InputLabel>

                  <Select
                    labelId="tipo-relacion-nueva"
                    label="Tipo de relación"
                    value={tipoNuevo}
                    onChange={(evento) =>
                      setTipoNuevo(evento.target.value as TipoRelacionArancel)
                    }
                  >
                    {TIPOS_RELACION.map((tipo) => (
                      <MenuItem key={tipo.valor} value={tipo.valor}>
                        {tipo.etiqueta}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Button
                  variant="contained"
                  startIcon={<Add />}
                  disabled={!hijoSeleccionado || guardando}
                  onClick={() => void agregarHijo()}
                  sx={{
                    minWidth: { xs: 105, sm: 135 },
                    height: 40,
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    textTransform: "none",
                    fontWeight: 600,
                  }}
                >
                  Agregar
                </Button>
              </Box>

              <Typography variant="caption" color="text.secondary">
                Solo se muestran detalles activos del mismo arancel general. Los
                aranceles que ya están relacionados no aparecerán nuevamente.
              </Typography>
            </Stack>
          </Paper>

          <Divider />

          {/* Relaciones existentes */}
          <Box>
            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography variant="subtitle1">
                Aranceles relacionados ({hijos.length})
              </Typography>

              {cargando && <CircularProgress size={20} />}
            </Stack>

            {!cargando && hijos.length === 0 && (
              <Paper variant="outlined" sx={{ p: 3, textAlign: "center" }}>
                <Typography color="text.secondary">
                  Este arancel todavía no tiene hijos registrados.
                </Typography>
              </Paper>
            )}

            <Stack spacing={1.5}>
              {hijos.map((hijo) => (
                <Paper key={hijo.relacion_id} variant="outlined" sx={{ p: 2 }}>
                  <Stack
                    spacing={2}
                    sx={{
                      flexDirection: { xs: "column", sm: "row" },
                      alignItems: { xs: "stretch", sm: "center" },
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 600 }}>
                        {hijo.nro_arancel}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {hijo.descripcion}
                      </Typography>
                    </Box>

                    <FormControl
                      size="small"
                      sx={{ minWidth: { xs: "100%", sm: 160 } }}
                      disabled={guardando}
                    >
                      <InputLabel id={`tipo-${hijo.relacion_id}`}>
                        Tipo
                      </InputLabel>
                      <Select
                        labelId={`tipo-${hijo.relacion_id}`}
                        label="Tipo"
                        value={tiposEditados[hijo.id] ?? hijo.tipo_relacion}
                        onChange={(evento) =>
                          setTiposEditados((previos) => ({
                            ...previos,
                            [hijo.id]: evento.target
                              .value as TipoRelacionArancel,
                          }))
                        }
                      >
                        {TIPOS_RELACION.map((tipo) => (
                          <MenuItem key={tipo.valor} value={tipo.valor}>
                            {tipo.etiqueta}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    <Stack
                      direction="row"
                      spacing={0.5}
                      sx={{
                        justifyContent: { xs: "flex-end", sm: "flex-start" },
                      }}
                    >
                      <IconButton
                        color="primary"
                        disabled={
                          guardando ||
                          !tiposEditados[hijo.id] ||
                          tiposEditados[hijo.id] === hijo.tipo_relacion
                        }
                        title="Guardar cambios"
                        onClick={() => void actualizarHijo(hijo)}
                      >
                        <SaveOutlined />
                      </IconButton>

                      <IconButton
                        color="error"
                        disabled={guardando}
                        title="Quitar relación"
                        onClick={() => void eliminarHijo(hijo)}
                      >
                        <DeleteOutlineOutlined />
                      </IconButton>
                    </Stack>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button color="inherit" disabled={guardando} onClick={cerrarDialogo}>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

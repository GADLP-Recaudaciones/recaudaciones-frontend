"use client";

import { useEffect, useRef, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import {
  PersonaCatalogoPicker,
  type PersonaSeleccionada,
} from "../PersonaCatalogoPicker";
import { useToastError } from "../../hooks/useToastError";
import {
  listarSubtiposTramiteAtencionActionTR,
  listarTiposTramiteAtencionActionTR,
} from "../../acciones-tributaria";
import type {
  SubtipoTramiteAtencion,
  TipoTramiteAtencion,
} from "../../tipos-api";

const VERDE_BG = "rgba(46, 125, 50, 0.08)";
const VERDE_BORDE = "success.main";

/* ─────────── Tarjeta compacta de selección ─────────── */
function TarjetaSeleccion({
  nombre,
  descripcion,
  seleccionado,
  onClick,
  compacta = false,
}: {
  nombre: string;
  descripcion?: string;
  seleccionado: boolean;
  onClick: () => void;
  compacta?: boolean;
}) {
  return (
    <Paper
      variant="outlined"
      onClick={onClick}
      sx={{
        p: compacta ? 1.25 : 1.5,
        height: "100%",
        minHeight: compacta ? 52 : 72,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        cursor: "pointer",
        borderRadius: 2,
        borderColor: seleccionado ? VERDE_BORDE : "divider",
        borderWidth: seleccionado ? 2 : 1,
        bgcolor: seleccionado ? VERDE_BG : "background.paper",
        transition: "all .15s ease",
        position: "relative",
        "&:hover": {
          borderColor: seleccionado ? VERDE_BORDE : "primary.main",
          bgcolor: seleccionado ? VERDE_BG : "action.hover",
        },
      }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: "flex-start" }}>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            sx={{
              fontWeight: seleccionado ? 750 : 600,
              fontSize: compacta ? 13 : 14,
              lineHeight: 1.3,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {nombre}
          </Typography>
          {descripcion ? (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                mt: 0.35,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {descripcion}
            </Typography>
          ) : null}
        </Box>
        {seleccionado ? (
          <CheckCircleOutlineOutlinedIcon
            color="success"
            sx={{ fontSize: compacta ? 18 : 20, flexShrink: 0 }}
          />
        ) : null}
      </Stack>
    </Paper>
  );
}

/* ─────────── Encabezado de sección ─────────── */
function EncabezadoSeleccion({
  numero,
  titulo,
  detalle,
  completado,
}: {
  numero: string;
  titulo: string;
  detalle: string;
  completado?: boolean;
}) {
  return (
    <Stack
      direction="row"
      spacing={1.25}
      sx={{ alignItems: "center", mb: 1.5 }}
    >
      <Box
        sx={{
          width: 30,
          height: 30,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          bgcolor: completado ? "success.main" : "primary.main",
          color: "common.white",
          fontSize: 13,
          fontWeight: 800,
          flexShrink: 0,
        }}
      >
        {completado ? (
          <CheckCircleOutlineOutlinedIcon sx={{ fontSize: 16 }} />
        ) : (
          numero
        )}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 750, lineHeight: 1.25, fontSize: 14 }}
        >
          {titulo}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {detalle}
        </Typography>
      </Box>
    </Stack>
  );
}

export function SolicitudPersonaStep({
  solicitante,
  onSolicitanteChange,
  tipoTramiteId,
  onTipoTramiteChange,
  subtipoTramiteId,
  onSubtipoTramiteChange,
  subtiposTramite,
  onSubtiposTramiteChange,
  fechaIngreso,
  onFechaIngresoChange,
  observaciones,
  onObservacionesChange,
}: {
  solicitante: PersonaSeleccionada | null;
  onSolicitanteChange: (persona: PersonaSeleccionada | null) => void;
  tipoTramiteId: string;
  onTipoTramiteChange: (id: string) => void;
  subtipoTramiteId: string;
  onSubtipoTramiteChange: (id: string) => void;
  subtiposTramite: SubtipoTramiteAtencion[];
  onSubtiposTramiteChange: (subtipos: SubtipoTramiteAtencion[]) => void;
  fechaIngreso: string;
  onFechaIngresoChange: (fecha: string) => void;
  observaciones: string;
  onObservacionesChange: (observaciones: string) => void;
}) {
  const [cambiarSolicitante, setCambiarSolicitante] = useState(false);
  const [tiposTramite, setTiposTramite] = useState<TipoTramiteAtencion[]>([]);
  const [cargandoTipos, setCargandoTipos] = useState(true);
  const [cargandoSubtipos, setCargandoSubtipos] = useState(false);
  const [errorTipos, setErrorTipos] = useState("");
  const [errorSubtipos, setErrorSubtipos] = useState("");
  useToastError(errorTipos || errorSubtipos);
  const [recargaTipos, setRecargaTipos] = useState(0);
  const solicitudSubtipos = useRef(0);
  const tipoCargadoEnSubtipos = useRef("");
  /* ─────────── useEffects (intactos) ─────────── */
  useEffect(() => {
    let vigente = true;
    setCargandoTipos(true);
    setErrorTipos("");
    const temporizador = setTimeout(() => {
      if (!vigente) return;
      setErrorTipos(
        "La carga está tardando demasiado. Revise la conexión e intente nuevamente.",
      );
      setCargandoTipos(false);
    }, 10_000);

    void listarTiposTramiteAtencionActionTR()
      .then((resultado) => {
        if (!vigente) return;
        if (resultado.ok) {
          setTiposTramite(resultado.opciones);
          setErrorTipos("");
        } else {
          setErrorTipos(resultado.mensaje);
        }
      })
      .catch(() => {
        if (!vigente) return;
        setErrorTipos("No se pudieron cargar los tipos de trámite.");
      })
      .finally(() => {
        clearTimeout(temporizador);
        if (vigente) setCargandoTipos(false);
      });
    return () => {
      vigente = false;
      clearTimeout(temporizador);
    };
  }, [recargaTipos]);

  useEffect(() => {
    if (!tipoTramiteId || tipoCargadoEnSubtipos.current === tipoTramiteId)
      return;
    tipoCargadoEnSubtipos.current = tipoTramiteId;
    void cambiarTipoTramite(tipoTramiteId, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoTramiteId]);

  async function cambiarTipoTramite(id: string, restaurar = false) {
    tipoCargadoEnSubtipos.current = id;
    onTipoTramiteChange(id);
    if (!restaurar) onSubtipoTramiteChange("");
    onSubtiposTramiteChange([]);
    const solicitud = ++solicitudSubtipos.current;
    if (!id) {
      onSubtiposTramiteChange([]);
      setErrorSubtipos("");
      setCargandoSubtipos(false);
      return;
    }
    setCargandoSubtipos(true);
    setErrorSubtipos("");
    try {
      const resultado = await listarSubtiposTramiteAtencionActionTR(id);
      if (solicitud !== solicitudSubtipos.current) return;
      if (resultado.ok) {
        onSubtiposTramiteChange(resultado.opciones);
        setErrorSubtipos("");
      } else {
        onSubtiposTramiteChange([]);
        setErrorSubtipos(resultado.mensaje);
      }
      setCargandoSubtipos(false);
    } catch {
      if (solicitud !== solicitudSubtipos.current) return;
      onSubtiposTramiteChange([]);
      setErrorSubtipos("No se pudieron cargar los subtipos.");
      setCargandoSubtipos(false);
    }
  }

  return (
    <Paper
      variant="outlined"
      sx={{ p: { xs: 1.5, sm: 2, md: 2.5 }, borderRadius: 2 }}
    >
      <Stack spacing={2}>
        {/* ─────────── Tipo de atención ─────────── */}
        <Box>
          <EncabezadoSeleccion
            numero="1"
            titulo="Tipo de atención tributaria"
            detalle={
              tiposTramite.length
                ? `${tiposTramite.length} opciones disponibles`
                : "Elija la categoría del trámite"
            }
            completado={Boolean(tipoTramiteId)}
          />
          {cargandoTipos ? (
            <Paper
              variant="outlined"
              sx={{ p: 2, display: "flex", alignItems: "center", gap: 1 }}
            >
              <CircularProgress size={18} />
              <Typography variant="body2" color="text.secondary">
                Cargando tipos de atención…
              </Typography>
            </Paper>
          ) : errorTipos ? (
            <Paper
              variant="outlined"
              sx={{ p: 1.5, borderColor: "error.light" }}
            >
              <Typography color="error.main" variant="body2" sx={{ mb: 1 }}>
                No se pudieron cargar los tipos de atención.
              </Typography>
              <Button
                size="small"
                onClick={() => setRecargaTipos((actual) => actual + 1)}
                sx={{ textTransform: "none" }}
              >
                Reintentar
              </Button>
            </Paper>
          ) : tiposTramite.length ? (
            <Box
              role="radiogroup"
              aria-label="Tipo de atención tributaria"
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                  md: "repeat(3, minmax(0, 1fr))",
                },
                gap: 1,
                maxHeight: 340,
                overflowY: "auto",
                pr: 0.5,
              }}
            >
              {tiposTramite.map((tipo) => (
                <TarjetaSeleccion
                  key={tipo.id}
                  nombre={tipo.nombre}
                  descripcion={
                    tipo.descripcion?.trim() ||
                    "Atención y servicios tributarios."
                  }
                  seleccionado={tipo.id === tipoTramiteId}
                  onClick={() => void cambiarTipoTramite(tipo.id)}
                />
              ))}
            </Box>
          ) : (
            <Paper variant="outlined" sx={{ p: 1.5 }}>
              <Typography variant="body2" color="text.secondary">
                No hay tipos de atención tributaria activos.
              </Typography>
            </Paper>
          )}
        </Box>

        {/* ─────────── Subtipo ─────────── */}
        <Box>
          <EncabezadoSeleccion
            numero="2"
            titulo="Subtipo de trámite"
            detalle={
              tipoTramiteId && !cargandoSubtipos
                ? `${subtiposTramite.length} opciones disponibles`
                : "Primero elija un tipo de atención"
            }
            completado={Boolean(subtipoTramiteId)}
          />
          {cargandoSubtipos ? (
            <Paper
              variant="outlined"
              sx={{ p: 2, display: "flex", alignItems: "center", gap: 1 }}
            >
              <CircularProgress size={18} />
              <Typography variant="body2" color="text.secondary">
                Cargando subtipos disponibles…
              </Typography>
            </Paper>
          ) : errorSubtipos ? (
            <Paper
              variant="outlined"
              sx={{ p: 1.5, borderColor: "error.light" }}
            >
              <Typography color="error.main" variant="body2" sx={{ mb: 1 }}>
                No se pudieron cargar los subtipos.
              </Typography>
              <Button
                size="small"
                onClick={() => void cambiarTipoTramite(tipoTramiteId)}
                sx={{ textTransform: "none" }}
              >
                Reintentar
              </Button>
            </Paper>
          ) : !tipoTramiteId ? (
            <Paper variant="outlined" sx={{ p: 1.5, bgcolor: "action.hover" }}>
              <Typography variant="body2" color="text.secondary">
                Primero seleccione un tipo de atención para ver sus subtipos.
              </Typography>
            </Paper>
          ) : subtiposTramite.length ? (
            <Box
              role="radiogroup"
              aria-label="Subtipo de trámite"
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                },
                gap: 1,
                maxHeight: 280,
                overflowY: "auto",
                p: 0.75,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                bgcolor: "grey.50",
              }}
            >
              {subtiposTramite.map((subtipo) => (
                <TarjetaSeleccion
                  key={subtipo.id}
                  nombre={subtipo.nombre}
                  seleccionado={subtipo.id === subtipoTramiteId}
                  onClick={() => onSubtipoTramiteChange(subtipo.id)}
                  compacta
                />
              ))}
            </Box>
          ) : (
            <Paper variant="outlined" sx={{ p: 1.5 }}>
              <Typography variant="body2" color="text.secondary">
                Este tipo de atención no tiene subtipos activos configurados.
              </Typography>
            </Paper>
          )}
        </Box>

        {/* ─────────── Fecha de recepción ─────────── */}
        <Box>
          <EncabezadoSeleccion
            numero="3"
            titulo="Fecha de recepción"
            detalle="Fecha asignada automáticamente al iniciar la atención"
            completado={Boolean(fechaIngreso)}
          />

          <Paper
            variant="outlined"
            sx={{
              p: 1.75,
              borderRadius: 2,
              bgcolor: VERDE_BG,
              borderColor: VERDE_BORDE,
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <Avatar
                sx={{
                  width: 40,
                  height: 40,
                  bgcolor: "success.light",
                  color: "success.dark",
                }}
              >
                <CheckCircleOutlineOutlinedIcon fontSize="small" />
              </Avatar>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary">
                  Fecha de recepción
                </Typography>

                <Typography variant="body1" sx={{ fontWeight: 700 }}>
                  {fechaIngreso
                    ? new Date(`${fechaIngreso}T12:00:00`).toLocaleDateString(
                        "es-BO",
                        {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        },
                      )
                    : "Fecha no disponible"}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Box>

        {/* ─────────── Solicitante ─────────── */}
        <Box>
          <EncabezadoSeleccion
            numero="4"
            titulo="Solicitante"
            detalle="Busque una persona registrada o cree su ficha"
            completado={Boolean(solicitante)}
          />
          {solicitante && !cambiarSolicitante ? (
            <Paper
              variant="outlined"
              sx={{
                p: 1.75,
                borderRadius: 2,
                borderColor: VERDE_BORDE,
                bgcolor: VERDE_BG,
              }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                sx={{ alignItems: { sm: "center" } }}
              >
                <Avatar
                  sx={{
                    width: 48,
                    height: 48,
                    bgcolor: "success.main",
                    fontWeight: 800,
                    fontSize: 18,
                  }}
                >
                  {solicitante.nombre.slice(0, 1).toUpperCase()}
                </Avatar>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Chip
                    size="small"
                    color="success"
                    label="Titular"
                    sx={{
                      height: 18,
                      fontSize: 10,
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: 0.4,
                      mb: 0.5,
                    }}
                  />
                  <Typography
                    sx={{
                      fontWeight: 750,
                      overflowWrap: "anywhere",
                      lineHeight: 1.2,
                    }}
                  >
                    {solicitante.nombre}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {solicitante.tipo === "NATURAL"
                      ? "Persona natural"
                      : "Persona jurídica"}{" "}
                    · {solicitante.documento}
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  size="small"
                  color="inherit"
                  onClick={() => setCambiarSolicitante(true)}
                  sx={{ flexShrink: 0, textTransform: "none" }}
                >
                  Cambiar
                </Button>
              </Stack>
            </Paper>
          ) : (
            <Box>
              <PersonaCatalogoPicker
                compact
                onSeleccionar={(persona) => {
                  onSolicitanteChange(persona);
                  setCambiarSolicitante(false);
                }}
                origen="TRIBUTARIA"
              />
              {solicitante ? (
                <Button
                  size="small"
                  onClick={() => setCambiarSolicitante(false)}
                  sx={{ mt: 1, textTransform: "none" }}
                >
                  Cancelar cambio
                </Button>
              ) : null}
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mt: 0.5 }}
              >
                Busque primero por CI o NIT. Si no existe, registre la persona
                desde aquí.
              </Typography>
            </Box>
          )}
        </Box>

        {/* ─────────── Observaciones ─────────── */}
        <Box>
          <TextField
            fullWidth
            multiline
            minRows={2}
            size="small"
            label="Observaciones (opcional)"
            value={observaciones}
            onChange={(event) => onObservacionesChange(event.target.value)}
            helperText="Agregue información útil para la atención."
          />
        </Box>
      </Stack>
    </Paper>
  );
}

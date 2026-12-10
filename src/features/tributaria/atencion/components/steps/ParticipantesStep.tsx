"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PersonAddAltOutlinedIcon from "@mui/icons-material/PersonAddAltOutlined";
import { useToast } from "@/common/components/ToastProvider";
import { useToastError } from "../../hooks/useToastError";
import {
  PersonaCatalogoPicker,
  type PersonaSeleccionada,
} from "../PersonaCatalogoPicker";
import {
  agregarParticipanteAtencionActionTR,
  listarParticipantesAtencionActionTR,
  quitarParticipanteAtencionActionTR,
  actualizarParticipanteAtencionActionTR,
} from "../../acciones-tributaria";

export type GrupoRol = "ENAJENANTE" | "ADQUIRIENTE";

export interface ParticipanteAtencion {
  id?: string;
  persona: PersonaSeleccionada;
  participacion: number;
  parentesco: string;
}

interface ParticipantePendiente {
  persona: PersonaSeleccionada;
  participacion: string;
  parentesco: string;
}

const GRUPOS: { titulo: string; rol: GrupoRol }[] = [
  { titulo: "Personas que transmiten", rol: "ENAJENANTE" },
  { titulo: "Personas que reciben", rol: "ADQUIRIENTE" },
];

const VERDE_BG = "rgba(46, 125, 50, 0.08)";
const VERDE_BORDE = "success.main";

export function ParticipantesStep({
  participantes,
  onChange,
  transmisionId,
}: {
  participantes: Record<GrupoRol, ParticipanteAtencion[]>;
  onChange: (participantes: Record<GrupoRol, ParticipanteAtencion[]>) => void;
  transmisionId: string;
}) {
  const toast = useToast();
  const [rolActual, setRolActual] = useState<GrupoRol | null>(null);
  const [pendientes, setPendientes] = useState<ParticipantePendiente[]>([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [edicion, setEdicion] = useState<{
    rol: GrupoRol;
    participante: ParticipanteAtencion;
    participacion: string;
    parentesco: string;
  } | null>(null);
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);
  useToastError(error);

  /* ─────────── cargar (intacto) ─────────── */
  const cargar = useCallback(async () => {
    if (!transmisionId) {
      setCargando(false);
      return;
    }
    setCargando(true);
    const resultado = await listarParticipantesAtencionActionTR(transmisionId);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      setCargando(false);
      return;
    }
    const grupos: Record<GrupoRol, ParticipanteAtencion[]> = {
      ENAJENANTE: [],
      ADQUIRIENTE: [],
    };
    for (const sujeto of resultado.participantes) {
      const rol = sujeto.rol.toUpperCase();
      if (rol !== "ENAJENANTE" && rol !== "ADQUIRIENTE") continue;
      const esNatural = Boolean(sujeto.persona_natural_id);
      const personaId = sujeto.persona_natural_id ?? sujeto.persona_juridica_id;
      if (!personaId) continue;
      grupos[rol].push({
        id: sujeto.id,
        persona: {
          id: personaId,
          tipo: esNatural ? "NATURAL" : "JURIDICA",
          documento:
            sujeto.persona_natural_documento ??
            sujeto.persona_juridica_documento ??
            "",
          nombre:
            sujeto.persona_natural_nombre ??
            sujeto.persona_juridica_razon_social ??
            "Persona",
        },
        participacion: Number(sujeto.participacion) * 100,
        parentesco: sujeto.parentesco ?? "",
      });
    }
    onChange(grupos);
    setError("");
    setCargando(false);
  }, [onChange, transmisionId]);

  useEffect(() => {
    void Promise.resolve().then(cargar);
  }, [cargar]);

  /* ─────────── Derivados (intactos) ─────────── */
  const dialogoAbierto = rolActual !== null;
  const sumaPorRol = useMemo(
    () => ({
      ENAJENANTE: participantes.ENAJENANTE.reduce(
        (suma, item) => suma + item.participacion,
        0,
      ),
      ADQUIRIENTE: participantes.ADQUIRIENTE.reduce(
        (suma, item) => suma + item.participacion,
        0,
      ),
    }),
    [participantes],
  );
  const disponiblePorRol = useMemo(
    () => ({
      ENAJENANTE: Math.max(0, 100 - sumaPorRol.ENAJENANTE),
      ADQUIRIENTE: Math.max(0, 100 - sumaPorRol.ADQUIRIENTE),
    }),
    [sumaPorRol],
  );
  const totalPendiente = pendientes.reduce(
    (suma, item) => suma + (Number(item.participacion) || 0),
    0,
  );
  const gruposCompletos =
    Math.abs(sumaPorRol.ENAJENANTE - 100) < 0.005 &&
    Math.abs(sumaPorRol.ADQUIRIENTE - 100) < 0.005;

  /* ─────────── Handlers (intactos) ─────────── */
  function abrirAgregar(rol: GrupoRol) {
    setRolActual(rol);
    setPendientes([]);
    setError("");
  }

  function cerrarDialogo() {
    setRolActual(null);
    setPendientes([]);
    setError("");
  }

  function seleccionarParaAgregar(persona: PersonaSeleccionada) {
    if (!rolActual) return;
    const yaRegistrada = participantes[rolActual].some(
      (item) => item.persona.id === persona.id,
    );
    const yaPendiente = pendientes.some(
      (item) => item.persona.id === persona.id,
    );
    if (yaRegistrada || yaPendiente) {
      setError("Esta persona ya está agregada o seleccionada en este grupo.");
      return;
    }
    setPendientes((actuales) => [
      ...actuales,
      { persona, participacion: "", parentesco: "" },
    ]);
    setError("");
  }

  function actualizarPendiente(
    personaId: string,
    cambio: Partial<Omit<ParticipantePendiente, "persona">>,
  ) {
    setPendientes((actuales) =>
      actuales.map((item) =>
        item.persona.id === personaId ? { ...item, ...cambio } : item,
      ),
    );
  }

  async function agregarPendientes() {
    if (!rolActual || pendientes.length === 0) return;
    const porcentajes = pendientes.map((item) => Number(item.participacion));
    if (
      porcentajes.some(
        (porcentaje) => !Number.isFinite(porcentaje) || porcentaje <= 0,
      )
    ) {
      setError(
        "Ingrese una participación mayor a 0 % para cada persona seleccionada.",
      );
      return;
    }
    if (
      sumaPorRol[rolActual] +
        porcentajes.reduce((suma, porcentaje) => suma + porcentaje, 0) >
      100.005
    ) {
      setError(
        `La participación total de este grupo no puede superar 100 % (disponible: ${disponiblePorRol[rolActual].toFixed(2)} %).`,
      );
      return;
    }
    setGuardando(true);
    let restante = [...pendientes];
    for (const pendiente of pendientes) {
      const porcentaje = Number(pendiente.participacion);
      const result = await agregarParticipanteAtencionActionTR({
        transmision_id: transmisionId,
        ...(pendiente.persona.tipo === "NATURAL"
          ? { persona_natural_id: pendiente.persona.id }
          : { persona_juridica_id: pendiente.persona.id }),
        rol: rolActual,
        parentesco: pendiente.parentesco.trim() || undefined,
        participacion: (porcentaje / 100).toFixed(8),
      });
      if (!result.ok) {
        setPendientes(restante);
        setError(
          `No se pudieron guardar todos los participantes. ${result.mensaje}`,
        );
        await cargar();
        setGuardando(false);
        return;
      }
      restante = restante.filter(
        (item) => item.persona.id !== pendiente.persona.id,
      );
      setPendientes(restante);
    }
    setGuardando(false);
    toast.success(
      pendientes.length === 1
        ? "Participante agregado."
        : `Se agregaron ${pendientes.length} participantes.`,
    );
    await cargar();
    cerrarDialogo();
  }

  async function quitar(rol: GrupoRol, participante: ParticipanteAtencion) {
    if (!participante.id) return;
    const result = await quitarParticipanteAtencionActionTR(participante.id);
    if (!result.ok) {
      toast.error(result.mensaje);
      return;
    }
    toast.success(result.mensaje);
    await cargar();
  }

  function abrirEdicion(rol: GrupoRol, participante: ParticipanteAtencion) {
    if (!participante.id) return;
    setEdicion({
      rol,
      participante,
      participacion: participante.participacion.toFixed(2),
      parentesco: participante.parentesco,
    });
    setError("");
  }

  function cerrarEdicion() {
    setEdicion(null);
    setError("");
  }

  async function guardarEdicion() {
    if (!edicion) return;
    const nuevoPorcentaje = Number(edicion.participacion);
    if (!Number.isFinite(nuevoPorcentaje) || nuevoPorcentaje <= 0) {
      setError("Ingrese una participación mayor a 0 %.");
      return;
    }
    const sumaActual = sumaPorRol[edicion.rol];
    const disponible =
      Math.round(
        (100 - (sumaActual - edicion.participante.participacion)) * 100,
      ) / 100;
    if (nuevoPorcentaje > disponible + 0.005) {
      setError(
        `La participación total del grupo no puede superar 100 % (disponible: ${disponible.toFixed(2)} %).`,
      );
      return;
    }
    setGuardandoEdicion(true);
    const result = await actualizarParticipanteAtencionActionTR(
      edicion.participante.id!,
      {
        participacion: (nuevoPorcentaje / 100).toFixed(8),
        parentesco: edicion.parentesco.trim(),
      },
    );
    setGuardandoEdicion(false);
    if (!result.ok) {
      setError(result.mensaje);
      return;
    }
    toast.success(result.mensaje);
    cerrarEdicion();
    await cargar();
  }

  /* ─────────── Render ─────────── */
  return (
    <>
      <Box
        sx={{
          width: "100%",
          minWidth: 0,
          mx: "auto",
        }}
      >
        {!transmisionId ? (
          <Alert severity="info" sx={{ mb: 2 }}>
            Registre primero la solicitud para guardar participantes.
          </Alert>
        ) : null}

        {cargando ? (
          <Paper
            variant="outlined"
            sx={{
              p: 5,
              borderRadius: 2,
              display: "flex",
              justifyContent: "center",
              mb: 2,
            }}
          >
            <CircularProgress size={28} />
          </Paper>
        ) : null}

        {error && !dialogoAbierto && !edicion ? (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            action={
              <Button
                size="small"
                color="inherit"
                onClick={() => void cargar()}
                sx={{ textTransform: "none" }}
              >
                Reintentar
              </Button>
            }
          >
            {error}
          </Alert>
        ) : null}

        {!cargando ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
              gap: 2,
            }}
          >
            {GRUPOS.map((grupo, index) => {
              const total = sumaPorRol[grupo.rol];
              const completo = Math.abs(total - 100) < 0.005;
              const personas = participantes[grupo.rol];
              return (
                <Paper
                  key={grupo.rol}
                  variant="outlined"
                  sx={{
                    p: { xs: 1.5, sm: 2 },
                    borderRadius: 2,
                    display: "flex",
                    flexDirection: "column",
                    minWidth: 0,
                    borderColor: completo ? VERDE_BORDE : "divider",
                    borderWidth: completo ? 1.5 : 1,
                    bgcolor: completo ? VERDE_BG : "background.paper",
                    transition: "all .15s ease",
                  }}
                >
                  {/* Header del grupo */}
                  <Stack
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      mb: 1.5,
                      gap: 1,
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Chip
                        size="small"
                        label={index === 0 ? "Transmiten" : "Reciben"}
                        variant="outlined"
                        sx={{ mb: 0.5, fontWeight: 700 }}
                      />
                      <Typography
                        sx={{ fontWeight: 750, fontSize: 15, lineHeight: 1.2 }}
                      >
                        {grupo.titulo}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {personas.length}{" "}
                        {personas.length === 1 ? "persona" : "personas"}
                      </Typography>
                    </Box>
                    <Chip
                      label={`${total.toFixed(2)} %`}
                      color={completo ? "success" : "warning"}
                      sx={{ fontWeight: 800, fontSize: 14 }}
                    />
                  </Stack>

                  <LinearProgress
                    variant="determinate"
                    value={Math.min(100, total)}
                    color={completo ? "success" : "primary"}
                    sx={{ height: 8, borderRadius: 4, mb: 1 }}
                    aria-label={`Participación total ${grupo.titulo}`}
                  />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mb: 1.5, display: "block" }}
                  >
                    {completo
                      ? "Distribución completa"
                      : `Disponible para asignar: ${disponiblePorRol[grupo.rol].toFixed(2)} %`}
                  </Typography>

                  {/* Lista de personas */}
                  {personas.length === 0 ? (
                    <Box
                      sx={{
                        py: 3,
                        px: 2,
                        mb: 1.5,
                        flex: 1,
                        textAlign: "center",
                        border: "1px dashed",
                        borderColor: "divider",
                        borderRadius: 2,
                        bgcolor: "background.paper",
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        Aún no agregó personas en este grupo.
                      </Typography>
                    </Box>
                  ) : (
                    <Stack spacing={1} sx={{ mb: 1.5, flex: 1 }}>
                      {personas.map((participante, participantIndex) => {
                        const {
                          persona,
                          participacion: porcentaje,
                          parentesco: relacion,
                        } = participante;
                        return (
                          <Paper
                            key={persona.id}
                            variant="outlined"
                            sx={{
                              p: 1.25,
                              borderRadius: 2,
                              bgcolor: "background.paper",
                            }}
                          >
                            <Stack
                              direction="row"
                              spacing={1.25}
                              sx={{ alignItems: "center" }}
                            >
                              <Avatar
                                sx={{
                                  width: 32,
                                  height: 32,
                                  bgcolor: "success.main",
                                  fontSize: 13,
                                  fontWeight: 800,
                                }}
                              >
                                {participantIndex + 1}
                              </Avatar>
                              <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography
                                  sx={{
                                    fontWeight: 600,
                                    fontSize: 14,
                                    overflowWrap: "anywhere",
                                  }}
                                >
                                  {persona.nombre}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  {persona.documento}
                                  {relacion
                                    ? ` · ${relacion}`
                                    : " · Parentesco sin registrar"}
                                </Typography>
                              </Box>
                              <Chip
                                label={`${porcentaje.toFixed(2)} %`}
                                size="small"
                                color="success"
                                variant="outlined"
                                sx={{ fontWeight: 700 }}
                              />
                              <IconButton
                                size="small"
                                color="primary"
                                aria-label={`Editar a ${persona.nombre}`}
                                onClick={() =>
                                  abrirEdicion(grupo.rol, participante)
                                }
                              >
                                <EditOutlinedIcon fontSize="small" />
                              </IconButton>
                              <IconButton
                                size="small"
                                color="error"
                                aria-label={`Quitar a ${persona.nombre}`}
                                onClick={() =>
                                  void quitar(grupo.rol, participante)
                                }
                              >
                                <CloseOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Stack>
                          </Paper>
                        );
                      })}
                    </Stack>
                  )}

                  {/* Botón agregar (tarjeta dashed) */}
                  <Paper
                    variant="outlined"
                    onClick={() => {
                      if (
                        !transmisionId ||
                        cargando ||
                        disponiblePorRol[grupo.rol] <= 0
                      )
                        return;
                      abrirAgregar(grupo.rol);
                    }}
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      borderStyle: "dashed",
                      borderWidth: 2,
                      borderColor:
                        !transmisionId ||
                        cargando ||
                        disponiblePorRol[grupo.rol] <= 0
                          ? "divider"
                          : "primary.main",
                      bgcolor: "background.paper",
                      cursor:
                        !transmisionId ||
                        cargando ||
                        disponiblePorRol[grupo.rol] <= 0
                          ? "not-allowed"
                          : "pointer",
                      opacity:
                        !transmisionId ||
                        cargando ||
                        disponiblePorRol[grupo.rol] <= 0
                          ? 0.6
                          : 1,
                      textAlign: "center",
                      transition: "all .15s ease",
                      "&:hover":
                        !transmisionId ||
                        cargando ||
                        disponiblePorRol[grupo.rol] <= 0
                          ? undefined
                          : {
                              bgcolor: "action.hover",
                              borderColor: "primary.dark",
                              boxShadow: 1,
                            },
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ alignItems: "center", justifyContent: "center" }}
                    >
                      <PersonAddAltOutlinedIcon
                        fontSize="small"
                        color="primary"
                      />
                      <Typography
                        sx={{
                          fontWeight: 700,
                          color: "primary.main",
                          fontSize: 14,
                        }}
                      >
                        {personas.length
                          ? "Agregar otra persona"
                          : "Agregar persona"}
                      </Typography>
                    </Stack>
                  </Paper>
                </Paper>
              );
            })}
          </Box>
        ) : null}

        <Alert severity={gruposCompletos ? "success" : "info"} sx={{ mt: 2 }}>
          Cada grupo debe sumar 100 % para continuar. Puede repartir ese
          porcentaje entre varias personas.
        </Alert>
      </Box>

      {/* Diálogo de agregar */}
      <Dialog
        open={dialogoAbierto}
        onClose={cerrarDialogo}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box>
            <Typography
              variant="overline"
              color="primary.main"
              sx={{ fontWeight: 800, lineHeight: 1 }}
            >
              AGREGAR PERSONA
            </Typography>
            <Typography sx={{ fontWeight: 750, fontSize: 18, mt: 0.25 }}>
              {rolActual === "ENAJENANTE" ? "Transmite" : "Recibe"}
            </Typography>
          </Box>
          <IconButton
            aria-label="Cerrar"
            onClick={cerrarDialogo}
            disabled={guardando}
          >
            <CloseOutlinedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Busque y seleccione todas las personas que correspondan. Luego
            distribuya sus porcentajes y guárdelas juntas.
          </Typography>
          <PersonaCatalogoPicker
            compact
            soloNatural
            limpiarAlSeleccionar
            idsSeleccionados={[
              ...(rolActual
                ? participantes[rolActual].map((item) => item.persona.id)
                : []),
              ...pendientes.map((item) => item.persona.id),
            ]}
            onSeleccionar={seleccionarParaAgregar}
            origen="TRIBUTARIA"
          />
          {pendientes.length ? (
            <Paper
              variant="outlined"
              sx={{
                p: 1.5,
                mt: 2,
                borderRadius: 2,
                bgcolor: "grey.50",
                borderColor: "divider",
              }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                sx={{
                  justifyContent: "space-between",
                  alignItems: { sm: "center" },
                  mb: 1.5,
                  gap: 1,
                }}
              >
                <Box>
                  <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                    Personas seleccionadas ({pendientes.length})
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Complete la participación antes de guardar.
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  color={
                    totalPendiente <=
                    (rolActual ? disponiblePorRol[rolActual] : 0)
                      ? "primary"
                      : "error"
                  }
                  label={`Asignado aquí: ${totalPendiente.toFixed(2)} %`}
                  sx={{ fontWeight: 700 }}
                />
              </Stack>
              <Stack spacing={1.25}>
                {pendientes.map((item, index) => (
                  <Paper
                    key={item.persona.id}
                    variant="outlined"
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: "background.paper",
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1}
                      sx={{
                        mb: 1,
                        alignItems: { sm: "center" },
                        justifyContent: "space-between",
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.25}
                        sx={{ alignItems: "center", minWidth: 0 }}
                      >
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            bgcolor: "primary.main",
                            fontSize: 13,
                            fontWeight: 800,
                          }}
                        >
                          {index + 1}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            sx={{
                              fontWeight: 700,
                              fontSize: 14,
                              overflowWrap: "anywhere",
                            }}
                          >
                            {item.persona.nombre}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.persona.documento}
                          </Typography>
                        </Box>
                      </Stack>
                      <IconButton
                        size="small"
                        color="error"
                        disabled={guardando}
                        aria-label={`Quitar a ${item.persona.nombre} de la lista`}
                        onClick={() =>
                          setPendientes((actuales) =>
                            actuales.filter(
                              (persona) =>
                                persona.persona.id !== item.persona.id,
                            ),
                          )
                        }
                      >
                        <CloseOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: {
                          xs: "1fr",
                          sm: "1fr 1fr",
                        },
                        gap: 1.5,
                      }}
                    >
                      <TextField
                        size="small"
                        label="Participación (%)"
                        type="number"
                        required
                        value={item.participacion}
                        onChange={(event) =>
                          actualizarPendiente(item.persona.id, {
                            participacion: event.target.value,
                          })
                        }
                        slotProps={{
                          htmlInput: { min: 0.01, max: 100, step: 0.01 },
                        }}
                      />
                      <TextField
                        size="small"
                        label="Parentesco (opcional)"
                        value={item.parentesco}
                        onChange={(event) =>
                          actualizarPendiente(item.persona.id, {
                            parentesco: event.target.value,
                          })
                        }
                      />
                    </Box>
                  </Paper>
                ))}
              </Stack>
            </Paper>
          ) : null}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={cerrarDialogo}
            disabled={guardando}
            sx={{ textTransform: "none" }}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            disabled={!pendientes.length || guardando}
            onClick={() => void agregarPendientes()}
            startIcon={
              guardando ? <CircularProgress size={16} color="inherit" /> : null
            }
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            {guardando
              ? "Guardando…"
              : pendientes.length === 1
                ? "Guardar 1 participante"
                : `Guardar ${pendientes.length} participantes`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Diálogo de edición */}
      <Dialog
        open={edicion !== null}
        onClose={cerrarEdicion}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box>
            <Typography
              variant="overline"
              color="primary.main"
              sx={{ fontWeight: 800, lineHeight: 1 }}
            >
              EDITAR PARTICIPANTE
            </Typography>
            <Typography sx={{ fontWeight: 750, fontSize: 18, mt: 0.25 }}>
              {edicion?.participante.persona.nombre}
            </Typography>
          </Box>
          <IconButton
            aria-label="Cerrar"
            onClick={cerrarEdicion}
            disabled={guardandoEdicion}
          >
            <CloseOutlinedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {error ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          ) : null}
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              size="small"
              label="Participación (%)"
              type="number"
              required
              value={edicion?.participacion ?? ""}
              onChange={(event) =>
                setEdicion((actual) =>
                  actual
                    ? { ...actual, participacion: event.target.value }
                    : actual,
                )
              }
              slotProps={{
                htmlInput: { min: 0.01, max: 100, step: 0.01 },
              }}
              helperText={
                edicion
                  ? `Máximo permitido para este grupo: ${Math.max(
                      0,
                      Math.round(
                        (100 -
                          (sumaPorRol[edicion.rol] -
                            edicion.participante.participacion)) *
                          100,
                      ) / 100,
                    ).toFixed(2)} %`
                  : undefined
              }
            />
            <TextField
              size="small"
              label="Parentesco (opcional)"
              value={edicion?.parentesco ?? ""}
              onChange={(event) =>
                setEdicion((actual) =>
                  actual
                    ? { ...actual, parentesco: event.target.value }
                    : actual,
                )
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={cerrarEdicion}
            disabled={guardandoEdicion}
            sx={{ textTransform: "none" }}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            disabled={guardandoEdicion}
            onClick={() => void guardarEdicion()}
            startIcon={
              guardandoEdicion ? (
                <CircularProgress size={16} color="inherit" />
              ) : null
            }
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            {guardandoEdicion ? "Guardando…" : "Guardar cambios"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

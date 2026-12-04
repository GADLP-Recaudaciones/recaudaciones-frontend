"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
  CircularProgress,
} from "@mui/material";
import { useToast } from "@/common/components/ToastProvider";
import { useToastError } from "../../hooks/useToastError";
import { PersonaCatalogoPicker, type PersonaSeleccionada } from "../PersonaCatalogoPicker";
import { agregarParticipanteAtencionAction, listarParticipantesAtencionAction, quitarParticipanteAtencionAction } from "../../acciones-wizard";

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
  useToastError(error);

  const cargar = useCallback(async () => {
    if (!transmisionId) { setCargando(false); return; }
    setCargando(true);
    const resultado = await listarParticipantesAtencionAction(transmisionId);
    if (!resultado.ok) {
      setError(resultado.mensaje);
      setCargando(false);
      return;
    }
    const grupos: Record<GrupoRol, ParticipanteAtencion[]> = { ENAJENANTE: [], ADQUIRIENTE: [] };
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
          documento: sujeto.persona_natural_documento ?? sujeto.persona_juridica_documento ?? "",
          nombre: sujeto.persona_natural_nombre ?? sujeto.persona_juridica_razon_social ?? "Persona",
        },
        participacion: Number(sujeto.participacion) * 100,
        parentesco: sujeto.parentesco ?? "",
      });
    }
    onChange(grupos);
    setError("");
    setCargando(false);
  }, [onChange, transmisionId]);

  useEffect(() => { void Promise.resolve().then(cargar); }, [cargar]);

  const dialogoAbierto = rolActual !== null;
  const sumaPorRol = useMemo(() => ({
    ENAJENANTE: participantes.ENAJENANTE.reduce((suma, item) => suma + item.participacion, 0),
    ADQUIRIENTE: participantes.ADQUIRIENTE.reduce((suma, item) => suma + item.participacion, 0),
  }), [participantes]);
  const disponiblePorRol = useMemo(() => ({
    ENAJENANTE: Math.max(0, 100 - sumaPorRol.ENAJENANTE),
    ADQUIRIENTE: Math.max(0, 100 - sumaPorRol.ADQUIRIENTE),
  }), [sumaPorRol]);
  const totalPendiente = pendientes.reduce((suma, item) => suma + (Number(item.participacion) || 0), 0);
  const gruposCompletos = Math.abs(sumaPorRol.ENAJENANTE - 100) < 0.005
    && Math.abs(sumaPorRol.ADQUIRIENTE - 100) < 0.005;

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
    const yaRegistrada = participantes[rolActual].some((item) => item.persona.id === persona.id);
    const yaPendiente = pendientes.some((item) => item.persona.id === persona.id);
    if (yaRegistrada || yaPendiente) {
      setError("Esta persona ya está agregada o seleccionada en este grupo.");
      return;
    }
    setPendientes((actuales) => [...actuales, { persona, participacion: "", parentesco: "" }]);
    setError("");
  }

  function actualizarPendiente(personaId: string, cambio: Partial<Omit<ParticipantePendiente, "persona">>) {
    setPendientes((actuales) => actuales.map((item) => item.persona.id === personaId ? { ...item, ...cambio } : item));
  }

  async function agregarPendientes() {
    if (!rolActual || pendientes.length === 0) return;
    const porcentajes = pendientes.map((item) => Number(item.participacion));
    if (porcentajes.some((porcentaje) => !Number.isFinite(porcentaje) || porcentaje <= 0)) {
      setError("Ingrese una participación mayor a 0 % para cada persona seleccionada.");
      return;
    }
    if (sumaPorRol[rolActual] + porcentajes.reduce((suma, porcentaje) => suma + porcentaje, 0) > 100.005) {
      setError(`La participación total de este grupo no puede superar 100 % (disponible: ${disponiblePorRol[rolActual].toFixed(2)} %).`);
      return;
    }
    setGuardando(true);
    let restante = [...pendientes];
    for (const pendiente of pendientes) {
      const porcentaje = Number(pendiente.participacion);
      const result = await agregarParticipanteAtencionAction({
        transmision_id: transmisionId,
        ...(pendiente.persona.tipo === "NATURAL" ? { persona_natural_id: pendiente.persona.id } : { persona_juridica_id: pendiente.persona.id }),
        rol: rolActual,
        parentesco: pendiente.parentesco.trim() || undefined,
        participacion: (porcentaje / 100).toFixed(8),
      });
      if (!result.ok) {
        setPendientes(restante);
        setError(`No se pudieron guardar todos los participantes. ${result.mensaje}`);
        await cargar();
        setGuardando(false);
        return;
      }
      restante = restante.filter((item) => item.persona.id !== pendiente.persona.id);
      setPendientes(restante);
    }
    setGuardando(false);
    toast.success(pendientes.length === 1 ? "Participante agregado." : `Se agregaron ${pendientes.length} participantes.`);
    await cargar();
    cerrarDialogo();
  }

  async function quitar(rol: GrupoRol, participante: ParticipanteAtencion) {
    if (!participante.id) return;
    const result = await quitarParticipanteAtencionAction(participante.id);
    if (!result.ok) { toast.error(result.mensaje); return; }
    toast.success(result.mensaje);
    await cargar();
  }

  return (
    <>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 0.5, fontWeight: 700 }}>Participantes de la transmisión</Typography>
        <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>Agregue a todas las personas que transmiten y reciben. Puede añadir varias y distribuir la participación hasta completar el 100 % en cada grupo.</Typography>
        {!transmisionId ? <Alert severity="info" sx={{ mb: 2 }}>Registre primero la solicitud para guardar participantes.</Alert> : null}
        {cargando ? <Stack direction="row" spacing={1} sx={{ py: 3, justifyContent: "center" }}><CircularProgress size={20} /><Typography>Cargando participantes…</Typography></Stack> : null}
        {error && !dialogoAbierto ? <Button size="small" onClick={() => void cargar()}>Reintentar</Button> : null}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" }, gap: 2, mt: 2 }}>
          {GRUPOS.map((grupo, index) => {
            const total = sumaPorRol[grupo.rol];
            const completo = Math.abs(total - 100) < 0.005;
            const personas = participantes[grupo.rol];
            return (
              <Paper key={grupo.rol} variant="outlined" sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 2, display: "flex", flexDirection: "column", minWidth: 0 }}>
                <Stack direction="row" spacing={1.5} sx={{ mb: 1.5, alignItems: "flex-start", justifyContent: "space-between" }}>
                  <Box>
                    <Stack direction="row" spacing={1} sx={{ mb: 0.5, alignItems: "center" }}>
                      <Chip size="small" label={index === 0 ? "Transmiten" : "Reciben"} variant="outlined" />
                      <Typography variant="caption" color="text.secondary">{personas.length} {personas.length === 1 ? "persona" : "personas"}</Typography>
                    </Stack>
                    <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.05rem" }}>{grupo.titulo}</Typography>
                  </Box>
                  <Chip label={`${total.toFixed(2)} %`} color={completo ? "success" : "warning"} />
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, total)}
                  color={completo ? "success" : "primary"}
                  sx={{ height: 8, borderRadius: 4, mb: 1 }}
                  aria-label={`Participación total ${grupo.titulo}`}
                />
                <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5 }}>
                  {completo ? "Distribución completa" : `Disponible para asignar: ${disponiblePorRol[grupo.rol].toFixed(2)} %`}
                </Typography>

                {personas.length === 0 ? (
                  <Alert severity="info" variant="outlined" sx={{ mb: 1.5, flex: 1 }}>
                    Aún no agregó personas. Busque y agregue una o más personas para este grupo.
                  </Alert>
                ) : (
                  <Stack spacing={1} sx={{ mb: 1.5, flex: 1 }}>
                    {personas.map((participante, participantIndex) => {
                      const { persona, participacion: porcentaje, parentesco: relacion } = participante;
                      return (
                        <Paper key={persona.id} variant="outlined" sx={{ p: 1.5, bgcolor: "action.hover", borderRadius: 1.5 }}>
                          <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1 }}>
                            <Stack direction="row" spacing={1.25} sx={{ minWidth: 0, alignItems: "center" }}>
                              <Chip size="small" label={participantIndex + 1} sx={{ minWidth: 30 }} />
                              <Box sx={{ minWidth: 0 }}>
                                <Typography sx={{ fontWeight: 700 }} noWrap>{persona.nombre}</Typography>
                                <Typography variant="body2" color="text.secondary" noWrap>
                                  {persona.documento}{relacion ? ` · ${relacion}` : " · Parentesco sin registrar"}
                                </Typography>
                              </Box>
                            </Stack>
                            <Stack direction="row" sx={{ alignItems: "center", justifyContent: "flex-end", gap: 1 }}>
                              <Chip label={`${porcentaje.toFixed(2)} %`} size="small" />
                              <Button aria-label={`Quitar a ${persona.nombre}`} onClick={() => void quitar(grupo.rol, participante)} size="small" color="error">Quitar</Button>
                            </Stack>
                          </Stack>
                        </Paper>
                      );
                    })}
                  </Stack>
                )}
                <Button
                  variant={personas.length ? "outlined" : "contained"}
                  disabled={!transmisionId || cargando || disponiblePorRol[grupo.rol] <= 0}
                  onClick={() => abrirAgregar(grupo.rol)}
                  sx={{ alignSelf: "flex-start" }}
                >
                  {personas.length ? "+ Agregar otra persona" : "+ Agregar persona"}
                </Button>
              </Paper>
            );
          })}
        </Box>
        <Alert severity={gruposCompletos ? "success" : "info"} sx={{ mt: 2 }}>
          Cada grupo debe sumar 100 % para continuar. Puede repartir ese porcentaje entre varias personas.
        </Alert>
      </Paper>

      <Dialog open={dialogoAbierto} onClose={cerrarDialogo} fullWidth maxWidth="md">
        <DialogTitle sx={{ pb: 0.5 }}>Agregar persona que {rolActual === "ENAJENANTE" ? "transmite" : "recibe"}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Busque y seleccione todas las personas que correspondan. Luego distribuya sus porcentajes y guárdelas juntas.
          </Typography>
          <PersonaCatalogoPicker
            compact
            soloNatural
            limpiarAlSeleccionar
            idsSeleccionados={[
              ...(rolActual ? participantes[rolActual].map((item) => item.persona.id) : []),
              ...pendientes.map((item) => item.persona.id),
            ]}
            onSeleccionar={seleccionarParaAgregar}
          />
          {pendientes.length ? (
            <Paper variant="outlined" sx={{ p: 2, mt: 2 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 1.5, justifyContent: "space-between", alignItems: { sm: "center" } }}>
                <Box>
                  <Typography sx={{ fontWeight: 700 }}>Personas seleccionadas ({pendientes.length})</Typography>
                  <Typography variant="body2" color="text.secondary">Complete la participación antes de guardar el grupo.</Typography>
                </Box>
                <Chip
                  size="small"
                  color={totalPendiente <= (rolActual ? disponiblePorRol[rolActual] : 0) ? "primary" : "error"}
                  label={`Asignado aquí: ${totalPendiente.toFixed(2)} %`}
                />
              </Stack>
              <Stack spacing={1.25}>
                {pendientes.map((item, index) => (
                  <Paper key={item.persona.id} variant="outlined" sx={{ p: 1.5, bgcolor: "action.hover" }}>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 1, alignItems: { sm: "center" }, justifyContent: "space-between" }}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                        <Chip size="small" label={index + 1} />
                        <Box>
                          <Typography sx={{ fontWeight: 700 }}>{item.persona.nombre}</Typography>
                          <Typography variant="body2" color="text.secondary">{item.persona.documento}</Typography>
                        </Box>
                      </Stack>
                      <Button size="small" color="error" disabled={guardando} onClick={() => setPendientes((actuales) => actuales.filter((persona) => persona.persona.id !== item.persona.id))}>
                        Quitar de la lista
                      </Button>
                    </Stack>
                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
                      <TextField
                        label="Participación (%)"
                        type="number"
                        required
                        value={item.participacion}
                        onChange={(event) => actualizarPendiente(item.persona.id, { participacion: event.target.value })}
                        slotProps={{ htmlInput: { min: 0.01, max: 100, step: 0.01 } }}
                      />
                      <TextField
                        label="Parentesco (opcional)"
                        value={item.parentesco}
                        onChange={(event) => actualizarPendiente(item.persona.id, { parentesco: event.target.value })}
                      />
                    </Box>
                  </Paper>
                ))}
              </Stack>
            </Paper>
          ) : null}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={cerrarDialogo} disabled={guardando}>Cancelar</Button>
          <Button variant="contained" disabled={!pendientes.length || guardando} onClick={() => void agregarPendientes()}>
            {guardando ? <CircularProgress size={18} color="inherit" /> : pendientes.length === 1 ? "Guardar 1 participante" : `Guardar ${pendientes.length} participantes`}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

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
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
  CircularProgress,
} from "@mui/material";
import { useToast } from "@/common/components/ToastProvider";
import { PersonaCatalogoPicker, type PersonaSeleccionada } from "../PersonaCatalogoPicker";
import { agregarParticipanteAtencionAction, listarParticipantesAtencionAction, quitarParticipanteAtencionAction } from "../../acciones-wizard";

export type GrupoRol = "ENAJENANTE" | "ADQUIRIENTE";

export interface ParticipanteAtencion {
  id?: string;
  persona: PersonaSeleccionada;
  participacion: number;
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
  const [personaElegida, setPersonaElegida] = useState<PersonaSeleccionada | null>(null);
  const [participacion, setParticipacion] = useState("100");
  const [parentesco, setParentesco] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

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

  function abrirAgregar(rol: GrupoRol) {
    setRolActual(rol);
    setPersonaElegida(null);
    setParticipacion("100");
    setParentesco("");
    setError("");
  }

  function cerrarDialogo() {
    setRolActual(null);
    setPersonaElegida(null);
    setError("");
  }

  async function agregar() {
    if (!rolActual || !personaElegida) return;
    const porcentaje = Number(participacion);
    if (!Number.isFinite(porcentaje) || porcentaje <= 0 || porcentaje > 100) {
      setError("La participación debe ser mayor a 0 y no superar el 100 %.");
      return;
    }
    if (sumaPorRol[rolActual] + porcentaje > 100) {
      setError(`La participación total de este grupo no puede superar 100 % (disponible: ${(100 - sumaPorRol[rolActual]).toFixed(2)} %).`);
      return;
    }
    if (participantes[rolActual].some((item) => item.persona.id === personaElegida.id)) {
      setError("Esta persona ya está agregada en este grupo.");
      return;
    }
    setGuardando(true);
    const result = await agregarParticipanteAtencionAction({
      transmision_id: transmisionId,
      ...(personaElegida.tipo === "NATURAL" ? { persona_natural_id: personaElegida.id } : { persona_juridica_id: personaElegida.id }),
      rol: rolActual,
      parentesco: parentesco.trim() || undefined,
      participacion: (porcentaje / 100).toFixed(8),
    });
    setGuardando(false);
    if (!result.ok) {
      toast.error(result.mensaje);
      setError(result.mensaje);
      return;
    }
    toast.success(result.mensaje);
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
        <Typography variant="h6" sx={{ mb: 0.5, fontWeight: 700 }}>¿Quiénes transmiten y quiénes reciben?</Typography>
        <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>Busque a cada persona por CI o NIT en los catálogos. Si no existe, podrá registrarla antes de agregarla.</Typography>
        {!transmisionId ? <Alert severity="info" sx={{ mb: 2 }}>Registre primero la solicitud para guardar participantes.</Alert> : null}
        {cargando ? <Stack direction="row" spacing={1} sx={{ py: 3, justifyContent: "center" }}><CircularProgress size={20} /><Typography>Cargando participantes…</Typography></Stack> : null}
        {error && !dialogoAbierto ? <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => void cargar()}>Reintentar</Button>} sx={{ mb: 1 }}>{error}</Alert> : null}
        {GRUPOS.map((grupo, index) => (
          <Box key={grupo.rol} sx={{ py: 1.5 }}>
            {index ? <Divider sx={{ mb: 2 }} /> : null}
            <Stack direction={{ xs: "column", sm: "row" }} sx={{ mb: 1.5, justifyContent: "space-between", alignItems: { sm: "center" }, gap: 1 }}>
              <Box>
                <Typography sx={{ fontWeight: 700 }}>{grupo.titulo}</Typography>
                {participantes[grupo.rol].length === 0 ? <Typography variant="body2" color="text.secondary">Todavía no hay personas agregadas a este grupo.</Typography> : null}
              </Box>
              <Chip label={`Total: ${sumaPorRol[grupo.rol].toFixed(2)} %`} color={sumaPorRol[grupo.rol] === 100 ? "success" : "warning"} />
            </Stack>
            {participantes[grupo.rol].map((participante) => {
              const { persona, participacion: porcentaje, parentesco: relacion } = participante;
              return (
              <Paper key={persona.id} variant="outlined" sx={{ p: 1.5, mb: 1 }}>
                <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1 }}>
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>{persona.nombre}</Typography>
                    <Typography variant="body2" color="text.secondary">{persona.documento}{relacion ? ` · Parentesco: ${relacion}` : " · Parentesco: sin registrar"}</Typography>
                  </Box>
                  <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
                    <Chip label={`${porcentaje.toFixed(2)} %`} size="small" />
                    <Button aria-label="Quitar participante" onClick={() => void quitar(grupo.rol, participante)} size="small" color="error">Quitar</Button>
                  </Stack>
                </Stack>
              </Paper>
              );
            })}
            <Button variant="outlined" disabled={!transmisionId || cargando} onClick={() => abrirAgregar(grupo.rol)}>＋ Agregar persona</Button>
          </Box>
        ))}
        <Alert severity="info" sx={{ mt: 1 }}>Cada grupo debe sumar 100 %. La distribución se conserva en este paso para completar la transmisión.</Alert>
      </Paper>

      <Dialog open={dialogoAbierto} onClose={cerrarDialogo} fullWidth maxWidth="md">
        <DialogTitle>Agregar {rolActual === "ENAJENANTE" ? "persona que transmite" : "persona que recibe"}</DialogTitle>
        <DialogContent>
          <PersonaCatalogoPicker compact onSeleccionar={(persona) => { setPersonaElegida(persona); setError(""); }} />
          {personaElegida ? (
            <Paper variant="outlined" sx={{ p: 1.5, mt: 2 }}>
              <Typography sx={{ fontWeight: 700 }}>{personaElegida.nombre}</Typography>
              <Typography variant="body2" color="text.secondary">{personaElegida.documento}</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5, mt: 1.5 }}>
                <TextField label="Participación (%)" type="number" required value={participacion} onChange={(event) => setParticipacion(event.target.value)} slotProps={{ htmlInput: { min: 0.01, max: 100, step: 0.01 } }} />
                <TextField label="Parentesco (opcional)" value={parentesco} onChange={(event) => setParentesco(event.target.value)} />
              </Box>
            </Paper>
          ) : null}
          {error ? <Alert severity="error" sx={{ mt: 1.5 }}>{error}</Alert> : null}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={cerrarDialogo}>Cancelar</Button>
          <Button variant="contained" disabled={!personaElegida || guardando} onClick={() => void agregar()}>{guardando ? <CircularProgress size={18} color="inherit" /> : "Agregar al grupo"}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

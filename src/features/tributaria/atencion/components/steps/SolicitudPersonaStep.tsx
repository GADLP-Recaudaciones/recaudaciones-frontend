"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Button, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { PersonaCatalogoPicker, type PersonaSeleccionada } from "../PersonaCatalogoPicker";
import { useToastError } from "../../hooks/useToastError";
import { listarSubtiposTramiteAtencionAction, listarTiposTramiteAtencionAction } from "../../acciones";
import type { SubtipoTramiteAtencion, TipoTramiteAtencion } from "../../tipos-api";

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

  useEffect(() => {
    let vigente = true;
    void listarTiposTramiteAtencionAction().then((resultado) => {
      if (!vigente) return;
      if (resultado.ok) {
        setTiposTramite(resultado.opciones);
        setErrorTipos("");
      } else {
        setErrorTipos(resultado.mensaje);
      }
      setCargandoTipos(false);
    }).catch(() => {
      if (!vigente) return;
      setErrorTipos("No se pudieron cargar los tipos de trámite.");
      setCargandoTipos(false);
    });
    return () => { vigente = false; };
  }, [recargaTipos]);

  useEffect(() => {
    if (!tipoTramiteId || tipoCargadoEnSubtipos.current === tipoTramiteId) return;
    tipoCargadoEnSubtipos.current = tipoTramiteId;
    void cambiarTipoTramite(tipoTramiteId, true);
  // La carga inicial también debe restaurar los subtipos al reanudar un borrador.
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
      const resultado = await listarSubtiposTramiteAtencionAction(id);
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
    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Solicitud y persona</Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
        <TextField
          select
          label="Tipo de atención tributaria"
          required
          value={tipoTramiteId}
          disabled={cargandoTipos || Boolean(errorTipos)}
          onChange={(evento) => void cambiarTipoTramite(evento.target.value)}
          helperText={errorTipos ? "No disponibles. Reintente la carga." : (cargandoTipos ? "Cargando tipos de trámite…" : "Seleccione el tipo de trámite.")}
          error={Boolean(errorTipos)}
        >
          <MenuItem value=""><em>{cargandoTipos ? "Cargando tipos…" : "Seleccione un tipo"}</em></MenuItem>
          {tiposTramite.map((tipo) => <MenuItem key={tipo.id} value={tipo.id}>{tipo.nombre}</MenuItem>)}
        </TextField>
        <TextField
          select
          label="Subtipo de trámite"
          required
          value={subtipoTramiteId}
          disabled={!tipoTramiteId || cargandoSubtipos || Boolean(errorSubtipos) || subtiposTramite.length === 0}
          onChange={(evento) => onSubtipoTramiteChange(evento.target.value)}
          helperText={errorSubtipos ? "No disponibles. Reintente la carga." : (cargandoSubtipos ? "Cargando subtipos…" : !tipoTramiteId ? "Primero seleccione un tipo de trámite." : subtiposTramite.length === 0 ? "El tipo seleccionado no tiene subtipos activos." : "Seleccione el subtipo.")}
          error={Boolean(errorSubtipos)}
        >
          <MenuItem value=""><em>{cargandoSubtipos ? "Cargando subtipos…" : "Seleccione un subtipo"}</em></MenuItem>
          {subtiposTramite.map((subtipo) => <MenuItem key={subtipo.id} value={subtipo.id}>{subtipo.nombre}</MenuItem>)}
        </TextField>
        <TextField label="Fecha de recepción" type="date" required value={fechaIngreso} onChange={(event) => onFechaIngresoChange(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
      </Box>
      {errorTipos ? <Button size="small" onClick={() => setRecargaTipos((actual) => actual + 1)}>Reintentar tipos</Button> : null}
      {errorSubtipos ? <Button size="small" onClick={() => void cambiarTipoTramite(tipoTramiteId)}>Reintentar subtipos</Button> : null}
      <Paper variant="outlined" sx={{ p: 2, mt: 2.5, bgcolor: "action.hover" }}>
        <Typography sx={{ mb: 1, fontWeight: 700 }}>Solicitante</Typography>
        {solicitante && !cambiarSolicitante ? (
          <Paper
            variant="outlined"
            sx={{
              p: 1.5,
              borderColor: "success.main",
              borderRadius: 1.5,
              bgcolor: "rgba(46, 125, 50, 0.035)",
            }}
          >
            <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1.5 }}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
                <CheckCircleOutlineOutlinedIcon color="success" />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="caption" color="success.dark" sx={{ display: "block", fontWeight: 800, letterSpacing: 0.35 }}>
                    TITULAR SELECCIONADO
                  </Typography>
                  <Typography sx={{ fontWeight: 750, textTransform: "uppercase", overflowWrap: "anywhere" }}>
                    {solicitante.nombre}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {solicitante.tipo === "NATURAL" ? "Persona natural" : "Persona jurídica"} · {solicitante.documento}
                  </Typography>
                </Box>
              </Stack>
              <Button variant="outlined" onClick={() => setCambiarSolicitante(true)} sx={{ flexShrink: 0 }}>
                Cambiar persona
              </Button>
            </Stack>
          </Paper>
        ) : (
          <>
            <PersonaCatalogoPicker compact onSeleccionar={(persona) => { onSolicitanteChange(persona); setCambiarSolicitante(false); }} />
            {solicitante ? <Button size="small" onClick={() => setCambiarSolicitante(false)}>Cancelar cambio</Button> : null}
            <Typography variant="caption" color="text.secondary">Busque primero por CI o NIT. Si no existe, registre la persona desde aquí.</Typography>
          </>
        )}
      </Paper>
      <TextField fullWidth multiline minRows={3} label="Observaciones" value={observaciones} onChange={(event) => onObservacionesChange(event.target.value)} sx={{ mt: 2.5 }} />
    </Paper>
  );
}

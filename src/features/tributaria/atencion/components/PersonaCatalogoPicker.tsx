"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  buscarPersonaNaturalParaAtencionAction,
  registrarPersonaNaturalParaAtencionAction,
} from "@/features/catalogos/personas-naturales/acciones";
import type { PersonaNatural } from "@/features/catalogos/personas-naturales/tipos";
import {
  buscarPersonaJuridicaParaAtencionAction,
  registrarPersonaJuridicaParaAtencionAction,
} from "@/features/catalogos/personas-juridicas/acciones";
import type { PersonaJuridica } from "@/features/catalogos/personas-juridicas/tipos";

export interface PersonaSeleccionada {
  id: string;
  tipo: "NATURAL" | "JURIDICA";
  documento: string;
  nombre: string;
}

interface PersonaCatalogoPickerProps {
  onSeleccionar: (persona: PersonaSeleccionada) => void;
  compact?: boolean;
}

type TipoPersona = "NATURAL" | "JURIDICA";

function nombreNatural(persona: PersonaNatural) {
  return [persona.nombres, persona.apellido_paterno, persona.apellido_materno, persona.apellido_casada]
    .filter(Boolean)
    .join(" ");
}

function seleccionarNatural(persona: PersonaNatural): PersonaSeleccionada {
  return {
    id: persona.id,
    tipo: "NATURAL",
    documento: `${persona.tipo_documento} ${persona.numero_documento}${persona.complemento ? `-${persona.complemento}` : ""}`,
    nombre: nombreNatural(persona),
  };
}

function seleccionarJuridica(persona: PersonaJuridica): PersonaSeleccionada {
  return {
    id: persona.id,
    tipo: "JURIDICA",
    documento: `NIT ${persona.nit}`,
    nombre: persona.razon_social,
  };
}

export function PersonaCatalogoPicker({ onSeleccionar, compact = false }: PersonaCatalogoPickerProps) {
  const [tipo, setTipo] = useState<TipoPersona>("NATURAL");
  const [tipoDocumento, setTipoDocumento] = useState("CI");
  const [documento, setDocumento] = useState("");
  const [complemento, setComplemento] = useState("");
  const [expedido, setExpedido] = useState("");
  const [naturales, setNaturales] = useState<PersonaNatural[]>([]);
  const [juridica, setJuridica] = useState<PersonaJuridica | null>(null);
  const [busquedaRealizada, setBusquedaRealizada] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellidoPaterno, setApellidoPaterno] = useState("");
  const [apellidoMaterno, setApellidoMaterno] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [domicilio, setDomicilio] = useState("");

  function limpiarResultados() {
    setNaturales([]);
    setJuridica(null);
    setBusquedaRealizada(false);
    setError("");
  }

  function cambiarCriterio() {
    limpiarResultados();
    setNombre("");
    setApellidoPaterno("");
    setApellidoMaterno("");
    setTelefono("");
    setEmail("");
    setDomicilio("");
  }

  async function buscar() {
    if (!documento.trim()) {
      setError(tipo === "NATURAL" ? "Ingrese el número de CI." : "Ingrese el NIT.");
      return;
    }
    setCargando(true);
    limpiarResultados();
    try {
      if (tipo === "NATURAL") {
        const resultado = await buscarPersonaNaturalParaAtencionAction({
          tipo_documento: tipoDocumento,
          numero_documento: documento.trim(),
          complemento: complemento.trim() || undefined,
          expedido: expedido.trim() || undefined,
        });
        if (!resultado.ok) throw new Error(resultado.mensaje);
        setNaturales(resultado.personas);
      } else {
        const resultado = await buscarPersonaJuridicaParaAtencionAction(documento.trim());
        if (!resultado.ok) throw new Error(resultado.mensaje);
        setJuridica(resultado.persona);
      }
      setBusquedaRealizada(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo buscar la persona.");
    } finally {
      setCargando(false);
    }
  }

  async function registrar() {
    if (tipo === "NATURAL" && !nombre.trim()) {
      setError("Los nombres son obligatorios para registrar una persona natural.");
      return;
    }
    if (tipo === "JURIDICA" && !nombre.trim()) {
      setError("La razón social es obligatoria para registrar una persona jurídica.");
      return;
    }
    setGuardando(true);
    setError("");
    try {
      if (tipo === "NATURAL") {
        const resultado = await registrarPersonaNaturalParaAtencionAction({
          tipo_documento: tipoDocumento,
          numero_documento: documento.trim(),
          complemento: complemento.trim(),
          expedido: expedido.trim(),
          nombres: nombre.trim(),
          apellido_paterno: apellidoPaterno.trim() || null,
          apellido_materno: apellidoMaterno.trim() || null,
          telefono: telefono.trim() || null,
          email: email.trim() || null,
          domicilio: domicilio.trim() || null,
        });
        if (!resultado.ok) throw new Error(resultado.mensaje);
        onSeleccionar({
          id: resultado.id,
          tipo: "NATURAL",
          documento: `${tipoDocumento} ${documento.trim()}${complemento.trim() ? `-${complemento.trim()}` : ""}`,
          nombre: [nombre.trim(), apellidoPaterno.trim(), apellidoMaterno.trim()].filter(Boolean).join(" "),
        });
      } else {
        const resultado = await registrarPersonaJuridicaParaAtencionAction({
          nit: documento.trim(),
          razon_social: nombre.trim(),
          telefono: telefono.trim() || null,
          email: email.trim() || null,
          domicilio: domicilio.trim() || null,
        });
        if (!resultado.ok) throw new Error(resultado.mensaje);
        onSeleccionar({ id: resultado.id, tipo: "JURIDICA", documento: `NIT ${documento.trim()}`, nombre: nombre.trim() });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo registrar la persona.");
    } finally {
      setGuardando(false);
    }
  }

  const hayCoincidencia = tipo === "NATURAL" ? naturales.length > 0 : juridica !== null;

  return (
    <Stack spacing={1.5}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: tipo === "NATURAL" ? "150px 1fr auto" : "1fr auto" }, gap: 1 }}>
        <TextField
          select
          label="Tipo de persona"
          value={tipo}
          onChange={(event) => {
            setTipo(event.target.value as TipoPersona);
            setDocumento("");
            setComplemento("");
            setExpedido("");
            cambiarCriterio();
          }}
          size={compact ? "small" : "medium"}
        >
          <MenuItem value="NATURAL">Natural</MenuItem>
          <MenuItem value="JURIDICA">Jurídica</MenuItem>
        </TextField>
        {tipo === "NATURAL" ? (
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "110px 1fr", sm: "110px 1fr 100px 90px" }, gap: 1, gridColumn: { xs: "1", sm: "auto" } }}>
            <TextField select label="Documento" value={tipoDocumento} onChange={(event) => { setTipoDocumento(event.target.value); cambiarCriterio(); }} size={compact ? "small" : "medium"}>
              <MenuItem value="CI">CI</MenuItem>
              <MenuItem value="PASAPORTE">Pasaporte</MenuItem>
              <MenuItem value="OTRO">Otro</MenuItem>
            </TextField>
            <TextField label="Número de CI" value={documento} onChange={(event) => { setDocumento(event.target.value); cambiarCriterio(); }} size={compact ? "small" : "medium"} />
            <TextField label="Complemento" value={complemento} onChange={(event) => { setComplemento(event.target.value); cambiarCriterio(); }} size={compact ? "small" : "medium"} />
            <TextField label="Expedido" value={expedido} onChange={(event) => { setExpedido(event.target.value); cambiarCriterio(); }} size={compact ? "small" : "medium"} />
          </Box>
        ) : (
          <TextField label="NIT" value={documento} onChange={(event) => { setDocumento(event.target.value); cambiarCriterio(); }} size={compact ? "small" : "medium"} />
        )}
        <Button variant="contained" onClick={buscar} disabled={cargando || guardando} sx={{ minWidth: 110 }}>
          {cargando ? <CircularProgress size={20} color="inherit" /> : "Buscar"}
        </Button>
      </Box>

      {error ? <Alert severity="error">{error}</Alert> : null}

      {tipo === "NATURAL" && naturales.map((persona) => (
        <Paper key={persona.id} variant="outlined" sx={{ p: 1.5 }}>
          <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1 }}>
            <Box>
              <Typography sx={{ fontWeight: 700 }}>{nombreNatural(persona)}</Typography>
              <Typography variant="body2" color="text.secondary">{persona.tipo_documento} {persona.numero_documento}{persona.complemento ? `-${persona.complemento}` : ""} · {persona.estado}</Typography>
            </Box>
            <Button variant="outlined" disabled={persona.estado.toUpperCase() !== "ACTIVO"} onClick={() => onSeleccionar(seleccionarNatural(persona))}>
              {persona.estado.toUpperCase() === "ACTIVO" ? "Seleccionar" : "Persona inactiva"}
            </Button>
          </Stack>
        </Paper>
      ))}
      {juridica ? (
        <Paper variant="outlined" sx={{ p: 1.5 }}>
          <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between", gap: 1 }}>
            <Box><Typography sx={{ fontWeight: 700 }}>{juridica.razon_social}</Typography><Typography variant="body2" color="text.secondary">NIT {juridica.nit} · {juridica.estado}</Typography></Box>
            <Button variant="outlined" disabled={juridica.estado.toUpperCase() !== "ACTIVO"} onClick={() => onSeleccionar(seleccionarJuridica(juridica))}>
              {juridica.estado.toUpperCase() === "ACTIVO" ? "Seleccionar" : "Persona inactiva"}
            </Button>
          </Stack>
        </Paper>
      ) : null}

      {busquedaRealizada && !hayCoincidencia ? (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Alert severity="info" sx={{ mb: 2 }}>No se encontró una persona con ese {tipo === "NATURAL" ? "documento" : "NIT"}. Regístrela para continuar.</Alert>
          <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 700 }}>Registrar {tipo === "NATURAL" ? "persona natural" : "persona jurídica"}</Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
            <TextField required label={tipo === "NATURAL" ? "Nombres" : "Razón social"} value={nombre} onChange={(event) => setNombre(event.target.value)} size={compact ? "small" : "medium"} />
            {tipo === "NATURAL" ? <>
              <TextField label="Apellido paterno" value={apellidoPaterno} onChange={(event) => setApellidoPaterno(event.target.value)} size={compact ? "small" : "medium"} />
              <TextField label="Apellido materno" value={apellidoMaterno} onChange={(event) => setApellidoMaterno(event.target.value)} size={compact ? "small" : "medium"} />
            </> : null}
            <TextField label="Teléfono" value={telefono} onChange={(event) => setTelefono(event.target.value)} size={compact ? "small" : "medium"} />
            <TextField label="Correo electrónico" type="email" value={email} onChange={(event) => setEmail(event.target.value)} size={compact ? "small" : "medium"} />
            <TextField label="Domicilio" value={domicilio} onChange={(event) => setDomicilio(event.target.value)} size={compact ? "small" : "medium"} sx={{ gridColumn: { sm: "1 / -1" } }} />
          </Box>
          <Button variant="contained" onClick={registrar} disabled={guardando} sx={{ mt: 1.5 }}>
            {guardando ? <CircularProgress size={20} color="inherit" /> : "Registrar y seleccionar"}
          </Button>
        </Paper>
      ) : null}
    </Stack>
  );
}

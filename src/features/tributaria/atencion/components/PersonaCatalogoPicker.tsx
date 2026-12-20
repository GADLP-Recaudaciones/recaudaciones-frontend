"use client";

import { useState } from "react";
import { useToast } from "@/common/components/ToastProvider";
import { DateField } from "@/common/components/DateField";
import {
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import type { PersonaJuridica } from "@/features/catalogos/personas-juridicas/tipos";
import { personaJuridicaSchema } from "@/features/catalogos/personas-juridicas/schemas/persona-juridica.schema";
import {
  buscarPersonaNaturalParaAtencionActionTA,
  buscarPersonaJuridicaParaAtencionActionTA,
  registrarPersonaJuridicaParaAtencionActionTA,
  registrarPersonaNaturalParaAtencionActionTA,
} from "@/features/tramite-vut/acciones";
import {
  buscarPersonaJuridicaParaAtencionActionTR,
  buscarPersonaNaturalParaAtencionActionTR,
  registrarPersonaJuridicaParaAtencionActionTR,
  registrarPersonaNaturalParaAtencionActionTR,
} from "../acciones-tributaria";
import { PersonaNatural } from "@/features/catalogos/personas-naturales/tipos";
import { personaNaturalAtencionSchema } from "@/features/catalogos/personas-naturales/schemas/persona-natural.schema";

export interface PersonaSeleccionada {
  id: string;
  tipo: "NATURAL" | "JURIDICA";
  documento: string;
  nombre: string;
}

type OrigenPersona = "TRAMITE_ARANCELES" | "TRIBUTARIA";

interface PersonaCatalogoPickerProps {
  onSeleccionar: (persona: PersonaSeleccionada) => void;
  origen: OrigenPersona;
  compact?: boolean;
  soloNatural?: boolean;
  idsSeleccionados?: string[];
  limpiarAlSeleccionar?: boolean;
}

type TipoPersona = "NATURAL" | "JURIDICA";

function nombreNatural(persona: PersonaNatural) {
  return [
    persona.nombres,
    persona.apellido_paterno,
    persona.apellido_materno,
    persona.apellido_casada,
  ]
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

export function PersonaCatalogoPicker({
  onSeleccionar,
  origen,
  compact = false,
  soloNatural = false,
  idsSeleccionados = [],
  limpiarAlSeleccionar = false,
}: PersonaCatalogoPickerProps) {
  const toast = useToast();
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
  const [apellidoCasada, setApellidoCasada] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [domicilio, setDomicilio] = useState("");
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [busquedaAvanzada, setBusquedaAvanzada] = useState(false);

  const alto = compact ? 40 : 56;

  function limpiarResultados() {
    setNaturales([]);
    setJuridica(null);
    setBusquedaRealizada(false);
    setError("");
  }

  function actualizarCampo(
    campo: string,
    valor: string,
    actualizar: (valor: string) => void,
  ) {
    actualizar(valor);
    setErroresCampo((actuales) => ({ ...actuales, [campo]: "" }));
  }

  function cambiarCriterio() {
    limpiarResultados();
  }

  function confirmarSeleccion(persona: PersonaSeleccionada) {
    onSeleccionar(persona);
    if (!limpiarAlSeleccionar) return;
    setDocumento("");
    setComplemento("");
    setExpedido("");
    cambiarCriterio();
  }

  function actualizarDocumento(valor: string) {
    const admiteLetras = tipo === "NATURAL" && tipoDocumento !== "CI";
    setDocumento(admiteLetras ? valor : valor.replace(/\D/g, ""));
    limpiarResultados();
  }

  const accionesPersona = {
    TRAMITE_ARANCELES: {
      buscarNatural: buscarPersonaNaturalParaAtencionActionTA,
      registrarNatural: registrarPersonaNaturalParaAtencionActionTA,
      buscarJuridica: buscarPersonaJuridicaParaAtencionActionTA,
      registrarJuridica: registrarPersonaJuridicaParaAtencionActionTA,
    },
    TRIBUTARIA: {
      buscarNatural: buscarPersonaNaturalParaAtencionActionTR,
      registrarNatural: registrarPersonaNaturalParaAtencionActionTR,
      buscarJuridica: buscarPersonaJuridicaParaAtencionActionTR,
      registrarJuridica: registrarPersonaJuridicaParaAtencionActionTR,
    },
  } as const;

  const acciones = accionesPersona[origen];

  async function buscar() {
    setError("");
    const usaDocumento = Boolean(documento.trim());

    const tieneCriteriosBusqueda =
      tipo === "NATURAL"
        ? Boolean(
            documento.trim() ||
            complemento.trim() ||
            expedido.trim() ||
            fechaNacimiento ||
            nombre.trim() ||
            apellidoPaterno.trim() ||
            apellidoMaterno.trim(),
          )
        : Boolean(documento.trim());

    if (!tieneCriteriosBusqueda) {
      const mensaje = "Ingrese al menos un criterio para realizar la búsqueda.";
      setError(mensaje);
      toast.error(mensaje);
      return;
    }

    if (
      usaDocumento &&
      (tipo === "JURIDICA" || tipoDocumento === "CI") &&
      !/^\d+$/.test(documento.trim())
    ) {
      setError("El número de CI o NIT debe contener solo dígitos.");
      return;
    }

    setCargando(true);
    limpiarResultados();

    try {
      if (tipo === "NATURAL") {
        const resultado = await acciones.buscarNatural({
          tipo_documento: usaDocumento ? tipoDocumento : undefined,
          numero_documento: usaDocumento ? documento.trim() : undefined,
          complemento: complemento.trim() || undefined,
          expedido: expedido.trim() || undefined,
          fecha_nacimiento: fechaNacimiento || undefined,
          nombres: nombre.trim() || undefined,
          apellido_paterno: apellidoPaterno.trim() || undefined,
          apellido_materno: apellidoMaterno.trim() || undefined,
        });

        if (!resultado.ok) throw new Error(resultado.mensaje);

        setNaturales(resultado.personas);

        if (resultado.personas.length === 0) {
          toast.info("Persona no encontrada", "Regístrela para continuar.");
        }
      } else {
        const resultado = await acciones.buscarJuridica(documento.trim());

        if (!resultado.ok) throw new Error(resultado.mensaje);

        setJuridica(resultado.persona);

        if (!resultado.persona) {
          toast.info(
            "Persona jurídica no encontrada",
            "Regístrela para continuar.",
          );
        }
      }

      setBusquedaRealizada(true);
    } catch (e) {
      const mensaje =
        e instanceof Error ? e.message : "No se pudo buscar la persona.";
      setError(mensaje);
      toast.error(mensaje);
    } finally {
      setCargando(false);
    }
  }

  async function registrar() {
    setError("");
    const datosNaturales = {
      tipo_documento: tipoDocumento.trim(),
      numero_documento: documento.trim(),
      complemento: complemento.trim(),
      expedido: expedido.trim(),
      nombres: nombre.trim(),
      apellido_paterno: apellidoPaterno.trim(),
      apellido_materno: apellidoMaterno.trim(),
      apellido_casada: apellidoCasada.trim(),
      fecha_nacimiento: fechaNacimiento,
      telefono: telefono.trim(),
      email: email.trim(),
      domicilio: domicilio.trim(),
    };
    const datosJuridicos = {
      nit: documento.trim(),
      razon_social: nombre.trim(),
      telefono: telefono.trim(),
      email: email.trim(),
      domicilio: domicilio.trim(),
    };
    const validacion =
      tipo === "NATURAL"
        ? personaNaturalAtencionSchema.safeParse(datosNaturales)
        : personaJuridicaSchema.safeParse(datosJuridicos);
    if (!validacion.success) {
      const errores: Record<string, string> = {};
      for (const incidencia of validacion.error.issues) {
        const campo = String(incidencia.path[0] ?? "formulario");
        if (!errores[campo]) errores[campo] = incidencia.message;
      }
      setErroresCampo(errores);
      setError("");
      return;
    }
    setErroresCampo({});
    setGuardando(true);
    setError("");
    try {
      if (tipo === "NATURAL") {
        const resultado = await acciones.registrarNatural({
          tipo_documento: tipoDocumento,
          numero_documento: documento.trim(),
          complemento: complemento.trim(),
          expedido: expedido.trim(),
          nombres: datosNaturales.nombres,
          apellido_paterno: datosNaturales.apellido_paterno || null,
          apellido_materno: datosNaturales.apellido_materno || null,
          apellido_casada: datosNaturales.apellido_casada || null,
          fecha_nacimiento: datosNaturales.fecha_nacimiento || null,
          telefono: telefono.trim() || null,
          email: email.trim() || null,
          domicilio: domicilio.trim() || null,
        });
        if (!resultado.ok) throw new Error(resultado.mensaje);
        confirmarSeleccion({
          id: resultado.id,
          tipo: "NATURAL",
          documento: `${tipoDocumento} ${documento.trim()}${complemento.trim() ? `-${complemento.trim()}` : ""}`,
          nombre: [
            nombre.trim(),
            apellidoPaterno.trim(),
            apellidoMaterno.trim(),
            apellidoCasada.trim(),
          ]
            .filter(Boolean)
            .join(" "),
        });
      } else {
        const resultado = await acciones.registrarJuridica({
          nit: datosJuridicos.nit,
          razon_social: datosJuridicos.razon_social,
          telefono: datosJuridicos.telefono || null,
          email: datosJuridicos.email || null,
          domicilio: datosJuridicos.domicilio || null,
        });
        if (!resultado.ok) throw new Error(resultado.mensaje);
        confirmarSeleccion({
          id: resultado.id,
          tipo: "JURIDICA",
          documento: `NIT ${documento.trim()}`,
          nombre: nombre.trim(),
        });
      }
    } catch (e) {
      const mensaje =
        e instanceof Error ? e.message : "No se pudo registrar la persona.";
      setError(mensaje);
      toast.error(mensaje);
    } finally {
      setGuardando(false);
    }
  }

  const hayCoincidencia =
    tipo === "NATURAL" ? naturales.length > 0 : juridica !== null;

  return (
    <Stack spacing={1.5}>
      {/* ===== FILA DE BÚSQUEDA ===== */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: soloNatural
              ? "1fr auto auto"
              : tipo === "NATURAL"
                ? "150px 1fr auto auto"
                : "150px 1fr auto",
          },
          gap: 1,
          alignItems: "start",
        }}
      >
        {!soloNatural ? (
          <TextField
            select
            label="Tipo de persona"
            value={tipo}
            onChange={(event) => {
              setTipo(event.target.value as TipoPersona);
              setDocumento("");
              setComplemento("");
              setExpedido("");
              setBusquedaAvanzada(false);
              cambiarCriterio();
            }}
            size={compact ? "small" : "medium"}
            fullWidth
          >
            <MenuItem value="NATURAL">Natural</MenuItem>
            <MenuItem value="JURIDICA">Jurídica</MenuItem>
          </TextField>
        ) : null}

        {tipo === "NATURAL" ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "110px 1fr",
                sm: "110px 1fr 110px 110px",
              },
              gap: 1,
              alignItems: "start",
            }}
          >
            <TextField
              select
              label="Documento"
              value={tipoDocumento}
              onChange={(event) => {
                const nuevoTipo = event.target.value;
                setTipoDocumento(nuevoTipo);
                if (nuevoTipo === "CI")
                  setDocumento((actual) => actual.replace(/\D/g, ""));
                cambiarCriterio();
              }}
              size={compact ? "small" : "medium"}
              fullWidth
            >
              <MenuItem value="CI">CI</MenuItem>
              <MenuItem value="PASAPORTE">Pasaporte</MenuItem>
              <MenuItem value="OTRO">Otro</MenuItem>
            </TextField>
            <TextField
              label={
                tipoDocumento === "CI" ? "Número de CI" : "Número de documento"
              }
              value={documento}
              onChange={(event) => actualizarDocumento(event.target.value)}
              size={compact ? "small" : "medium"}
              fullWidth
              slotProps={
                tipoDocumento === "CI"
                  ? { htmlInput: { inputMode: "numeric", pattern: "[0-9]*" } }
                  : undefined
              }
            />
            <TextField
              label="Complemento"
              value={complemento}
              onChange={(event) => {
                setComplemento(event.target.value);
                limpiarResultados();
              }}
              size={compact ? "small" : "medium"}
              fullWidth
            />
            <TextField
              label="Expedido / Extensión"
              value={expedido}
              onChange={(event) => {
                setExpedido(event.target.value);
                limpiarResultados();
              }}
              size={compact ? "small" : "medium"}
              fullWidth
            />
          </Box>
        ) : (
          <TextField
            label="NIT"
            value={documento}
            onChange={(event) => actualizarDocumento(event.target.value)}
            size={compact ? "small" : "medium"}
            fullWidth
            slotProps={{
              htmlInput: { inputMode: "numeric", pattern: "[0-9]*" },
            }}
          />
        )}

        <Button
          variant="contained"
          onClick={buscar}
          disabled={cargando || guardando}
          sx={{ minWidth: 110, height: alto }}
        >
          {cargando ? <CircularProgress size={20} color="inherit" /> : "Buscar"}
        </Button>

        {tipo === "NATURAL" ? (
          <Button
            variant="outlined"
            onClick={() => setBusquedaAvanzada((actual) => !actual)}
            disabled={cargando || guardando}
            sx={{ minWidth: 160, height: alto }}
          >
            {busquedaAvanzada
              ? "Ocultar búsqueda avanzada"
              : "Búsqueda avanzada"}
          </Button>
        ) : null}
      </Box>

      {/* ===== BÚSQUEDA AVANZADA (solo fecha, nombres y apellidos) ===== */}
      {busquedaAvanzada && tipo === "NATURAL" ? (
        <Paper variant="outlined" sx={{ p: 1.5 }}>
          <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>
            Búsqueda avanzada de persona natural
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "1fr 1fr",
                md: "1fr 1fr 1fr 1fr",
              },
              gap: 1.5,
              alignItems: "start",
            }}
          >
            <DateField
              label="Fecha de nacimiento"
              value={fechaNacimiento}
              onChange={(valor) => {
                setFechaNacimiento(valor);
                limpiarResultados();
              }}
              size={compact ? "small" : "medium"}
            />
            <TextField
              label="Nombres"
              value={nombre}
              onChange={(event) => {
                setNombre(event.target.value);
                limpiarResultados();
              }}
              size={compact ? "small" : "medium"}
              fullWidth
            />
            <TextField
              label="Apellido paterno"
              value={apellidoPaterno}
              onChange={(event) => {
                setApellidoPaterno(event.target.value);
                limpiarResultados();
              }}
              size={compact ? "small" : "medium"}
              fullWidth
            />
            <TextField
              label="Apellido materno"
              value={apellidoMaterno}
              onChange={(event) => {
                setApellidoMaterno(event.target.value);
                limpiarResultados();
              }}
              size={compact ? "small" : "medium"}
              fullWidth
            />
          </Box>
        </Paper>
      ) : null}

      {/* ===== RESULTADOS NATURAL ===== */}
      {tipo === "NATURAL" &&
        naturales.map((persona) => (
          <Paper key={persona.id} variant="outlined" sx={{ p: 1.5 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              sx={{
                alignItems: { sm: "center" },
                justifyContent: "space-between",
                gap: 1,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700 }}>
                  {nombreNatural(persona)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {persona.tipo_documento} {persona.numero_documento}
                  {persona.complemento ? `-${persona.complemento}` : ""} ·{" "}
                  {persona.estado}
                </Typography>
              </Box>
              <Button
                variant="outlined"
                disabled={
                  persona.estado.toUpperCase() !== "ACTIVO" ||
                  idsSeleccionados.includes(persona.id)
                }
                onClick={() => confirmarSeleccion(seleccionarNatural(persona))}
                sx={{ flexShrink: 0 }}
              >
                {idsSeleccionados.includes(persona.id)
                  ? "Ya seleccionada"
                  : persona.estado.toUpperCase() === "ACTIVO"
                    ? "Seleccionar"
                    : "Persona inactiva"}
              </Button>
            </Stack>
          </Paper>
        ))}

      {/* ===== RESULTADO JURÍDICA ===== */}
      {juridica ? (
        <Paper variant="outlined" sx={{ p: 1.5 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            sx={{
              alignItems: { sm: "center" },
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700 }}>
                {juridica.razon_social}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                NIT {juridica.nit} · {juridica.estado}
              </Typography>
            </Box>
            <Button
              variant="outlined"
              disabled={
                juridica.estado.toUpperCase() !== "ACTIVO" ||
                idsSeleccionados.includes(juridica.id)
              }
              onClick={() => confirmarSeleccion(seleccionarJuridica(juridica))}
              sx={{ flexShrink: 0 }}
            >
              {idsSeleccionados.includes(juridica.id)
                ? "Ya seleccionada"
                : juridica.estado.toUpperCase() === "ACTIVO"
                  ? "Seleccionar"
                  : "Persona inactiva"}
            </Button>
          </Stack>
        </Paper>
      ) : null}

      {/* ===== REGISTRO ===== */}
      {busquedaRealizada && !hayCoincidencia ? (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 700 }}>
            Registrar{" "}
            {tipo === "NATURAL" ? "persona natural" : "persona jurídica"}
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 1.5,
              alignItems: "start",
            }}
          >
            {tipo === "NATURAL" ? (
              <>
                <TextField
                  required
                  label="Tipo de documento"
                  value={tipoDocumento}
                  error={Boolean(erroresCampo.tipo_documento)}
                  helperText={erroresCampo.tipo_documento}
                  onChange={(event) =>
                    actualizarCampo(
                      "tipo_documento",
                      event.target.value,
                      setTipoDocumento,
                    )
                  }
                  size={compact ? "small" : "medium"}
                  fullWidth
                />
                <TextField
                  required
                  label="Número de documento"
                  value={documento}
                  error={Boolean(erroresCampo.numero_documento)}
                  helperText={erroresCampo.numero_documento}
                  onChange={(event) =>
                    actualizarCampo(
                      "numero_documento",
                      event.target.value,
                      setDocumento,
                    )
                  }
                  size={compact ? "small" : "medium"}
                  fullWidth
                />
                <TextField
                  label="Complemento"
                  value={complemento}
                  error={Boolean(erroresCampo.complemento)}
                  helperText={erroresCampo.complemento}
                  onChange={(event) =>
                    actualizarCampo(
                      "complemento",
                      event.target.value,
                      setComplemento,
                    )
                  }
                  size={compact ? "small" : "medium"}
                  fullWidth
                />
                <TextField
                  label="Expedido"
                  value={expedido}
                  error={Boolean(erroresCampo.expedido)}
                  helperText={erroresCampo.expedido}
                  onChange={(event) =>
                    actualizarCampo("expedido", event.target.value, setExpedido)
                  }
                  size={compact ? "small" : "medium"}
                  fullWidth
                />
                <TextField
                  required
                  label="Nombres"
                  value={nombre}
                  error={Boolean(erroresCampo.nombres)}
                  helperText={erroresCampo.nombres}
                  onChange={(event) =>
                    actualizarCampo("nombres", event.target.value, setNombre)
                  }
                  size={compact ? "small" : "medium"}
                  fullWidth
                />
                <TextField
                  required
                  label="Apellido paterno"
                  value={apellidoPaterno}
                  error={Boolean(erroresCampo.apellido_paterno)}
                  helperText={erroresCampo.apellido_paterno}
                  onChange={(event) =>
                    actualizarCampo(
                      "apellido_paterno",
                      event.target.value,
                      setApellidoPaterno,
                    )
                  }
                  size={compact ? "small" : "medium"}
                  fullWidth
                />
                <TextField
                  label="Apellido materno"
                  value={apellidoMaterno}
                  error={Boolean(erroresCampo.apellido_materno)}
                  helperText={erroresCampo.apellido_materno}
                  onChange={(event) =>
                    actualizarCampo(
                      "apellido_materno",
                      event.target.value,
                      setApellidoMaterno,
                    )
                  }
                  size={compact ? "small" : "medium"}
                  fullWidth
                />
                <TextField
                  label="Apellido de casada"
                  value={apellidoCasada}
                  error={Boolean(erroresCampo.apellido_casada)}
                  helperText={erroresCampo.apellido_casada}
                  onChange={(event) =>
                    actualizarCampo(
                      "apellido_casada",
                      event.target.value,
                      setApellidoCasada,
                    )
                  }
                  size={compact ? "small" : "medium"}
                  fullWidth
                />
                <DateField
                  required
                  label="Fecha de nacimiento"
                  value={fechaNacimiento}
                  error={Boolean(erroresCampo.fecha_nacimiento)}
                  helperText={erroresCampo.fecha_nacimiento}
                  onChange={(valor) =>
                    actualizarCampo(
                      "fecha_nacimiento",
                      valor,
                      setFechaNacimiento,
                    )
                  }
                  size={compact ? "small" : "medium"}
                />
              </>
            ) : (
              <>
                <TextField
                  required
                  label="NIT"
                  value={documento}
                  error={Boolean(erroresCampo.nit)}
                  helperText={erroresCampo.nit}
                  onChange={(event) =>
                    actualizarCampo("nit", event.target.value, setDocumento)
                  }
                  size={compact ? "small" : "medium"}
                  fullWidth
                />
                <TextField
                  required
                  label="Razón social"
                  value={nombre}
                  error={Boolean(erroresCampo.razon_social)}
                  helperText={erroresCampo.razon_social}
                  onChange={(event) =>
                    actualizarCampo(
                      "razon_social",
                      event.target.value,
                      setNombre,
                    )
                  }
                  size={compact ? "small" : "medium"}
                  fullWidth
                />
              </>
            )}
            <TextField
              label="Teléfono"
              value={telefono}
              error={Boolean(erroresCampo.telefono)}
              helperText={erroresCampo.telefono}
              onChange={(event) =>
                actualizarCampo("telefono", event.target.value, setTelefono)
              }
              size={compact ? "small" : "medium"}
              fullWidth
            />
            <TextField
              label="Correo"
              type="email"
              value={email}
              error={Boolean(erroresCampo.email)}
              helperText={erroresCampo.email}
              onChange={(event) =>
                actualizarCampo("email", event.target.value, setEmail)
              }
              size={compact ? "small" : "medium"}
              fullWidth
            />
            <TextField
              label="Domicilio"
              value={domicilio}
              error={Boolean(erroresCampo.domicilio)}
              helperText={erroresCampo.domicilio}
              onChange={(event) =>
                actualizarCampo("domicilio", event.target.value, setDomicilio)
              }
              size={compact ? "small" : "medium"}
              fullWidth
              multiline
              minRows={3}
              sx={{ gridColumn: { sm: "1 / -1" } }}
            />
          </Box>
          <Button
            variant="contained"
            onClick={registrar}
            disabled={guardando}
            sx={{ mt: 1.5 }}
          >
            {guardando ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              "Registrar y seleccionar"
            )}
          </Button>
        </Paper>
      ) : null}
    </Stack>
  );
}

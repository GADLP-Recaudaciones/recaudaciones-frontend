"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useToast } from "@/common/components/ToastProvider";
import { DateField } from "@/common/components/DateField";
import { UbicacionInmueblePicker } from "../UbicacionInmueblePicker";
import { useToastError } from "../../hooks/useToastError";
import { validarFormulario } from "@/features/shared/schemas/zod";
import { buscarInmueblePorNumeroAction, crearInmuebleAction, actualizarInmuebleAction } from "@/features/tributaria/inmueble/acciones";
import { inmuebleSchema } from "@/features/tributaria/inmueble/schemas/inmueble.schema";
import { buscarMueblePorNumeroAction, crearMuebleAction, actualizarMuebleAction } from "@/features/tributaria/mueble/acciones";
import { muebleSchema } from "@/features/tributaria/mueble/schemas/mueble.schema";
import type { Inmueble } from "@/features/tributaria/inmueble/tipos";
import type { Mueble } from "@/features/tributaria/mueble/tipos";
import { guardarDatosBienTransmisionAction, obtenerTransmisionAction } from "@/features/tributaria/transmision/acciones";
import type { Transmision } from "@/features/tributaria/transmision/tipos";

type ClaseBien = "INMUEBLE" | "MUEBLE";
type Valores = Record<string, string | boolean>;

function fechaHoyLocal(): string {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
}

function valoresInmueble(transmision: Transmision): Valores {
  const inmueble = transmision.inmueble_datos;
  return {
    numero_inmueble: inmueble?.numero_inmueble ?? "",
    latitud: inmueble?.latitud ?? "",
    longitud: inmueble?.longitud ?? "",
    codigo_catastral: inmueble?.codigo_catastral ?? "",
    folio_real: inmueble?.folio_real ?? "",
    direccion: inmueble?.direccion ?? "",
    superficie_transferida: inmueble?.superficie_transferida ?? "",
    localidad: inmueble?.localidad ?? "",
    zona: inmueble?.zona ?? "",
    superficie_total: inmueble?.superficie_total ?? "",
    tipo_inmueble: inmueble?.tipo_inmueble ?? "",
    valor_catastral: inmueble?.valor_catastral ?? "",
    unidad_medida: inmueble?.unidad_medida ?? "M2",
    gestion_catastro: String(inmueble?.gestion_catastro ?? new Date().getFullYear()),
  };
}

function valoresMueble(transmision: Transmision): Valores {
  const mueble = transmision.mueble_datos;
  return {
    numero_mueble: mueble?.numero_mueble ?? "",
    tipo_bien: mueble?.tipo_bien ?? "VEHICULO",
    descripcion: mueble?.descripcion ?? "",
    matricula: mueble?.matricula ?? "",
    marca: mueble?.marca ?? "",
    modelo: mueble?.modelo ?? "",
    anio: mueble?.anio == null ? "" : String(mueble.anio),
    placa: mueble?.placa ?? "",
    valor: mueble?.valor ?? "",
    detalle: mueble?.detalle ? JSON.stringify(mueble.detalle) : "",
    eslora: mueble?.eslora ?? "",
    material_construccion: mueble?.material_construccion ?? "",
    potencia_motor: mueble?.potencia_motor ?? "",
    cilindrada: mueble?.cilindrada ?? "",
    procedencia: mueble?.procedencia ?? "",
  };
}

const INMUEBLE_CAMPOS = [
  { name: "numero_inmueble", label: "Número de inmueble", required: true, max: 50 },
  { name: "direccion", label: "Dirección del inmueble", required: true, full: true, max: 250 },
  { name: "codigo_catastral", label: "Código catastral", max: 50 },
  { name: "folio_real", label: "Folio real", max: 80 },
  { name: "localidad", label: "Localidad", max: 150 },
  { name: "zona", label: "Zona", max: 120 },
  { name: "superficie_total", label: "Superficie total (m²)", required: true, type: "number" },
  { name: "superficie_transferida", label: "Superficie transferida (m²)", type: "number" },
  { name: "tipo_inmueble", label: "Tipo de inmueble", max: 80 },
  { name: "valor_catastral", label: "Valor catastral (Bs.)", type: "number" },
  { name: "unidad_medida", label: "Unidad de medida", max: 30 },
  { name: "gestion_catastro", label: "Gestión de catastro", required: true, type: "number" },
] as const;

const MUEBLE_CAMPOS = [
  { name: "numero_mueble", label: "Número de mueble", required: true, max: 50 },
  { name: "tipo_bien", label: "Tipo de bien", required: true, select: true },
  { name: "descripcion", label: "Descripción del bien", required: true, full: true, max: 250 },
  { name: "matricula", label: "Matrícula", max: 50 },
  { name: "placa", label: "Placa", max: 20 },
  { name: "marca", label: "Marca", max: 80 },
  { name: "modelo", label: "Modelo", max: 80 },
  { name: "anio", label: "Año", type: "number" },
  { name: "valor", label: "Valor (Bs.)", type: "number" },
] as const;

export function BienTransmisionStep({
  transmisionId,
  onGuardadoChange,
}: {
  transmisionId: string;
  onGuardadoChange: (guardado: boolean) => void;
}) {
  const toast = useToast();
  const [claseBien, setClaseBien] = useState<ClaseBien>("INMUEBLE");
  const [inmuebleId, setInmuebleId] = useState<string | null>(null);
  const [muebleId, setMuebleId] = useState<string | null>(null);
  const [numeroBusqueda, setNumeroBusqueda] = useState("");
  const [buscandoBien, setBuscandoBien] = useState(false);
  const [busquedaRealizada, setBusquedaRealizada] = useState(false);
  const [bienEncontrado, setBienEncontrado] = useState<Inmueble | Mueble | null>(null);
  const [valoresPorClase, setValoresPorClase] = useState<Record<ClaseBien, Valores>>({
    INMUEBLE: valoresInmueble({} as Transmision),
    MUEBLE: valoresMueble({} as Transmision),
  });
  const [fechaHecho, setFechaHecho] = useState("");
  const [fechaLiquidacion, setFechaLiquidacion] = useState(fechaHoyLocal);
  const [baseDocumental, setBaseDocumental] = useState("");
  const [baseDeclarada, setBaseDeclarada] = useState("");
  const [superficieTransmitida, setSuperficieTransmitida] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  useToastError(error);

  useEffect(() => {
    let vigente = true;
    void obtenerTransmisionAction(transmisionId).then((resultado) => {
      if (!vigente) return;
      if (!resultado.ok) {
        setError(resultado.mensaje);
        setCargando(false);
        return;
      }
      const transmision = resultado.transmision;
      const tieneInmueble = Boolean(transmision.inmueble_id);
      setClaseBien(tieneInmueble || !transmision.mueble_id ? "INMUEBLE" : "MUEBLE");
      setInmuebleId(transmision.inmueble_id);
      setMuebleId(transmision.mueble_id);
      setValoresPorClase({
        INMUEBLE: valoresInmueble(transmision),
        MUEBLE: valoresMueble(transmision),
      });
      setFechaHecho(transmision.fecha_hecho_generador?.slice(0, 10) ?? "");
      setFechaLiquidacion(transmision.fecha_liquidacion?.slice(0, 10) ?? fechaHoyLocal());
      setBaseDocumental(transmision.base_imponible_doc ?? "");
      setBaseDeclarada(transmision.base_imponible_dec ?? "");
      setSuperficieTransmitida(transmision.superficie_trans ?? "");
      setObservaciones(transmision.observaciones ?? "");
      const yaRegistrado = Boolean(
        (tieneInmueble || transmision.mueble_id) &&
        transmision.fecha_hecho_generador &&
        transmision.base_imponible_doc,
      );
      onGuardadoChange(yaRegistrado);
      setCargando(false);
    }).catch(() => {
      if (!vigente) return;
      setError("No se pudieron cargar los datos del bien y la transmisión.");
      setCargando(false);
    });
    return () => { vigente = false; };
  }, [onGuardadoChange, transmisionId]);

  const valores = valoresPorClase[claseBien];
  const bienIdActual = claseBien === "INMUEBLE" ? inmuebleId : muebleId;

  function cambiarValor(nombre: string, valor: string) {
    setValoresPorClase((actuales) => ({
      ...actuales,
      [claseBien]: { ...actuales[claseBien], [nombre]: valor },
    }));
    setErrores((actuales) => {
      if (!actuales[nombre]) return actuales;
      const siguientes = { ...actuales };
      delete siguientes[nombre];
      return siguientes;
    });
    onGuardadoChange(false);
  }

  function cambiarClaseBien(valor: ClaseBien) {
    setClaseBien(valor);
    const valoresActuales = valoresPorClase[valor];
    setNumeroBusqueda(String(valoresActuales[valor === "INMUEBLE" ? "numero_inmueble" : "numero_mueble"] ?? ""));
    setBusquedaRealizada(false);
    setBienEncontrado(null);
    setErrores({});
    setError("");
    onGuardadoChange(false);
  }

  function reiniciarBusqueda() {
    setNumeroBusqueda("");
    setBusquedaRealizada(false);
    setBienEncontrado(null);
    if (claseBien === "INMUEBLE") {
      setInmuebleId(null);
      setValoresPorClase((actuales) => ({ ...actuales, INMUEBLE: valoresInmueble({} as Transmision) }));
    } else {
      setMuebleId(null);
      setValoresPorClase((actuales) => ({ ...actuales, MUEBLE: valoresMueble({} as Transmision) }));
    }
    onGuardadoChange(false);
  }

  function cambiarNumeroBusqueda(numero: string) {
    if (busquedaRealizada && numero !== numeroBusqueda) {
      setValoresPorClase((actuales) => ({
        ...actuales,
        [claseBien]: claseBien === "INMUEBLE"
          ? valoresInmueble({} as Transmision)
          : valoresMueble({} as Transmision),
      }));
    }
    setNumeroBusqueda(numero);
    setBusquedaRealizada(false);
    setBienEncontrado(null);
    setErrores({});
  }

  async function buscarBien() {
    const numero = numeroBusqueda.trim();
    if (!numero) {
      setErrores({ numero: `Ingrese el número de ${claseBien === "INMUEBLE" ? "inmueble" : "mueble"}.` });
      return;
    }
    setBuscandoBien(true);
    setError("");
    setErrores({});
    if (claseBien === "INMUEBLE") {
      const resultado = await buscarInmueblePorNumeroAction(numero);
      setBuscandoBien(false);
      if (!resultado.ok) { setError(resultado.mensaje); return; }
      setBusquedaRealizada(true);
      setBienEncontrado(resultado.inmueble);
      if (resultado.inmueble) {
        const registro = resultado.inmueble;
        setValoresPorClase((actuales) => ({ ...actuales, INMUEBLE: {
          numero_inmueble: registro.numero_inmueble,
          codigo_catastral: registro.codigo_catastral ?? "", folio_real: registro.folio_real ?? "",
          direccion: registro.direccion, superficie_transferida: registro.superficie_transferida ?? "",
          localidad: registro.localidad ?? "", zona: registro.zona ?? "", superficie_total: registro.superficie_total,
          tipo_inmueble: registro.tipo_inmueble ?? "", valor_catastral: registro.valor_catastral ?? "",
          unidad_medida: registro.unidad_medida ?? "M2", gestion_catastro: String(registro.gestion_catastro),
        } }));
      } else {
        setValoresPorClase((actuales) => ({ ...actuales, INMUEBLE: { ...actuales.INMUEBLE, numero_inmueble: numero } }));
        toast.info("Inmueble no encontrado", "Complete los datos para registrarlo.");
      }
    } else {
      const resultado = await buscarMueblePorNumeroAction(numero);
      setBuscandoBien(false);
      if (!resultado.ok) { setError(resultado.mensaje); return; }
      setBusquedaRealizada(true);
      setBienEncontrado(resultado.mueble);
      if (resultado.mueble) {
        const registro = resultado.mueble;
        setValoresPorClase((actuales) => ({ ...actuales, MUEBLE: {
          ...actuales.MUEBLE, numero_mueble: registro.numero_mueble, tipo_bien: registro.tipo_bien,
          descripcion: registro.descripcion, matricula: registro.matricula ?? "", marca: registro.marca ?? "",
          modelo: registro.modelo ?? "", anio: registro.anio == null ? "" : String(registro.anio),
          placa: registro.placa ?? "", valor: registro.valor ?? "",
          detalle: registro.detalle ? JSON.stringify(registro.detalle) : "",
          eslora: registro.eslora ?? "", material_construccion: registro.material_construccion ?? "",
          potencia_motor: registro.potencia_motor ?? "", cilindrada: registro.cilindrada ?? "",
          procedencia: registro.procedencia ?? "",
        } }));
      } else {
        setValoresPorClase((actuales) => ({ ...actuales, MUEBLE: { ...actuales.MUEBLE, numero_mueble: numero } }));
        toast.info("Mueble no encontrado", "Complete los datos para registrarlo.");
      }
    }
  }

  function seleccionarBienEncontrado() {
    if (claseBien === "INMUEBLE" && bienEncontrado && "numero_inmueble" in bienEncontrado) {
      setInmuebleId(bienEncontrado.id);
    } else if (claseBien === "MUEBLE" && bienEncontrado && "numero_mueble" in bienEncontrado) {
      setMuebleId(bienEncontrado.id);
    }
    onGuardadoChange(false);
    toast.success("Bien seleccionado", "Se asociará al trámite al guardar los datos de transmisión.");
  }

  async function guardar() {
    setError("");
    setErrores({});
    if (bienEncontrado && !bienIdActual) {
      setError("Seleccione el bien encontrado antes de guardar la transmisión.");
      return;
    }
    if (!bienIdActual && !busquedaRealizada) {
      setError(`Busque primero el ${claseBien === "INMUEBLE" ? "inmueble" : "mueble"} por su número.`);
      return;
    }
    if (!fechaHecho || !baseDocumental.trim()) {
      const requeridos = {
        ...(!fechaHecho ? { fecha_hecho_generador: "Ingrese la fecha del hecho generador." } : {}),
        ...(!baseDocumental.trim() ? { base_imponible_doc: "Ingrese la base documental." } : {}),
      };
      setErrores(requeridos);
      setError("Complete los datos obligatorios de la transmisión.");
      return;
    }
    if (claseBien === "INMUEBLE" && !inmuebleId && (!String(valores.latitud ?? "").trim() || !String(valores.longitud ?? "").trim())) {
      setErrores({ latitud: "Marque la ubicación del inmueble en el mapa." });
      setError("Seleccione la georreferenciación del inmueble antes de registrarlo.");
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(baseDocumental.trim())) {
      setErrores({ base_imponible_doc: "Ingrese un monto válido con hasta 2 decimales." });
      return;
    }

    const schema = claseBien === "INMUEBLE" ? inmuebleSchema : muebleSchema;
    const validacion = validarFormulario(schema, valores);
    if (!validacion.ok) {
      setErrores(validacion.errores);
      setError(validacion.mensaje);
      return;
    }

    setGuardando(true);
    let bienId: string | null = claseBien === "INMUEBLE" ? inmuebleId : muebleId;
    let errorBien = "";
    let erroresBien: Record<string, string> | undefined;
    if (claseBien === "INMUEBLE") {
      if (bienId) {
        const resultado = await actualizarInmuebleAction(bienId, valores);
        if (!resultado.ok) {
          errorBien = resultado.mensaje;
          erroresBien = resultado.errores;
        }
      } else {
        const resultado = await crearInmuebleAction(valores);
        if (!resultado.ok) {
          errorBien = resultado.mensaje;
          erroresBien = resultado.errores;
        } else {
          bienId = resultado.id;
          setInmuebleId(bienId);
        }
      }
    } else if (bienId) {
      const resultado = await actualizarMuebleAction(bienId, valores);
      if (!resultado.ok) {
        errorBien = resultado.mensaje;
        erroresBien = resultado.errores;
      }
    } else {
      const resultado = await crearMuebleAction(valores);
      if (!resultado.ok) {
        errorBien = resultado.mensaje;
        erroresBien = resultado.errores;
      } else {
        bienId = resultado.id;
        setMuebleId(bienId);
      }
    }

    if (errorBien) {
      setGuardando(false);
      setError(errorBien);
      if (erroresBien) setErrores(erroresBien);
      return;
    }
    if (!bienId) {
      setGuardando(false);
      setError("No se obtuvo el identificador del bien registrado.");
      return;
    }

    const resultadoTransmision = await guardarDatosBienTransmisionAction(transmisionId, {
      inmueble_id: claseBien === "INMUEBLE" ? bienId : null,
      mueble_id: claseBien === "MUEBLE" ? bienId : null,
      fecha_hecho_generador: fechaHecho,
      fecha_liquidacion: fechaLiquidacion || null,
      superficie_trans: superficieTransmitida || null,
      base_imponible_doc: baseDocumental.trim(),
      base_imponible_dec: baseDeclarada.trim() || null,
      observaciones: observaciones.trim() || null,
    });
    setGuardando(false);
    if (!resultadoTransmision.ok) {
      if (claseBien === "INMUEBLE") setInmuebleId(bienId);
      else setMuebleId(bienId);
      setError(`El bien se guardó, pero no se pudieron asociar los datos a la liquidación: ${resultadoTransmision.mensaje}`);
      return;
    }

    if (claseBien === "INMUEBLE") {
      setInmuebleId(bienId);
    } else {
      setMuebleId(bienId);
    }
    onGuardadoChange(true);
    toast.success("Bien y datos de transmisión guardados", "La información quedó registrada en el catálogo de bienes y en la liquidación.");
  }

  const campos = claseBien === "INMUEBLE" ? INMUEBLE_CAMPOS : MUEBLE_CAMPOS;
  const latitudSeleccionada = String(valores.latitud ?? "").trim() ? Number(valores.latitud) : null;
  const longitudSeleccionada = String(valores.longitud ?? "").trim() ? Number(valores.longitud) : null;

  if (cargando) {
    return <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}><Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}><CircularProgress size={20} /><Typography>Cargando datos guardados…</Typography></Stack></Paper>;
  }

  return (
    <Stack spacing={2}>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2, alignItems: { sm: "center" } }}>
          <Chip label="1" color="primary" size="small" />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Buscar o registrar el bien</Typography>
            <Typography variant="body2" color="text.secondary">Primero busque el número en el catálogo. Si no existe, podrá registrar sus datos aquí.</Typography>
          </Box>
        </Stack>
        <Stack spacing={2}>
          <TextField select label="Clase de bien" required value={claseBien} onChange={(event) => cambiarClaseBien(event.target.value as ClaseBien)} sx={{ maxWidth: { sm: 420 } }}>
            <MenuItem value="INMUEBLE">Inmueble</MenuItem>
            <MenuItem value="MUEBLE">Mueble u otro bien</MenuItem>
          </TextField>

          {bienIdActual ? (
            <Paper variant="outlined" sx={{ p: 2, borderColor: "success.main", bgcolor: "action.hover", borderRadius: 2 }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ justifyContent: "space-between", alignItems: { sm: "center" } }}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
                  <Chip color="success" size="small" label="Seleccionado" />
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>
                      {claseBien === "INMUEBLE" ? `Inmueble ${String(valores.numero_inmueble ?? "")}` : `Mueble ${String(valores.numero_mueble ?? "")}`}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">{String(valores.direccion ?? valores.descripcion ?? "Bien asociado al trámite")}</Typography>
                  </Box>
                </Stack>
                <Button color="primary" size="small" onClick={reiniciarBusqueda}>Cambiar bien</Button>
              </Stack>
            </Paper>
          ) : (
            <>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "minmax(240px, 1fr) auto" }, gap: 1.5, alignItems: "start", p: { xs: 0, sm: 2 }, border: { sm: 1 }, borderColor: { sm: "divider" }, borderRadius: 2, bgcolor: { sm: "action.hover" } }}>
                <TextField
                  label={claseBien === "INMUEBLE" ? "Buscar por número de inmueble" : "Buscar por número de mueble"}
                  value={numeroBusqueda}
                  onChange={(event) => cambiarNumeroBusqueda(event.target.value)}
                  onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void buscarBien(); } }}
                  error={Boolean(errores.numero)}
                  helperText={errores.numero ?? "Ingrese el número con el que está registrado el bien."}
                  slotProps={{ htmlInput: { maxLength: 50 } }}
                />
                <Button variant="contained" onClick={() => void buscarBien()} disabled={buscandoBien || !numeroBusqueda.trim()} sx={{ minHeight: 56 }} startIcon={buscandoBien ? <CircularProgress size={16} color="inherit" /> : undefined}>
                  {buscandoBien ? "Buscando…" : "Buscar bien"}
                </Button>
              </Box>

              {bienEncontrado ? (
                <Paper variant="outlined" sx={{ p: 2, borderColor: "primary.main", borderRadius: 2 }}>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
                      <Chip size="small" color="primary" variant="outlined" label="Coincidencia encontrada" />
                      <Box>
                        <Typography sx={{ fontWeight: 700 }}>{claseBien === "INMUEBLE" ? (bienEncontrado as Inmueble).numero_inmueble : (bienEncontrado as Mueble).numero_mueble}</Typography>
                        <Typography variant="body2">{claseBien === "INMUEBLE" ? (bienEncontrado as Inmueble).direccion : (bienEncontrado as Mueble).descripcion}</Typography>
                        <Typography variant="caption" color="text.secondary">{claseBien === "INMUEBLE" ? `Código catastral: ${(bienEncontrado as Inmueble).codigo_catastral || "No registrado"}` : `${(bienEncontrado as Mueble).tipo_bien} · Placa: ${(bienEncontrado as Mueble).placa || "No registrada"}`}</Typography>
                      </Box>
                    </Stack>
                    <Button variant="contained" onClick={seleccionarBienEncontrado}>Usar este bien</Button>
                  </Stack>
                </Paper>
              ) : null}

              {busquedaRealizada && !bienEncontrado ? (
                <Paper variant="outlined" sx={{ p: { xs: 1.5, md: 2 }, borderRadius: 2 }}>
                  <Alert severity="info" sx={{ mb: 2 }}>No encontramos un bien con el número <strong>{numeroBusqueda.trim()}</strong>. Complete sus datos para registrarlo y asociarlo a la transmisión.</Alert>
                  <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>Datos del {claseBien === "INMUEBLE" ? "inmueble" : "mueble"}</Typography>
                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                    {campos.map((campo) => (
                      <TextField
                        key={campo.name}
                        select={"select" in campo && campo.select}
                        label={campo.label}
                        required={"required" in campo && campo.required}
                        type={"type" in campo ? campo.type : "text"}
                        value={String(valores[campo.name] ?? "")}
                        onChange={(event) => cambiarValor(campo.name, event.target.value)}
                        error={Boolean(errores[campo.name])}
                        helperText={errores[campo.name] ?? ("max" in campo ? `Máx. ${campo.max} caracteres` : undefined)}
                        multiline={campo.name === "descripcion"}
                        minRows={campo.name === "descripcion" ? 2 : undefined}
                        sx={{ gridColumn: { sm: "full" in campo && campo.full ? "1 / -1" : "auto" } }}
                        slotProps={{ htmlInput: { ...( "max" in campo ? { maxLength: campo.max } : {}), ...(campo.name === "anio" ? { min: 1900, max: 2100 } : {}) } }}
                      >
                        {campo.name === "tipo_bien" ? ["VEHICULO", "MAQUINARIA", "EQUIPO", "ELECTRODOMESTICO", "MOBILIARIO", "OTRO"].map((tipo) => <MenuItem key={tipo} value={tipo}>{tipo}</MenuItem>) : null}
                      </TextField>
                    ))}
                  </Box>
                  {claseBien === "INMUEBLE" ? (
                    <Box sx={{ mt: 2 }}>
                      <UbicacionInmueblePicker
                        latitud={latitudSeleccionada !== null && Number.isFinite(latitudSeleccionada) ? latitudSeleccionada : null}
                        longitud={longitudSeleccionada !== null && Number.isFinite(longitudSeleccionada) ? longitudSeleccionada : null}
                        onChange={(latitud, longitud, direccion) => {
                          setValoresPorClase((actuales) => {
                            const inmuebleActual = actuales.INMUEBLE;
                            return { ...actuales, INMUEBLE: {
                              ...inmuebleActual,
                              latitud: latitud.toFixed(7),
                              longitud: longitud.toFixed(7),
                              ...(direccion && !String(inmuebleActual.direccion ?? "").trim() ? { direccion } : {}),
                            } };
                          });
                          setErrores((actuales) => {
                            const siguientes = { ...actuales };
                            delete siguientes.latitud;
                            return siguientes;
                          });
                          onGuardadoChange(false);
                        }}
                      />
                      {errores.latitud ? <Typography color="error" variant="caption" sx={{ display: "block", mt: 0.75 }}>{errores.latitud}</Typography> : null}
                    </Box>
                  ) : null}
                </Paper>
              ) : null}
            </>
          )}
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2, alignItems: { sm: "center" } }}>
          <Chip label="2" color="primary" size="small" />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Datos de la transmisión</Typography>
            <Typography variant="body2" color="text.secondary">Registre la fecha del hecho y los valores que respaldan el cálculo tributario.</Typography>
          </Box>
        </Stack>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
          <Paper variant="outlined" sx={{ p: { xs: 1.5, md: 2 }, borderRadius: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>Fechas</Typography>
            <Stack spacing={2}>
              <DateField label="Fecha del hecho generador" required value={fechaHecho} onChange={(valor) => { setFechaHecho(valor); onGuardadoChange(false); }} error={Boolean(errores.fecha_hecho_generador)} helperText={errores.fecha_hecho_generador} />
              <DateField label="Fecha de liquidación" value={fechaLiquidacion} onChange={(valor) => { setFechaLiquidacion(valor); onGuardadoChange(false); }} />
            </Stack>
          </Paper>
          <Paper variant="outlined" sx={{ p: { xs: 1.5, md: 2 }, borderRadius: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700 }}>Bases y características</Typography>
            <Stack spacing={2}>
              <TextField label="Base documental (Bs.)" type="number" required value={baseDocumental} onChange={(event) => { setBaseDocumental(event.target.value); onGuardadoChange(false); }} error={Boolean(errores.base_imponible_doc)} helperText={errores.base_imponible_doc ?? "Monto que figura en el documento de transferencia."} slotProps={{ htmlInput: { min: 0, step: "0.01" } }} />
              <TextField label="Base declarada (Bs.)" type="number" value={baseDeclarada} onChange={(event) => { setBaseDeclarada(event.target.value); onGuardadoChange(false); }} helperText="Valor declarado por las partes, si corresponde." slotProps={{ htmlInput: { min: 0, step: "0.01" } }} />
              <TextField label="Superficie transmitida (m²)" type="number" value={superficieTransmitida} onChange={(event) => { setSuperficieTransmitida(event.target.value); onGuardadoChange(false); }} helperText="Complete este dato si la transmisión es parcial." slotProps={{ htmlInput: { min: 0, step: "0.01" } }} />
            </Stack>
          </Paper>
          <TextField label="Observaciones" multiline minRows={2} value={observaciones} onChange={(event) => { setObservaciones(event.target.value); onGuardadoChange(false); }} sx={{ gridColumn: { md: "1 / -1" } }} />
        </Box>
        <Stack direction="row" sx={{ mt: 2, justifyContent: "flex-end" }}>
          <Button variant="contained" onClick={() => void guardar()} disabled={guardando || (!bienIdActual && !busquedaRealizada) || Boolean(bienEncontrado && !bienIdActual)} startIcon={guardando ? <CircularProgress size={16} color="inherit" /> : undefined}>
            {guardando ? "Guardando…" : bienIdActual ? "Guardar bien y transmisión" : busquedaRealizada ? "Registrar bien y transmisión" : "Busque el bien para continuar"}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
}

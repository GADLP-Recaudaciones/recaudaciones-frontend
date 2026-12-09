"use client";

import { useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Grid, MenuItem, TextField, Typography } from "@mui/material";
import { FormModal } from "@/common/components/FormModal";
import { LoadingButton } from "@/common/components/LoadingButton";
import { UbicacionInmueblePicker } from "@/features/tributaria/atencion/components/UbicacionInmueblePicker";
import { validarFormulario } from "@/features/shared/schemas/zod";
import { inmuebleSchema, nuevoInmuebleSchema } from "../schemas/inmueble.schema";
import type { Inmueble } from "../tipos";
import type { Municipio, ProvinciaMunicipioOpcion } from "@/features/catalogos/municipios/tipos";
import { listarMunicipiosInmuebleAction, listarProvinciasInmuebleAction } from "../acciones";

export interface InmuebleFormProps {
  abierto: boolean;
  fila: Inmueble | null;
  guardando: boolean;
  error: string | null;
  erroresServidor?: Record<string, string>;
  onCerrar: () => void;
  onGuardar: (valores: Record<string, string | boolean>) => Promise<void>;
}

const VACIO = {
  numero_inmueble: "",
  provincia_id: "",
  municipio_id: "",
  latitud: "",
  longitud: "",
  codigo_catastral: "",
  folio_real: "",
  direccion: "",
  superficie_transferida: "",
  localidad: "",
  zona: "",
  superficie_total: "",
  tipo_inmueble: "",
  valor_catastral: "",
  unidad_medida: "M2",
  gestion_catastro: String(new Date().getFullYear()),
};

export function InmuebleForm({
  abierto,
  fila,
  guardando,
  error,
  erroresServidor,
  onCerrar,
  onGuardar,
}: InmuebleFormProps) {
  const [valores, setValores] = useState<Record<string, string | boolean>>(VACIO);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [provincias, setProvincias] = useState<ProvinciaMunicipioOpcion[]>([]);
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [cargandoProvincias, setCargandoProvincias] = useState(false);
  const [cargandoMunicipios, setCargandoMunicipios] = useState(false);
  const formId = "form-inmueble";

  useEffect(() => {
    if (!abierto) return;
    let vigente = true;
    setValores(fila
      ? {
          numero_inmueble: fila.numero_inmueble,
          provincia_id: fila.provincia_id ?? "",
          municipio_id: fila.municipio_id ?? "",
          latitud: fila.latitud ?? "",
          longitud: fila.longitud ?? "",
          codigo_catastral: fila.codigo_catastral ?? "",
          folio_real: fila.folio_real ?? "",
          direccion: fila.direccion,
          superficie_transferida: fila.superficie_transferida ?? "",
          localidad: fila.localidad ?? "",
          zona: fila.zona ?? "",
          superficie_total: fila.superficie_total,
          tipo_inmueble: fila.tipo_inmueble ?? "",
          valor_catastral: fila.valor_catastral ?? "",
          unidad_medida: fila.unidad_medida ?? "M2",
          gestion_catastro: String(fila.gestion_catastro),
        }
      : { ...VACIO });
    setErrores({});
    setMunicipios([]);
    setCargandoProvincias(true);
    void (async () => {
      const opciones = await listarProvinciasInmuebleAction();
      if (!vigente) return;
      setProvincias(opciones);
      setCargandoProvincias(false);
      if (fila?.provincia_id) {
        setCargandoMunicipios(true);
        const opcionesMunicipio = await listarMunicipiosInmuebleAction(fila.provincia_id);
        if (!vigente) return;
        setMunicipios(opcionesMunicipio);
        setCargandoMunicipios(false);
      }
    })();
    return () => { vigente = false; };
  }, [abierto, fila]);

  const cambiar = (nombre: string, valor: string | boolean) => {
    setValores((actuales) => ({ ...actuales, [nombre]: valor }));
    setErrores((actuales) => {
      if (!actuales[nombre]) return actuales;
      const siguientes = { ...actuales };
      delete siguientes[nombre];
      return siguientes;
    });
  };

  const seleccionarProvincia = async (provinciaId: string) => {
    cambiar("provincia_id", provinciaId);
    cambiar("municipio_id", "");
    cambiar("latitud", "");
    cambiar("longitud", "");
    setMunicipios([]);
    if (!provinciaId) return;
    setCargandoMunicipios(true);
    const opciones = await listarMunicipiosInmuebleAction(provinciaId);
    setMunicipios(opciones);
    setCargandoMunicipios(false);
  };

  const seleccionarMunicipio = (municipioId: string) => {
    cambiar("municipio_id", municipioId);
    const municipio = municipios.find((opcion) => opcion.id === municipioId);
    if (!municipio?.coordenadas) return;
    setValores((actuales) => ({
      ...actuales,
      latitud: String(municipio.coordenadas?.lat ?? ""),
      longitud: String(municipio.coordenadas?.lng ?? ""),
    }));
  };

  const campos: Array<{
    nombre: keyof typeof VACIO;
    etiqueta: string;
    requerido?: boolean;
    tipo?: string;
    maxLength?: number;
    ayuda?: string;
  }> = [
    { nombre: "numero_inmueble", etiqueta: "Número de inmueble", requerido: true, maxLength: 50 },
    { nombre: "gestion_catastro", etiqueta: "Gestión de catastro", requerido: true, tipo: "number" },
    { nombre: "codigo_catastral", etiqueta: "Código catastral", maxLength: 50 },
    { nombre: "folio_real", etiqueta: "Folio real", maxLength: 80 },
    { nombre: "direccion", etiqueta: "Dirección", requerido: true, maxLength: 250 },
    { nombre: "localidad", etiqueta: "Localidad", maxLength: 150 },
    { nombre: "zona", etiqueta: "Zona", maxLength: 120 },
    { nombre: "superficie_total", etiqueta: "Superficie total", requerido: true, ayuda: "Hasta 2 decimales" },
    { nombre: "superficie_transferida", etiqueta: "Superficie transferida", ayuda: "Hasta 2 decimales" },
    { nombre: "tipo_inmueble", etiqueta: "Tipo de inmueble", maxLength: 80 },
    { nombre: "valor_catastral", etiqueta: "Valor catastral (Bs.)", ayuda: "Hasta 2 decimales" },
    { nombre: "unidad_medida", etiqueta: "Unidad de medida", maxLength: 30 },
  ];

  return (
    <FormModal
      open={abierto}
      title={fila ? "Editar inmueble" : "Nuevo inmueble"}
      onClose={onCerrar}
      maxWidth="md"
      actions={
        <>
          <Button onClick={onCerrar} color="inherit" disabled={guardando}>Cancelar</Button>
          <LoadingButton type="submit" form={formId} formNoValidate variant="contained" loading={guardando}>
            {fila ? "Guardar cambios" : "Registrar"}
          </LoadingButton>
        </>
      }
    >
      <Box
        id={formId}
        component="form"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          const esquema = fila ? inmuebleSchema : nuevoInmuebleSchema;
          const validacion = validarFormulario(esquema, valores);
          if (!validacion.ok) {
            setErrores(validacion.errores);
            return;
          }
          setErrores({});
          await onGuardar(valores);
        }}
      >
        {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
        {!fila ? (
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 700 }}>Ubicación administrativa</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select fullWidth size="small" label="Provincia" required
                  value={String(valores.provincia_id ?? "")}
                  onChange={(event) => void seleccionarProvincia(event.target.value)}
                  error={Boolean(errores.provincia_id)}
                  helperText={errores.provincia_id ?? (cargandoProvincias ? "Cargando provincias…" : "Seleccione primero la provincia.")}
                  disabled={cargandoProvincias || guardando}
                  slotProps={{ input: { endAdornment: cargandoProvincias ? <CircularProgress size={18} /> : undefined } }}
                >
                  {provincias.map((provincia) => (
                    <MenuItem key={provincia.id} value={provincia.id}>{provincia.nombre} · {provincia.departamento_nombre}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select fullWidth size="small" label="Municipio" required
                  value={String(valores.municipio_id ?? "")}
                  onChange={(event) => seleccionarMunicipio(event.target.value)}
                  error={Boolean(errores.municipio_id)}
                  helperText={errores.municipio_id ?? (cargandoMunicipios ? "Cargando municipios…" : "Al seleccionar el municipio, el mapa usará sus coordenadas como base.")}
                  disabled={!valores.provincia_id || cargandoMunicipios || guardando}
                  slotProps={{ input: { endAdornment: cargandoMunicipios ? <CircularProgress size={18} /> : undefined } }}
                >
                  {municipios.map((municipio) => (
                    <MenuItem key={municipio.id} value={municipio.id}>{municipio.nombre} · {municipio.codigo_municipio}</MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>
          </Box>
        ) : null}
        <Grid container spacing={2}>
          {campos.map((campo) => (
            <Grid key={campo.nombre} size={{ xs: 12, sm: campo.nombre === "direccion" ? 12 : 6 }}>
              <TextField
                fullWidth
                size="small"
                label={campo.etiqueta}
                required={campo.requerido}
                type={campo.tipo ?? "text"}
                value={valores[campo.nombre]}
                onChange={(event) => cambiar(campo.nombre, event.target.value)}
                error={Boolean(errores[campo.nombre] ?? erroresServidor?.[campo.nombre])}
                helperText={errores[campo.nombre] ?? erroresServidor?.[campo.nombre] ?? campo.ayuda}
                slotProps={{ htmlInput: {
                  ...(campo.maxLength ? { maxLength: campo.maxLength } : {}),
                  ...(campo.tipo === "number" ? { min: 1900, max: 9999 } : {}),
                  ...(["superficie_total", "superficie_transferida", "valor_catastral"].includes(campo.nombre) ? { inputMode: "decimal" } : {}),
                } }}
              />
            </Grid>
          ))}
        </Grid>
        <Box sx={{ mt: 2 }}>
          <UbicacionInmueblePicker
            latitud={String(valores.latitud ?? "").trim() ? Number(valores.latitud) : null}
            longitud={String(valores.longitud ?? "").trim() ? Number(valores.longitud) : null}
            onChange={(latitud, longitud, direccion) => {
              setValores((actuales) => ({
                ...actuales,
                latitud: latitud.toFixed(7),
                longitud: longitud.toFixed(7),
                ...(direccion && !String(actuales.direccion ?? "").trim() ? { direccion } : {}),
              }));
            }}
          />
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth size="small" label="Latitud" value={valores.latitud} slotProps={{ htmlInput: { readOnly: true } }} helperText="Se actualiza al marcar el punto en el mapa." />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth size="small" label="Longitud" value={valores.longitud} slotProps={{ htmlInput: { readOnly: true } }} helperText="Se actualiza al marcar el punto en el mapa." />
            </Grid>
          </Grid>
        </Box>
      </Box>
    </FormModal>
  );
}

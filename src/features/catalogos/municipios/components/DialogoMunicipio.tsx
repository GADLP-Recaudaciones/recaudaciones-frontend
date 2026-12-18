"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { FormModal } from "@/common/components/FormModal";
import { LoadingButton } from "@/common/components/LoadingButton";
import { searchAddress, type GeoResult } from "@/common/lib/nominatim";
import type { Municipio, ProvinciaMunicipioOpcion } from "../tipos";
import { obtenerSiguienteCodigoMunicipioAction } from "../acciones";
import { municipioSchema } from "../schemas/municipio.schema";

const LocationPickerMap = dynamic(
  () => import("@/features/tributaria/atencion/components/map/LocationPickerMap"),
  {
    ssr: false,
    loading: () => (
      <Box sx={{ height: 320, borderRadius: 2, bgcolor: "action.hover", display: "grid", placeItems: "center" }}>
        <CircularProgress size={24} />
      </Box>
    ),
  },
);

export interface ValoresMunicipio {
  codigo_municipio: string;
  provincia_id: string;
  nombre: string;
  lat: number | null;
  lng: number | null;
}

const VACIO: ValoresMunicipio = {
  codigo_municipio: "",
  provincia_id: "",
  nombre: "",
  lat: null,
  lng: null,
};

export function DialogoMunicipio({
  abierto,
  fila,
  provincias,
  guardando,
  error,
  onCerrar,
  onGuardar,
}: {
  abierto: boolean;
  fila: Municipio | null;
  provincias: ProvinciaMunicipioOpcion[];
  guardando: boolean;
  error: string | null;
  onCerrar: () => void;
  onGuardar: (valores: ValoresMunicipio) => Promise<void>;
}) {
  const [valores, setValores] = useState<ValoresMunicipio>(VACIO);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [codigoCargando, setCodigoCargando] = useState(false);

  const [mapaBase, setMapaBase] = useState<"calles" | "satelite">("calles");
  const [busquedaMapa, setBusquedaMapa] = useState("");
  const [resultadosMapa, setResultadosMapa] = useState<GeoResult[]>([]);
  const [buscandoMapa, setBuscandoMapa] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    setErroresCampo({});
    if (fila) {
      setValores({
        codigo_municipio: fila.codigo_municipio,
        provincia_id: fila.provincia_id,
        nombre: fila.nombre,
        lat: fila.coordenadas ? Number(fila.coordenadas.lat) : null,
        lng: fila.coordenadas ? Number(fila.coordenadas.lng) : null,
      });
      setBusquedaMapa("");
      setResultadosMapa([]);
    } else {
      setValores(VACIO);
      setBusquedaMapa("");
      setResultadosMapa([]);
    }
  }, [abierto, fila]);

  const provinciaSeleccionada =
    provincias.find((p) => p.id === valores.provincia_id) ?? null;

  const buscarEnMapa = async (texto: string) => {
    if (texto.trim().length < 4) return;
    setBuscandoMapa(true);
    const resultados = await searchAddress(`${texto.trim()}, Bolivia`, 5);
    setResultadosMapa(resultados);
    setBuscandoMapa(false);
  };

  const cambiarProvincia = async (provinciaId: string) => {
    setValores((prev) => ({ ...prev, provincia_id: provinciaId, codigo_municipio: "" }));
    setErroresCampo((prev) => ({ ...prev, provincia_id: "" }));
    
    if (!provinciaId) {
      setBusquedaMapa("");
      setResultadosMapa([]);
      return;
    }

    setCodigoCargando(true);
    const respuesta = await obtenerSiguienteCodigoMunicipioAction(provinciaId);
    setCodigoCargando(false);
    if (respuesta.ok) {
      setValores((prev) => ({ ...prev, codigo_municipio: respuesta.codigo_municipio }));
    }

    const provincia = provincias.find((p) => p.id === provinciaId);
    if (provincia) {
      setBusquedaMapa(provincia.nombre);
      void buscarEnMapa(`${provincia.nombre}, ${provincia.departamento_nombre}`);
    }
  };

  const handleGuardar = async () => {
    // Validar usando Zod (pasamos lat y lng a string como espera el schema)
    const validacion = municipioSchema.safeParse({
      codigo_municipio: valores.codigo_municipio,
      provincia_id: valores.provincia_id,
      nombre: valores.nombre,
      latitud: valores.lat !== null ? String(valores.lat) : "",
      longitud: valores.lng !== null ? String(valores.lng) : "",
    });

    if (!validacion.success) {
      const nuevosErrores: Record<string, string> = {};
      for (const issue of validacion.error.issues) {
        const campo = String(issue.path[0] ?? "form");
        if (!nuevosErrores[campo]) nuevosErrores[campo] = issue.message;
      }
      setErroresCampo(nuevosErrores);
      return;
    }

    setErroresCampo({});
    await onGuardar(valores);
  };

  return (
    <FormModal
      open={abierto}
      title={fila ? "Editar municipio" : "Nuevo municipio"}
      onClose={onCerrar}
      maxWidth="md"
      actions={
        <>
          <Button onClick={onCerrar} color="inherit" disabled={guardando}>
            Cancelar
          </Button>
          <LoadingButton
            onClick={() => void handleGuardar()}
            variant="contained"
            loading={guardando}
          >
            {fila ? "Guardar cambios" : "Registrar"}
          </LoadingButton>
        </>
      }
    >
      {error ? (
        <Box sx={{ mb: 2, color: "error.main", fontSize: 14 }}>{error}</Box>
      ) : null}
      
      <Stack spacing={2}>
        <Autocomplete
          fullWidth
          size="small"
          options={provincias}
          value={provinciaSeleccionada}
          getOptionLabel={(p) => `${p.codigo_provincia} · ${p.nombre} · ${p.departamento_nombre}`}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          onChange={(_, nueva) => void cambiarProvincia(nueva?.id ?? "")}
          renderOption={(props, provincia) => {
            const { key, ...opcionProps } = props;
            return (
              <Box
                component="li"
                key={key}
                {...opcionProps}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  justifyContent: "flex-start",
                  textAlign: "left",
                  width: "100%",
                  gap: 0.25,
                  py: 1,
                  px: 1.5,
                  "& .MuiTypography-root": { textAlign: "left" },
                }}
              >
                <Typography
                  sx={{
                    fontWeight: 800,
                    fontSize: 16,
                    color: "primary.main",
                    lineHeight: 1.3,
                    textAlign: "left",
                    width: "100%",
                  }}
                >
                  {provincia.codigo_provincia}
                </Typography>
                <Typography
                  color="text.primary"
                  sx={{
                    fontSize: 15,
                    lineHeight: 1.35,
                    textAlign: "left",
                    width: "100%",
                  }}
                >
                  {provincia.nombre}
                </Typography>
              </Box>
            );
          }}
          renderInput={(params) => (
            <TextField 
              {...params} 
              label="Provincia" 
              required 
              size="small" 
              error={Boolean(erroresCampo.provincia_id)}
              helperText={erroresCampo.provincia_id} 
            />
          )}
        />

        <TextField
          label="Código municipal"
          value={codigoCargando ? "Generando…" : valores.codigo_municipio}
          fullWidth
          size="small"
          slotProps={{ htmlInput: { readOnly: true } }}
          error={Boolean(erroresCampo.codigo_municipio)}
          helperText={erroresCampo.codigo_municipio || "Se genera automáticamente al seleccionar la provincia."}
        />
        
        <TextField
          label="Nombre del municipio"
          value={valores.nombre}
          onChange={(e) => {
            setValores((prev) => ({ ...prev, nombre: e.target.value.toUpperCase() }));
            setErroresCampo((prev) => ({ ...prev, nombre: "" }));
          }}
          fullWidth
          size="small"
          required
          error={Boolean(erroresCampo.nombre)}
          helperText={erroresCampo.nombre}
        />

        <Paper variant="outlined" sx={{ p: { xs: 1.5, md: 2 }, borderRadius: 2 }}>
          <Stack direction="row" spacing={1.25} sx={{ mb: 0.5, alignItems: "center" }}>
            <PlaceOutlinedIcon color="primary" />
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Georreferenciación del municipio
            </Typography>
            {valores.lat !== null && valores.lng !== null ? (
              <Chip size="small" color="success" label="Ubicación seleccionada" />
            ) : (
              <Chip size="small" color="warning" label="Opcional" />
            )}
          </Stack>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Seleccione una provincia para buscar automáticamente, o haga clic en el mapa para marcar el lugar exacto.
          </Typography>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 1fr) auto" }, gap: 1, mb: 1.5 }}>
            <TextField
              size="small"
              label="Buscar lugar o dirección"
              placeholder="Ej.: provincia, ciudad o zona"
              value={busquedaMapa}
              onChange={(event) => setBusquedaMapa(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void buscarEnMapa(busquedaMapa);
                }
              }}
              helperText="La búsqueda se realiza en toda Bolivia."
            />
            <Button
              variant="outlined"
              onClick={() => void buscarEnMapa(busquedaMapa)}
              disabled={buscandoMapa || busquedaMapa.trim().length < 4}
              startIcon={buscandoMapa ? <CircularProgress size={16} /> : <SearchIcon />}
              sx={{ minHeight: 40 }}
            >
              {buscandoMapa ? "Buscando…" : "Buscar lugar"}
            </Button>
          </Box>

          {resultadosMapa.length > 0 ? (
            <Stack spacing={0.75} sx={{ mb: 1.5 }}>
              {resultadosMapa.map((lugar) => (
                <Button
                  key={`${lugar.lat}-${lugar.lng}`}
                  variant="outlined"
                  color="inherit"
                  onClick={() => {
                    setValores((prev) => ({ ...prev, lat: lugar.lat, lng: lugar.lng }));
                    setResultadosMapa([]);
                    setBusquedaMapa(lugar.displayName);
                  }}
                  sx={{ justifyContent: "flex-start", textAlign: "left", textTransform: "none", py: 1 }}
                >
                  <PlaceOutlinedIcon fontSize="small" color="primary" sx={{ mr: 1, flexShrink: 0 }} />
                  <Typography variant="body2">{lugar.displayName}</Typography>
                </Button>
              ))}
            </Stack>
          ) : null}

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 1, alignItems: { sm: "center" }, justifyContent: "space-between" }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>Vista del mapa</Typography>
            <ToggleButtonGroup
              size="small"
              exclusive
              value={mapaBase}
              onChange={(_, value: "calles" | "satelite" | null) => {
                if (value) setMapaBase(value);
              }}
              aria-label="Tipo de mapa"
            >
              <ToggleButton value="calles" aria-label="Mapa de calles">Calles</ToggleButton>
              <ToggleButton value="satelite" aria-label="Mapa satelital">Satélite</ToggleButton>
            </ToggleButtonGroup>
          </Stack>

          <Box sx={{ overflow: "hidden", borderRadius: 2, border: 1, borderColor: "divider" }}>
            <LocationPickerMap
              latitud={valores.lat}
              longitud={valores.lng}
              mapaBase={mapaBase}
              onChange={(lat, lng) => setValores((prev) => ({ ...prev, lat, lng }))}
            />
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={0.5} sx={{ mt: 1, justifyContent: "space-between" }}>
            <Typography variant="caption" color="text.secondary">
              Haga clic sobre el mapa para marcar la ubicación.
            </Typography>
            {valores.lat !== null && valores.lng !== null ? (
              <Typography variant="caption" color="text.secondary">
                Lat. {valores.lat.toFixed(6)} · Long. {valores.lng.toFixed(6)}
              </Typography>
            ) : null}
          </Stack>
        </Paper>
      </Stack>
    </FormModal>
  );
}
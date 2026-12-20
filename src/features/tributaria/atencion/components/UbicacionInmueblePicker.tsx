"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Alert, Box, Button, Chip, CircularProgress, Paper, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import { searchAddress, type GeoResult } from "@/common/lib/nominatim";

const LocationPickerMap = dynamic(() => import("./map/LocationPickerMap"), {
  ssr: false,
  loading: () => <Box sx={{ height: 320, borderRadius: 2, bgcolor: "action.hover", display: "grid", placeItems: "center" }}><CircularProgress size={24} /></Box>,
});

export function UbicacionInmueblePicker({
  latitud,
  longitud,
  onChange,
}: {
  latitud: number | null;
  longitud: number | null;
  onChange: (latitud: number, longitud: number, direccion?: string) => void;
}) {
  const [busqueda, setBusqueda] = useState("");
  const [mapaBase, setMapaBase] = useState<"calles" | "satelite">("calles");
  const [resultados, setResultados] = useState<GeoResult[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState("");

  async function buscarLugar() {
    if (busqueda.trim().length < 4) {
      setError("Escriba al menos 4 caracteres, por ejemplo una calle, zona o lugar.");
      setResultados([]);
      return;
    }
    setBuscando(true);
    setError("");
    const lugares = await searchAddress(`${busqueda.trim()}, La Paz, Bolivia`, 5);
    setResultados(lugares);
    if (!lugares.length) setError("No encontramos lugares. Pruebe con otra dirección o marque el punto directamente en el mapa.");
    setBuscando(false);
  }

  function seleccionarLugar(lugar: GeoResult) {
    onChange(lugar.lat, lugar.lng, lugar.displayName);
    setResultados([]);
    setBusqueda(lugar.displayName);
    setError("");
  }

  return (
    <Paper variant="outlined" sx={{ p: { xs: 1.5, md: 2 }, borderRadius: 2 }}>
      <Stack direction="row" spacing={1.25} sx={{ mb: 0.5, alignItems: "center" }}>
        <PlaceOutlinedIcon color="primary" />
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Georreferenciación del inmueble</Typography>
        {latitud !== null && longitud !== null ? <Chip size="small" color="success" label="Ubicación seleccionada" /> : <Chip size="small" color="warning" label="Requerida" />}
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Busque una dirección o haga clic en el mapa para marcar el lugar exacto. Puede arrastrar el marcador para ajustarlo.
      </Typography>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 1fr) auto" }, gap: 1, mb: 1.5 }}>
        <TextField
          size="small"
          label="Buscar lugar o dirección"
          placeholder="Ej.: calle, avenida, zona o edificio"
          value={busqueda}
          onChange={(event) => setBusqueda(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void buscarLugar(); } }}
          helperText="La búsqueda se realiza en La Paz, Bolivia."
        />
        <Button variant="outlined" onClick={() => void buscarLugar()} disabled={buscando || busqueda.trim().length < 4} startIcon={buscando ? <CircularProgress size={16} /> : <SearchIcon />} sx={{ minHeight: 40 }}>
          {buscando ? "Buscando…" : "Buscar lugar"}
        </Button>
      </Box>

      {resultados.length ? (
        <Stack spacing={0.75} sx={{ mb: 1.5 }}>
          {resultados.map((lugar) => (
            <Button
              key={`${lugar.lat}-${lugar.lng}`}
              variant="outlined"
              color="inherit"
              onClick={() => seleccionarLugar(lugar)}
              sx={{ justifyContent: "flex-start", textAlign: "left", textTransform: "none", py: 1 }}
            >
              <PlaceOutlinedIcon fontSize="small" color="primary" sx={{ mr: 1, flexShrink: 0 }} />
              <Typography variant="body2">{lugar.displayName}</Typography>
            </Button>
          ))}
        </Stack>
      ) : null}
      {error ? <Alert severity={resultados.length ? "info" : "warning"} sx={{ mb: 1.5 }}>{error}</Alert> : null}

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 1, alignItems: { sm: "center" }, justifyContent: "space-between" }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>Vista del mapa</Typography>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={mapaBase}
          onChange={(_, value: "calles" | "satelite" | null) => { if (value) setMapaBase(value); }}
          aria-label="Tipo de mapa"
        >
          <ToggleButton value="calles" aria-label="Mapa de calles">Calles</ToggleButton>
          <ToggleButton value="satelite" aria-label="Mapa satelital">Satélite</ToggleButton>
        </ToggleButtonGroup>
      </Stack>
      <Box sx={{ overflow: "hidden", borderRadius: 2, border: 1, borderColor: "divider" }}>
        <LocationPickerMap
          latitud={latitud}
          longitud={longitud}
          mapaBase={mapaBase}
          onChange={(lat, lng) => onChange(lat, lng)}
        />
      </Box>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={0.5} sx={{ mt: 1, justifyContent: "space-between" }}>
        <Typography variant="caption" color="text.secondary">Haga clic sobre el mapa para marcar la ubicación.</Typography>
        {latitud !== null && longitud !== null ? (
          <Typography variant="caption" color="text.secondary">Lat. {latitud.toFixed(6)} · Long. {longitud.toFixed(6)}</Typography>
        ) : null}
      </Stack>
    </Paper>
  );
}

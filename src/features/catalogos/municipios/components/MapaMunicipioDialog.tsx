"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import type { Municipio } from "../tipos";

export function MapaMunicipioDialog({
  municipio,
  onClose,
}: {
  municipio: Municipio | null;
  onClose: () => void;
}) {
  const [vistaRegional, setVistaRegional] = useState(false);
  const coordenadas = municipio?.coordenadas;
  const urlMapa = useMemo(() => {
    if (!coordenadas) return "";
    const latitud = Number(coordenadas.lat);
    const longitud = Number(coordenadas.lng);
    const referenciaLaPaz: [number, number] = [-16.5, -68.15];
    const margen = vistaRegional ? 0.12 : 0.025;
    const sur = vistaRegional ? Math.min(latitud, referenciaLaPaz[0]) : latitud;
    const norte = vistaRegional ? Math.max(latitud, referenciaLaPaz[0]) : latitud;
    const oeste = vistaRegional ? Math.min(longitud, referenciaLaPaz[1]) : longitud;
    const este = vistaRegional ? Math.max(longitud, referenciaLaPaz[1]) : longitud;
    const parametros = new URLSearchParams({
      bbox: `${oeste - margen},${sur - margen},${este + margen},${norte + margen}`,
      layer: "mapnik",
      marker: `${latitud},${longitud}`,
    });
    return `https://www.openstreetmap.org/export/embed.html?${parametros.toString()}`;
  }, [coordenadas, vistaRegional]);

  useEffect(() => {
    if (municipio) setVistaRegional(false);
  }, [municipio?.id]);

  return (
    <Dialog open={Boolean(municipio)} onClose={onClose} fullWidth maxWidth="md">
      {municipio && coordenadas ? (
        <>
          <DialogTitle>Ubicación del municipio</DialogTitle>
          <DialogContent>
            <Stack spacing={1.5}>
              <div>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>{municipio.nombre}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Código {municipio.codigo_municipio} · {municipio.provincia_nombre}, {municipio.departamento_nombre}
                </Typography>
              </div>
              <Stack direction="row" spacing={2}>
                <Typography variant="body2"><strong>Latitud:</strong> {coordenadas.lat}</Typography>
                <Typography variant="body2"><strong>Longitud:</strong> {coordenadas.lng}</Typography>
              </Stack>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ alignItems: { xs: "flex-start", sm: "center" } }}>
                <Typography variant="body2" color="text.secondary">Vista del mapa:</Typography>
                <ToggleButtonGroup
                  size="small"
                  exclusive
                  value={vistaRegional ? "regional" : "municipio"}
                  onChange={(_, valor: string | null) => {
                    if (valor) setVistaRegional(valor === "regional");
                  }}
                  aria-label="Vista del mapa"
                >
                  <ToggleButton value="municipio">Municipio</ToggleButton>
                  <ToggleButton value="regional">La Paz como referencia</ToggleButton>
                </ToggleButtonGroup>
              </Stack>
              <iframe
                key={vistaRegional ? "mapa-regional" : "mapa-municipio"}
                title={vistaRegional ? `Mapa regional de La Paz y ${municipio.nombre}` : `Mapa de ${municipio.nombre}`}
                src={urlMapa}
                loading="lazy"
                referrerPolicy="no-referrer"
                style={{ width: "100%", height: 440, border: 0, borderRadius: 12 }}
              />
              <Typography variant="caption" color="text.secondary">
                {vistaRegional
                  ? "El marcador señala el municipio; la vista incluye la ciudad de La Paz como referencia geográfica."
                  : "Vista cercana de las coordenadas registradas para este municipio."}
              </Typography>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={onClose} variant="contained">Cerrar</Button>
          </DialogActions>
        </>
      ) : null}
    </Dialog>
  );
}

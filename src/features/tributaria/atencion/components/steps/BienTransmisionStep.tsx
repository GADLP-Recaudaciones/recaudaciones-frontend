"use client";

import { useState } from "react";
import { Alert, Box, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";

export function BienTransmisionStep() {
  const [claseBien, setClaseBien] = useState("INMUEBLE");

  return (
    <Stack spacing={2}>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>¿Qué bien se transmite?</Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
          <TextField select label="Clase de bien" required value={claseBien} onChange={(e) => setClaseBien(e.target.value)}>
            <MenuItem value="INMUEBLE">Inmueble</MenuItem><MenuItem value="MUEBLE">Mueble u otro bien</MenuItem>
          </TextField>
          {claseBien === "INMUEBLE" ? <>
            <TextField label="Dirección del inmueble" required /><TextField label="Referencia del bien" />
            <TextField label="Código catastral" /><TextField label="Folio real" /><TextField label="Localidad" />
            <TextField select label="Urbano / rural" defaultValue=""><MenuItem value=""><em>Seleccione una opción</em></MenuItem><MenuItem value="URBANO">Urbano</MenuItem><MenuItem value="RURAL">Rural</MenuItem></TextField>
            <TextField label="Superficie total" type="number" /><TextField label="Tipo de vivienda" />
            <TextField label="Valor catastral" type="number" /><TextField label="Gestión catastro" type="number" />
          </> : <>
            <TextField select label="Tipo de bien mueble" defaultValue=""><MenuItem value=""><em>Seleccione una opción</em></MenuItem><MenuItem value="VEHICULO">Vehículo</MenuItem><MenuItem value="AERONAVE">Aeronave</MenuItem><MenuItem value="MOTONAVE">Motonave</MenuItem><MenuItem value="ACCIONES">Acciones</MenuItem><MenuItem value="CUOTA_CAPITAL">Cuota de capital</MenuItem></TextField>
            <TextField label="Descripción del bien" required /><TextField label="Identificación o registro" />
            <TextField label="Marca" /><TextField label="Modelo" /><TextField label="Año" type="number" /><TextField label="Valor" type="number" />
          </>}
        </Box>
      </Paper>
      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Datos de la transmisión</Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
          <TextField label="Fecha del hecho generador" type="date" required slotProps={{ inputLabel: { shrink: true } }} />
          <TextField label="Base documental (Bs.)" type="number" required helperText="Use punto decimal, por ejemplo 100000.00." />
          <TextField label="Fecha de liquidación" type="date" slotProps={{ inputLabel: { shrink: true } }} />
          {claseBien === "INMUEBLE" ? <TextField label="Superficie transmitida" type="number" /> : null}
          <TextField label="Base declarada (Bs.)" type="number" /><TextField label="Observaciones" multiline minRows={2} />
        </Box>
      </Paper>
      <Alert severity="info">El guardado requiere iniciar la atención y vincular el trámite con la transmisión.</Alert>
    </Stack>
  );
}

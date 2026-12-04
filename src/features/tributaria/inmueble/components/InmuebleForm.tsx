"use client";

import { useEffect, useState } from "react";
import { Alert, Box, Button, Grid, TextField } from "@mui/material";
import { FormModal } from "@/common/components/FormModal";
import { LoadingButton } from "@/common/components/LoadingButton";
import { UbicacionInmueblePicker } from "@/features/tributaria/atencion/components/UbicacionInmueblePicker";
import { validarFormulario } from "@/features/shared/schemas/zod";
import { inmuebleSchema } from "../schemas/inmueble.schema";
import type { Inmueble } from "../tipos";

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
  const formId = "form-inmueble";

  useEffect(() => {
    if (!abierto) return;
    setValores(fila
      ? {
          numero_inmueble: fila.numero_inmueble,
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
          const validacion = validarFormulario(inmuebleSchema, valores);
          if (!validacion.ok) {
            setErrores(validacion.errores);
            return;
          }
          setErrores({});
          await onGuardar(valores);
        }}
      >
        {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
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

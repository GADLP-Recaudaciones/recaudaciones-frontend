
"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { FormModal } from "@/common/components/FormModal";
import { LoadingButton } from "@/common/components/LoadingButton";
import { validarFormulario } from "@/features/shared/schemas/zod";
import { inmuebleSchema } from "../schemas/inmueble.schema";
import type { Inmueble, SubtipoTramiteOpcion } from "../tipos";
import { opcionesSubtiposAction } from "../acciones";

export interface InmuebleFormProps {
  abierto: boolean;
  fila: Inmueble | null;
  guardando: boolean;
  error: string | null;
  erroresServidor?: Record<string, string>;
  onCerrar: () => void;
  onGuardar: (valores: Record<string, string | boolean>) => Promise<void>;
}

const TIPOS_VIVIENDA = [
  "CASA",
  "DEPARTAMENTO",
  "TERRENO",
  "LOCAL COMERCIAL",
  "OFICINA",
  "GALPÓN",
  "OTRO",
] as const;

const VACIO = {
  subtipo_tramite_id: "",
  codigo_catastral: "",
  folio_real: "",
  direccion: "",
  localidad: "",
  urbano_rural: "URBANO",
  superficie_total: "",
  tipo_vivienda: "",
  valor_catastral: "",
  gestion: String(new Date().getFullYear()),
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
  const [subtipos, setSubtipos] = useState<SubtipoTramiteOpcion[]>([]);
  const [cargandoSubtipos, setCargandoSubtipos] = useState(false);

  const formId = "form-inmueble";

  useEffect(() => {
    if (!abierto) return;

    setValores(
      fila
        ? {
            subtipo_tramite_id: fila.subtipo_tramite_id,
            codigo_catastral: fila.codigo_catastral ?? "",
            folio_real: fila.folio_real ?? "",
            direccion: fila.direccion,
            localidad: fila.localidad ?? "",
            urbano_rural: fila.urbano_rural,
            superficie_total: fila.superficie_total,
            tipo_vivienda: fila.tipo_vivienda ?? "",
            valor_catastral: fila.valor_catastral ?? "",
            gestion: String(fila.gestion),
          }
        : VACIO,
    );

    setErrores({});
  }, [abierto, fila]);

  useEffect(() => {
    if (!abierto) return;
    if (subtipos.length > 0) return;

    setCargandoSubtipos(true);

    opcionesSubtiposAction()
      .then(setSubtipos)
      .catch(() => setSubtipos([]))
      .finally(() => setCargandoSubtipos(false));
  }, [abierto, subtipos.length]);

  useEffect(() => {
    if (erroresServidor && Object.keys(erroresServidor).length > 0) {
      setErrores((p) => ({ ...p, ...erroresServidor }));
    }
  }, [erroresServidor]);

  const cambiar = (nombre: string, valor: string | boolean) => {
    setValores((p) => ({ ...p, [nombre]: valor }));

    setErrores((p) => {
      if (!p[nombre]) return p;

      const n = { ...p };
      delete n[nombre];
      return n;
    });
  };

  const subtipoSinOpciones = !cargandoSubtipos && subtipos.length === 0;

  return (
    <FormModal
      open={abierto}
      title={fila ? "Editar inmueble" : "Nuevo inmueble"}
      onClose={onCerrar}
      maxWidth="md"
      actions={
        <>
          <Button onClick={onCerrar} color="inherit" disabled={guardando}>
            Cancelar
          </Button>

          <LoadingButton
            type="submit"
            form={formId}
            formNoValidate
            variant="contained"
            loading={guardando}
            disabled={subtipoSinOpciones}
          >
            {fila ? "Guardar cambios" : "Registrar"}
          </LoadingButton>
        </>
      }
    >
      <Box
        id={formId}
        component="form"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();

          const v = validarFormulario(inmuebleSchema, valores);

          if (!v.ok) {
            setErrores(v.errores);
            return;
          }

          setErrores({});
          await onGuardar(valores);
        }}
      >
        {error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : null}

        {subtipoSinOpciones ? (
          <Alert severity="warning" sx={{ mb: 2 }}>
            No hay subtipos de trámite disponibles. Primero registrá al menos
            uno desde Aranceles → Tipos de trámite, o sembralo en la base de
            datos.
          </Alert>
        ) : null}

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Subtipo de trámite"
              required
              value={valores.subtipo_tramite_id as string}
              onChange={(e) => cambiar("subtipo_tramite_id", e.target.value)}
              error={Boolean(errores.subtipo_tramite_id)}
              helperText={
                errores.subtipo_tramite_id ??
                (cargandoSubtipos ? "Cargando subtipos…" : undefined)
              }
              disabled={cargandoSubtipos}
            >
              <MenuItem value="">
                <em>Sin seleccionar</em>
              </MenuItem>

              {subtipos.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.nombre}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Gestión"
              type="number"
              required
              value={valores.gestion as string}
              onChange={(e) => cambiar("gestion", e.target.value)}
              error={Boolean(errores.gestion)}
              helperText={errores.gestion}
              slotProps={{
                htmlInput: { min: 1900, max: 9999 },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Código catastral"
              value={valores.codigo_catastral as string}
              onChange={(e) => cambiar("codigo_catastral", e.target.value)}
              error={Boolean(errores.codigo_catastral)}
              helperText={errores.codigo_catastral ?? "Máx. 50 caracteres"}
              slotProps={{
                htmlInput: { maxLength: 50 },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Folio real"
              value={valores.folio_real as string}
              onChange={(e) => cambiar("folio_real", e.target.value)}
              error={Boolean(errores.folio_real)}
              helperText={errores.folio_real ?? "Máx. 80 caracteres"}
              slotProps={{
                htmlInput: { maxLength: 80 },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size="small"
              label="Dirección"
              required
              value={valores.direccion as string}
              onChange={(e) => cambiar("direccion", e.target.value)}
              error={Boolean(errores.direccion)}
              helperText={errores.direccion ?? "Máx. 250 caracteres"}
              slotProps={{
                htmlInput: { maxLength: 250 },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Localidad"
              value={valores.localidad as string}
              onChange={(e) => cambiar("localidad", e.target.value)}
              error={Boolean(errores.localidad)}
              helperText={errores.localidad ?? "Máx. 150 caracteres"}
              slotProps={{
                htmlInput: { maxLength: 150 },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Urbano / Rural"
              required
              value={valores.urbano_rural as string}
              onChange={(e) => cambiar("urbano_rural", e.target.value)}
              error={Boolean(errores.urbano_rural)}
              helperText={errores.urbano_rural}
            >
              <MenuItem value="URBANO">URBANO</MenuItem>
              <MenuItem value="RURAL">RURAL</MenuItem>
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Superficie total (m²)"
              required
              value={valores.superficie_total as string}
              onChange={(e) => cambiar("superficie_total", e.target.value)}
              error={Boolean(errores.superficie_total)}
              helperText={
                errores.superficie_total ??
                "Hasta 2 decimales, ej: 120.50"
              }
              slotProps={{
                htmlInput: { inputMode: "decimal" },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Tipo de vivienda"
              value={valores.tipo_vivienda as string}
              onChange={(e) => cambiar("tipo_vivienda", e.target.value)}
              error={Boolean(errores.tipo_vivienda)}
              helperText={errores.tipo_vivienda}
            >
              <MenuItem value="">
                <em>Sin especificar</em>
              </MenuItem>

              {TIPOS_VIVIENDA.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Valor catastral (Bs.)"
              value={valores.valor_catastral as string}
              onChange={(e) => cambiar("valor_catastral", e.target.value)}
              error={Boolean(errores.valor_catastral)}
              helperText={
                errores.valor_catastral ??
                "Hasta 2 decimales, ej: 150000.00"
              }
              slotProps={{
                htmlInput: { inputMode: "decimal" },
              }}
            />
          </Grid>
        </Grid>
      </Box>
    </FormModal>
  );
}

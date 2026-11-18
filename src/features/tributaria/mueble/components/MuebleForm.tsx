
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
import { muebleSchema } from "../schemas/mueble.schema";
import type { Mueble } from "../tipos";

const TIPOS_BIEN = [
  "VEHICULO",
  "MAQUINARIA",
  "EQUIPO",
  "ELECTRODOMESTICO",
  "MOBILIARIO",
  "OTRO",
] as const;

const VACIO = {
  tipo_bien: "VEHICULO",
  descripcion: "",
  matricula: "",
  marca: "",
  modelo: "",
  anio: "",
  placa: "",
  valor: "",
  codigo_catastral: "",
};

export function MuebleForm({
  abierto,
  fila,
  guardando,
  error,
  erroresServidor,
  onCerrar,
  onGuardar,
}: {
  abierto: boolean;
  fila: Mueble | null;
  guardando: boolean;
  error: string | null;
  erroresServidor?: Record<string, string>;
  onCerrar: () => void;
  onGuardar: (valores: Record<string, string | boolean>) => Promise<void>;
}) {
  const [valores, setValores] = useState<Record<string, string | boolean>>(VACIO);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const formId = "form-mueble";

  useEffect(() => {
    if (!abierto) return;

    setValores(
      fila
        ? {
            tipo_bien: fila.tipo_bien,
            descripcion: fila.descripcion,
            matricula: fila.matricula ?? "",
            marca: fila.marca ?? "",
            modelo: fila.modelo ?? "",
            anio: fila.anio != null ? String(fila.anio) : "",
            placa: fila.placa ?? "",
            valor: fila.valor ?? "",
            codigo_catastral: fila.codigo_catastral ?? "",
          }
        : VACIO,
    );

    setErrores({});
  }, [abierto, fila]);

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

  return (
    <FormModal
      open={abierto}
      title={fila ? "Editar mueble" : "Nuevo mueble"}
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

          const v = validarFormulario(muebleSchema, valores);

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

        <Grid container spacing={2}>
          {/* Tipo de bien */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Tipo de bien"
              required
              value={valores.tipo_bien as string}
              onChange={(e) => cambiar("tipo_bien", e.target.value)}
              error={Boolean(errores.tipo_bien)}
              helperText={errores.tipo_bien}
            >
              {TIPOS_BIEN.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Código catastral */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Código catastral"
              value={valores.codigo_catastral as string}
              onChange={(e) => cambiar("codigo_catastral", e.target.value)}
              error={Boolean(errores.codigo_catastral)}
              helperText={errores.codigo_catastral}
              slotProps={{
                htmlInput: { maxLength: 50 },
              }}
            />
          </Grid>

          {/* Descripción */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size="small"
              label="Descripción"
              required
              multiline
              rows={2}
              value={valores.descripcion as string}
              onChange={(e) => cambiar("descripcion", e.target.value)}
              error={Boolean(errores.descripcion)}
              helperText={
                errores.descripcion ?? "Máx. 250 caracteres"
              }
              slotProps={{
                htmlInput: { maxLength: 250 },
              }}
            />
          </Grid>

          {/* Matrícula */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Matrícula"
              value={valores.matricula as string}
              onChange={(e) => cambiar("matricula", e.target.value)}
              error={Boolean(errores.matricula)}
              helperText={errores.matricula}
              slotProps={{
                htmlInput: { maxLength: 50 },
              }}
            />
          </Grid>

          {/* Placa */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Placa"
              value={valores.placa as string}
              onChange={(e) => cambiar("placa", e.target.value)}
              error={Boolean(errores.placa)}
              helperText={errores.placa}
              slotProps={{
                htmlInput: { maxLength: 20 },
              }}
            />
          </Grid>

          {/* Marca */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Marca"
              value={valores.marca as string}
              onChange={(e) => cambiar("marca", e.target.value)}
              error={Boolean(errores.marca)}
              helperText={errores.marca}
              slotProps={{
                htmlInput: { maxLength: 80 },
              }}
            />
          </Grid>

          {/* Modelo */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Modelo"
              value={valores.modelo as string}
              onChange={(e) => cambiar("modelo", e.target.value)}
              error={Boolean(errores.modelo)}
              helperText={errores.modelo}
              slotProps={{
                htmlInput: { maxLength: 80 },
              }}
            />
          </Grid>

          {/* Año */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Año"
              type="number"
              value={valores.anio as string}
              onChange={(e) => cambiar("anio", e.target.value)}
              error={Boolean(errores.anio)}
              helperText={errores.anio}
              slotProps={{
                htmlInput: { min: 1900 },
              }}
            />
          </Grid>

          {/* Valor */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Valor (Bs.)"
              value={valores.valor as string}
              onChange={(e) => cambiar("valor", e.target.value)}
              error={Boolean(errores.valor)}
              helperText={errores.valor ?? "Hasta 2 decimales"}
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

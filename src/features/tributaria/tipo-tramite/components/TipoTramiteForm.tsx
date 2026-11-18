"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Grid,
  TextField,
} from "@mui/material";
import { FormModal } from "@/common/components/FormModal";
import { LoadingButton } from "@/common/components/LoadingButton";
import { validarFormulario } from "@/features/shared/schemas/zod";
import { tipoTramiteTributarioSchema } from "../schemas/tipo-tramite.schema";
import type { TipoTramiteTributario } from "../tipos";

const VACIO = {
  codigo: "",
  nombre: "",
  ocurrencia: false,
  descripcion: "",
};

export function TipoTramiteForm({
  abierto,
  fila,
  guardando,
  error,
  erroresServidor,
  onCerrar,
  onGuardar,
}: {
  abierto: boolean;
  fila: TipoTramiteTributario | null;
  guardando: boolean;
  error: string | null;
  erroresServidor?: Record<string, string>;
  onCerrar: () => void;
  onGuardar: (valores: Record<string, string | boolean>) => Promise<void>;
}) {
  const [valores, setValores] = useState<Record<string, string | boolean>>(VACIO);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const formId = "form-tipo-tramite";

  useEffect(() => {
    if (!abierto) return;
    setValores(
      fila
        ? {
            codigo: fila.codigo,
            nombre: fila.nombre,
            ocurrencia: fila.ocurrencia,
            descripcion: fila.descripcion ?? "",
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
      title={fila ? "Editar tipo de trámite" : "Nuevo tipo de trámite"}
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
          const v = validarFormulario(tipoTramiteTributarioSchema, valores);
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
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              size="small"
              label="Código"
              required
              value={valores.codigo as string}
              onChange={(e) => cambiar("codigo", e.target.value)}
              error={Boolean(errores.codigo)}
              helperText={errores.codigo ?? "Máx. 30 caracteres"}
              slotProps={{ htmlInput: { maxLength: 30 } }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 8 }}>
            <TextField
              fullWidth
              size="small"
              label="Nombre"
              required
              value={valores.nombre as string}
              onChange={(e) => cambiar("nombre", e.target.value)}
              error={Boolean(errores.nombre)}
              helperText={errores.nombre ?? "Máx. 150 caracteres"}
              slotProps={{ htmlInput: { maxLength: 150 } }}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={valores.ocurrencia === true}
                  onChange={(e) => cambiar("ocurrencia", e.target.checked)}
                />
              }
              label="Permite ocurrencia (puede repetirse)"
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size="small"
              label="Descripción"
              multiline
              rows={3}
              value={valores.descripcion as string}
              onChange={(e) => cambiar("descripcion", e.target.value)}
              error={Boolean(errores.descripcion)}
              helperText={errores.descripcion}
            />
          </Grid>
        </Grid>
      </Box>
    </FormModal>
  );
}
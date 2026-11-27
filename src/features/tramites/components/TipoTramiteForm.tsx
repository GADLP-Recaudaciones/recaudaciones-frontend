"use client";

import { useState } from "react";
import { Alert, Box, Button, MenuItem, TextField } from "@mui/material";
import { FormModal } from "@/common/components/FormModal";
import { LoadingButton } from "@/common/components/LoadingButton";
import { validarFormulario } from "@/features/shared/schemas/zod";
import type { ValorFormulario } from "@/features/shared/crud/tipos";
import type { TipoTramite } from "../tipos";
import { tipoTramiteSchema } from "../schemas/tipo-tramite.schema";

const VACIO: Record<string, ValorFormulario> = {
  nombre: "",
  grupo: "VUT",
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
  fila: TipoTramite | null;
  guardando: boolean;
  error: string | null;
  erroresServidor?: Record<string, string>;
  onCerrar: () => void;
  onGuardar: (valores: Record<string, ValorFormulario>) => Promise<void>;
}) {
  const [valores, setValores] = useState<Record<string, ValorFormulario>>(() =>
    fila
      ? { nombre: fila.nombre, grupo: fila.grupo, descripcion: fila.descripcion ?? "" }
      : { ...VACIO },
  );
  const [errores, setErrores] = useState<Record<string, string>>({});
  const formId = "form-tipo-tramite-oficial";

  const cambiar = (campo: string, valor: ValorFormulario) => {
    setValores((actuales) => ({ ...actuales, [campo]: valor }));
    setErrores((actuales) => {
      if (!actuales[campo]) return actuales;
      const siguientes = { ...actuales };
      delete siguientes[campo];
      return siguientes;
    });
  };

  return (
    <FormModal
      open={abierto}
      title={fila ? "Editar tipo de trámite" : "Nuevo tipo de trámite"}
      onClose={onCerrar}
      maxWidth="sm"
      actions={
        <>
          <Button onClick={onCerrar} color="inherit" disabled={guardando}>
            Cancelar
          </Button>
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
        onSubmit={async (evento) => {
          evento.preventDefault();
          const resultado = validarFormulario(tipoTramiteSchema, valores);
          if (!resultado.ok) {
            setErrores(resultado.errores);
            return;
          }
          setErrores({});
          await onGuardar(valores);
        }}
      >
        {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
        <TextField
          autoFocus
          fullWidth
          required
          label="Nombre"
          value={String(valores.nombre ?? "")}
          onChange={(evento) => cambiar("nombre", evento.target.value)}
          error={Boolean(errores.nombre ?? erroresServidor?.nombre)}
          helperText={errores.nombre ?? erroresServidor?.nombre ?? "Máximo 150 caracteres"}
          slotProps={{ htmlInput: { maxLength: 150 } }}
          sx={{ mb: 2 }}
        />
        <TextField
          select
          fullWidth
          required
          label="Grupo"
          value={String(valores.grupo ?? "VUT")}
          onChange={(evento) => cambiar("grupo", evento.target.value)}
          error={Boolean(errores.grupo ?? erroresServidor?.grupo)}
          helperText={errores.grupo ?? erroresServidor?.grupo}
          sx={{ mb: 2 }}
        >
          <MenuItem value="VUT">VUT</MenuItem>
          <MenuItem value="TRIBUTARIO">TRIBUTARIO</MenuItem>
        </TextField>
        <TextField
          fullWidth
          multiline
          minRows={3}
          label="Descripción"
          value={String(valores.descripcion ?? "")}
          onChange={(evento) => cambiar("descripcion", evento.target.value)}
          error={Boolean(errores.descripcion ?? erroresServidor?.descripcion)}
          helperText={errores.descripcion ?? erroresServidor?.descripcion ?? "Opcional · Máximo 1000 caracteres"}
          slotProps={{ htmlInput: { maxLength: 1000 } }}
        />
      </Box>
    </FormModal>
  );
}

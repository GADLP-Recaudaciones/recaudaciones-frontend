"use client";

import { useState } from "react";
import { Alert, Box, Button, MenuItem, TextField } from "@mui/material";
import Link from "next/link";
import { FormModal } from "@/common/components/FormModal";
import { LoadingButton } from "@/common/components/LoadingButton";
import { validarFormulario } from "@/features/shared/schemas/zod";
import type { SubtipoTramite, TipoTramiteOpcion } from "../tipos";
import { subtipoTramiteSchema } from "../schemas/subtipo-tramite.schema";

const FORM_VACIO = { tipo_tramite_id: "", nombre: "" };

export function SubtipoTramiteForm({
  abierto,
  fila,
  tipos,
  guardando,
  error,
  erroresServidor,
  sinTiposDisponibles = false,
  onCerrar,
  onGuardar,
}: {
  abierto: boolean;
  fila: SubtipoTramite | null;
  tipos: TipoTramiteOpcion[];
  guardando: boolean;
  error: string | null;
  erroresServidor?: Record<string, string>;
  sinTiposDisponibles?: boolean;
  onCerrar: () => void;
  onGuardar: (valores: Record<string, string | boolean>) => Promise<void>;
}) {
  const [valores, setValores] = useState<Record<string, string | boolean>>(() =>
    fila
      ? { tipo_tramite_id: fila.tipo_tramite_id, nombre: fila.nombre }
      : FORM_VACIO,
  );
  const [errores, setErrores] = useState<Record<string, string>>({});
  const formId = "form-subtipo-tramite";

  const cambiar = (campo: string, valor: string) => {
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
      title={fila ? "Editar subtipo de trámite" : "Nuevo subtipo de trámite"}
      onClose={onCerrar}
      maxWidth="sm"
      actions={
        <>
          <Button onClick={onCerrar} disabled={guardando} color="inherit">Cancelar</Button>
          <LoadingButton type="submit" form={formId} formNoValidate variant="contained" loading={guardando} disabled={sinTiposDisponibles}>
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
          const validacion = validarFormulario(subtipoTramiteSchema, valores);
          if (!validacion.ok) {
            setErrores(validacion.errores);
            return;
          }
          setErrores({});
          await onGuardar(valores);
        }}
      >
        {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
        {sinTiposDisponibles ? (
          <Alert
            severity="info"
            sx={{ mb: 2 }}
            action={
              <Button component={Link} href="/tramites/tipos" size="small">
                Abrir catálogo
              </Button>
            }
          >
            Para registrar un subtipo, primero cree un tipo activo con grupo TRIBUTARIO en tramite.tipo_tramite.
          </Alert>
        ) : null}
        <TextField
          select
          fullWidth
          required
          label="Tipo de trámite"
          value={valores.tipo_tramite_id as string}
          disabled={sinTiposDisponibles}
          onChange={(event) => cambiar("tipo_tramite_id", event.target.value)}
          error={Boolean(errores.tipo_tramite_id ?? erroresServidor?.tipo_tramite_id)}
          helperText={errores.tipo_tramite_id ?? erroresServidor?.tipo_tramite_id}
          sx={{ mb: 2 }}
        >
          <MenuItem value=""><em>Seleccione un tipo de trámite</em></MenuItem>
          {tipos.map((tipo) => (
            <MenuItem key={tipo.id} value={tipo.id}>
              {tipo.nombre} · Grupo {tipo.grupo}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          fullWidth
          required
          label="Nombre del subtipo"
          value={valores.nombre as string}
          onChange={(event) => cambiar("nombre", event.target.value)}
          error={Boolean(errores.nombre ?? erroresServidor?.nombre)}
          helperText={errores.nombre ?? erroresServidor?.nombre ?? "Máximo 150 caracteres"}
          slotProps={{ htmlInput: { maxLength: 150 } }}
        />
      </Box>
    </FormModal>
  );
}

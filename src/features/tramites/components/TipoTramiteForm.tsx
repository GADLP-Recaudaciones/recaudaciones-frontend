"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Autocomplete,
  TextField,
  Typography,
} from "@mui/material";
import { FormModal } from "@/common/components/FormModal";
import { LoadingButton } from "@/common/components/LoadingButton";
import { validarFormulario } from "@/features/shared/schemas/zod";
import type {
  ValorFormulario,
  OpcionSelect,
} from "@/features/shared/crud/tipos";
import type { TipoTramite } from "../tipos";
import { tipoTramiteSchema } from "../schemas/tipo-tramite.schema";

const VACIO: Record<string, ValorFormulario> = {
  nombre: "",
  grupo: "ARANCEL",
  descripcion: "",
  unidad_organizacional_id: "",
};

export function TipoTramiteForm({
  abierto,
  fila,
  guardando,
  error,
  erroresServidor,
  onCerrar,
  onGuardar,
  opcionesUnidades,
  cargandoUnidades,
}: {
  abierto: boolean;
  fila: TipoTramite | null;
  guardando: boolean;
  error: string | null;
  erroresServidor?: Record<string, string>;
  onCerrar: () => void;
  onGuardar: (valores: Record<string, ValorFormulario>) => Promise<void>;
  opcionesUnidades: OpcionSelect[];
  cargandoUnidades: boolean;
}) {
  const [valores, setValores] = useState<Record<string, ValorFormulario>>(() =>
    fila
      ? {
          nombre: fila.nombre,
          grupo: fila.grupo,
          descripcion: fila.descripcion ?? "",
          unidad_organizacional_id:
            fila.unidad_organizacional_id ??
            fila.unidad_organizacional?.id ??
            "",
        }
      : { ...VACIO },
  );

  const [errores, setErrores] = useState<Record<string, string>>({});
  const formId = "form-tipo-tramite-oficial";

  const cambiar = (campo: string, valor: ValorFormulario) => {
    setValores((actuales) => ({
      ...actuales,
      [campo]: valor,
    }));

    setErrores((actuales) => {
      if (!actuales[campo]) return actuales;

      const siguientes = { ...actuales };
      delete siguientes[campo];
      return siguientes;
    });
  };

  // ✅ Value derivado y estable para el Autocomplete.
  // - Busca en las opciones cargadas.
  // - Si aún no están, usa el fallback de la fila.
  // - Si no hay nada, muestra un placeholder mientras carga.
  const idUnidadSeleccionada = String(valores.unidad_organizacional_id ?? "");

  const valorUnidad =
    (idUnidadSeleccionada &&
      opcionesUnidades.find((u) => u.valor === idUnidadSeleccionada)) ||
    (idUnidadSeleccionada && fila?.unidad_organizacional
      ? {
          valor: fila.unidad_organizacional.id,
          etiqueta: `${fila.unidad_organizacional.codigo} - ${fila.unidad_organizacional.nombre}`,
        }
      : null) ||
    (idUnidadSeleccionada
      ? {
          valor: idUnidadSeleccionada,
          etiqueta: cargandoUnidades ? "Cargando..." : idUnidadSeleccionada,
        }
      : null);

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
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TextField
          autoFocus
          fullWidth
          required
          label="Nombre"
          value={String(valores.nombre ?? "")}
          onChange={(evento) => cambiar("nombre", evento.target.value)}
          error={Boolean(errores.nombre ?? erroresServidor?.nombre)}
          helperText={
            errores.nombre ?? erroresServidor?.nombre ?? "Máximo 150 caracteres"
          }
          slotProps={{ htmlInput: { maxLength: 150 } }}
          sx={{ mb: 2 }}
        />

        <TextField
          select
          fullWidth
          required
          label="Grupo"
          value={String(valores.grupo ?? "ARANCEL")}
          onChange={(evento) => cambiar("grupo", evento.target.value)}
          error={Boolean(errores.grupo ?? erroresServidor?.grupo)}
          helperText={errores.grupo ?? erroresServidor?.grupo}
          sx={{ mb: 2 }}
        >
          <MenuItem value="ARANCEL">ARANCEL</MenuItem>
          <MenuItem value="TRIBUTARIO">TRIBUTARIO</MenuItem>
        </TextField>

        {String(valores.grupo) === "ARANCEL" && (
          <Autocomplete
            fullWidth
            options={opcionesUnidades}
            loading={cargandoUnidades}
            value={valorUnidad}
            onChange={(_, nuevaUnidad) => {
              cambiar("unidad_organizacional_id", nuevaUnidad?.valor ?? "");
            }}
            getOptionLabel={(option) => option.etiqueta}
            isOptionEqualToValue={(option, value) =>
              option.valor === value.valor
            }
            noOptionsText="No se encontraron unidades"
            loadingText="Cargando unidades..."
            renderOption={(props, option) => {
              const { key, ...opcionProps } = props;
              const datos = option as OpcionSelect & {
                nro_arancel?: string;
                descripcion?: string;
                grupo?: string;
              };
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
                  {datos.nro_arancel ? (
                    <Typography
                      sx={{
                        fontWeight: 800,
                        fontSize: 14,
                        color: "primary.main",
                        lineHeight: 1.3,
                        textAlign: "left",
                        width: "100%",
                      }}
                    >
                      {datos.nro_arancel}
                    </Typography>
                  ) : null}
                  <Typography
                    variant="body2"
                    color="text.primary"
                    sx={{
                      lineHeight: 1.35,
                      textAlign: "left",
                      width: "100%",
                    }}
                  >
                    {datos.descripcion ?? option.etiqueta}
                  </Typography>
                </Box>
              );
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Unidad organizacional"
                placeholder="Escribe para buscar una unidad..."
                error={Boolean(
                  errores.unidad_organizacional_id ??
                  erroresServidor?.unidad_organizacional_id,
                )}
                helperText={
                  errores.unidad_organizacional_id ??
                  erroresServidor?.unidad_organizacional_id ??
                  "Opcional. Busca por código o nombre."
                }
                slotProps={{
                  ...params.slotProps,
                  input: {
                    ...params.slotProps.input,
                    endAdornment: (
                      <>
                        {cargandoUnidades && (
                          <CircularProgress color="inherit" size={18} />
                        )}
                        {params.slotProps.input.endAdornment}
                      </>
                    ),
                  },
                }}
              />
            )}
            sx={{ mb: 2 }}
          />
        )}

        <TextField
          fullWidth
          multiline
          minRows={3}
          label="Descripción"
          value={String(valores.descripcion ?? "")}
          onChange={(evento) => cambiar("descripcion", evento.target.value)}
          error={Boolean(errores.descripcion ?? erroresServidor?.descripcion)}
          helperText={
            errores.descripcion ??
            erroresServidor?.descripcion ??
            "Opcional · Máximo 1000 caracteres"
          }
          slotProps={{ htmlInput: { maxLength: 1000 } }}
        />
      </Box>
    </FormModal>
  );
}

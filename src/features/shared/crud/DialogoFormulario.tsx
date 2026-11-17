/* eslint-disable react-hooks/set-state-in-effect -- El formulario se reinicia al abrirse con otro registro. */
"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormHelperText,
  Grid,
  MenuItem,
  TextField,
} from "@mui/material";
import { FormModal } from "@/common/components/FormModal";
import { LoadingButton } from "@/common/components/LoadingButton";
import {
  validarFormulario,
  type EsquemaFormulario,
} from "@/features/shared/schemas/zod";
import type {
  CampoFormulario,
  OpcionSelect,
  ValorFormulario,
  ValoresFormulario,
} from "./tipos";

/**
 * Módulo: Común / CRUD
 * Archivo: DialogoFormulario.tsx
 *
 * Formulario genérico para altas y ediciones de catálogos. Soporta texto,
 * correo, teléfono, número, fecha, booleano, select y texto multilínea.
 */
export function DialogoFormulario({
  abierto,
  titulo,
  campos,
  valoresIniciales,
  guardando,
  error,
  esquema,
  erroresServidor,
  textoGuardar = "Guardar",
  onCerrar,
  onGuardar,
  opcionesDinamicas,
  cargandoOpciones,
  onBuscarOpciones,
}: {
  abierto: boolean;
  titulo: string;
  campos: CampoFormulario[];
  valoresIniciales: ValoresFormulario;
  guardando: boolean;
  error: string | null;
  /** Esquema Zod del recurso; valida antes de llamar a la Server Action. */
  esquema?: EsquemaFormulario;
  /** Errores por campo devueltos por el servidor. */
  erroresServidor?: Record<string, string>;
  textoGuardar?: string;
  onCerrar: () => void;
  onGuardar: (valores: ValoresFormulario) => Promise<void>;
  opcionesDinamicas?: Record<string, OpcionSelect[]>;
  cargandoOpciones?: Record<string, boolean>;
  onBuscarOpciones?: Record<string, (busqueda: string) => void>;
}) {
  const [valores, setValores] = useState<ValoresFormulario>(valoresIniciales);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const formularioId = "formulario-recurso";
  const claveValores = JSON.stringify(valoresIniciales);

  useEffect(() => {
    if (abierto) {
      setValores(valoresIniciales);
      setErroresCampo({});
    }
    // `claveValores` resume los valores sin depender de su identidad.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, claveValores]);

  // Integra los errores que devuelve la Server Action en el mismo estado
  // local, para que se limpien al corregir el campo.
  useEffect(() => {
    if (erroresServidor && Object.keys(erroresServidor).length > 0) {
      setErroresCampo((previos) => ({ ...previos, ...erroresServidor }));
    }
  }, [erroresServidor]);

  const cambiar = (nombre: string, valor: ValorFormulario) => {
    setValores((previos) => ({ ...previos, [nombre]: valor }));
    setErroresCampo((previos) => {
      if (!previos[nombre]) return previos;
      const siguientes = { ...previos };
      delete siguientes[nombre];
      return siguientes;
    });
  };

  const errorDeCampo = (nombre: string): string | undefined =>
    erroresCampo[nombre];

  return (
    <FormModal
      open={abierto}
      title={titulo}
      onClose={onCerrar}
      maxWidth="sm"
      actions={
        <>
          <Button onClick={onCerrar} color="inherit" disabled={guardando}>
            Cancelar
          </Button>
          <LoadingButton
            type="submit"
            form={formularioId}
            formNoValidate
            variant="contained"
            loading={guardando}
          >
            {textoGuardar}
          </LoadingButton>
        </>
      }
    >
      <Box
        id={formularioId}
        component="form"
        noValidate
        onSubmit={async (evento) => {
          evento.preventDefault();
          if (esquema) {
            const validacion = validarFormulario(esquema, valores);
            if (!validacion.ok) {
              setErroresCampo(validacion.errores);
              return;
            }
          }
          setErroresCampo({});
          await onGuardar(valores);
        }}
      >
        {error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : null}

        <Grid container spacing={2}>
          {campos.map((campo) => {
            const valor = valores[campo.nombre];
            const ancho =
              campo.ancho ??
              (campo.tipo === "multiline" || campo.tipo === "boolean" ? 12 : 6);

            if (campo.tipo === "boolean") {
              return (
                <Grid key={campo.nombre} size={{ xs: 12 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={valor === true}
                        onChange={(evento) =>
                          cambiar(campo.nombre, evento.target.checked)
                        }
                      />
                    }
                    label={campo.etiqueta}
                  />
                  {errorDeCampo(campo.nombre) ? (
                    <FormHelperText error sx={{ ml: 4 }}>
                      {errorDeCampo(campo.nombre)}
                    </FormHelperText>
                  ) : campo.ayuda ? (
                    <Box sx={{ color: "text.secondary", fontSize: 12, ml: 4 }}>
                      {campo.ayuda}
                    </Box>
                  ) : null}
                </Grid>
              );
            }

            if (campo.tipo === "select") {
              const opciones = campo.opcionesDinamicas
                ? (opcionesDinamicas?.[campo.nombre] ?? [])
                : (campo.opciones ?? []);

              const opcionSeleccionada =
                opciones.find((opcion) => opcion.valor === valor) ?? null;

              return (
                <Grid key={campo.nombre} size={{ xs: 12, sm: ancho }}>
                  {campo.buscarOpciones ? (
                    <Autocomplete
                      fullWidth
                      size="small"
                      options={opciones}
                      value={opcionSeleccionada}
                      loading={cargandoOpciones?.[campo.nombre] ?? false}
                      getOptionLabel={(opcion) => opcion.etiqueta}
                      isOptionEqualToValue={(opcion, seleccionado) =>
                        opcion.valor === seleccionado.valor
                      }
                      onInputChange={(_, busqueda, motivo) => {
                        if (motivo === "input") {
                          onBuscarOpciones?.[campo.nombre]?.(busqueda);
                        }
                      }}
                      onChange={(_, nuevaOpcion) =>
                        cambiar(campo.nombre, nuevaOpcion?.valor ?? "")
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={campo.etiqueta}
                          required={campo.requerido}
                          error={Boolean(errorDeCampo(campo.nombre))}
                          helperText={errorDeCampo(campo.nombre) ?? campo.ayuda}
                          placeholder={campo.placeholderBusqueda ?? "Buscar..."}
                        />
                      )}
                      noOptionsText="No se encontraron resultados"
                      loadingText="Buscando unidades..."
                    />
                  ) : (
                    <TextField
                      select
                      fullWidth
                      size="small"
                      label={campo.etiqueta}
                      value={typeof valor === "string" ? valor : ""}
                      onChange={(evento) =>
                        cambiar(campo.nombre, evento.target.value)
                      }
                      required={campo.requerido}
                      error={Boolean(errorDeCampo(campo.nombre))}
                      helperText={errorDeCampo(campo.nombre) ?? campo.ayuda}
                    >
                      <MenuItem value="">
                        <em>Sin seleccionar</em>
                      </MenuItem>

                      {opciones.map((opcion) => (
                        <MenuItem key={opcion.valor} value={opcion.valor}>
                          {opcion.etiqueta}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                </Grid>
              );
            }
            return (
              <Grid key={campo.nombre} size={{ xs: 12, sm: ancho }}>
                <TextField
                  fullWidth
                  size="small"
                  label={campo.etiqueta}
                  type={campo.tipo ?? "text"}
                  value={typeof valor === "string" ? valor : ""}
                  onChange={(evento) =>
                    cambiar(campo.nombre, evento.target.value)
                  }
                  required={campo.requerido}
                  multiline={campo.tipo === "multiline"}
                  rows={campo.tipo === "multiline" ? 3 : undefined}
                  error={Boolean(errorDeCampo(campo.nombre))}
                  slotProps={{
                    htmlInput: {
                      maxLength: campo.maxLength,
                      min: campo.min,
                      max: campo.max,
                      step: campo.step,
                    },
                  }}
                  helperText={errorDeCampo(campo.nombre) ?? campo.ayuda}
                />
              </Grid>
            );
          })}
        </Grid>
      </Box>
    </FormModal>
  );
}

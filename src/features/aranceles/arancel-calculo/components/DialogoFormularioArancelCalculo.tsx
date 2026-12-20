/* eslint-disable react-hooks/set-state-in-effect -- El formulario se reinicia al abrirse con otro registro. */
"use client";

import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormHelperText,
  Grid,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/es";

import { FormModal } from "@/common/components/FormModal";
import { LoadingButton } from "@/common/components/LoadingButton";
import type {
  CampoCalculo,
  FilaListaCalculo,
  ValorCalculo,
  ValoresCalculo,
} from "../tipos-calculo";

function validarRequeridos(
  valores: ValoresCalculo,
  campos: CampoCalculo[],
): Record<string, string> {
  const errores: Record<string, string> = {};

  for (const campo of campos) {
    if (!campo.requerido) continue;

    const valor = valores[campo.nombre];

    if (
      valor === undefined ||
      valor === null ||
      valor === "" ||
      (Array.isArray(valor) && valor.length === 0)
    ) {
      errores[campo.nombre] = "Este campo es obligatorio";
      continue;
    }

    if (campo.tipo === "number" && typeof valor === "string") {
      const n = Number(valor.replace(",", "."));
      if (Number.isNaN(n)) {
        errores[campo.nombre] = "Debe ser un número válido";
      }
    }
  }

  return errores;
}

export function DialogoFormularioCalculo({
  abierto,
  titulo,
  campos,
  valoresIniciales,
  guardando,
  error,
  textoGuardar = "Guardar",
  esEdicion = false,
  onCerrar,
  onGuardar,
  onCambioCampo,
}: {
  abierto: boolean;
  titulo: string;
  campos: CampoCalculo[];
  valoresIniciales: ValoresCalculo;
  guardando: boolean;
  error: string | null;
  textoGuardar?: string;
  esEdicion?: boolean;
  onCerrar: () => void;
  onGuardar: (valores: ValoresCalculo) => Promise<void>;
  onCambioCampo?: (nombre: string, valor: ValorCalculo) => void;
}) {
  const [valores, setValores] = useState<ValoresCalculo>(valoresIniciales);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});

  const formularioId = "formulario-arancel-calculo";
  const claveValores = JSON.stringify(valoresIniciales);

  useEffect(() => {
    if (abierto) {
      const normalizados: ValoresCalculo = {};
      for (const [k, v] of Object.entries(valoresIniciales)) {
        if (typeof v === "number") {
          normalizados[k] = String(v);
        } else if (Array.isArray(v)) {
          normalizados[k] = v as FilaListaCalculo[];
        } else {
          normalizados[k] = v;
        }
      }

      setValores(normalizados);
      setErroresCampo({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, claveValores]);

  const cambiar = (nombre: string, valor: ValorCalculo) => {
    const campo = campos.find((c) => c.nombre === nombre);

    if (esEdicion && campo?.soloLecturaEnEdicion === true) return;

    const normalizado =
      campo?.soloNumeros && typeof valor === "string"
        ? valor.replace(/[^0-9]/g, "")
        : valor;

    setValores((previos) => ({
      ...previos,
      [nombre]: normalizado,
    }));

    setErroresCampo((previos) => {
      if (!previos[nombre]) return previos;
      const siguientes = { ...previos };
      delete siguientes[nombre];
      return siguientes;
    });

    onCambioCampo?.(nombre, normalizado);
  };

  const errorDeCampo = (nombre: string) => erroresCampo[nombre];

  const campoDeshabilitado = (nombre: string) => {
    const campo = campos.find((c) => c.nombre === nombre);
    return guardando || (esEdicion && campo?.soloLecturaEnEdicion === true);
  };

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

          const errores = validarRequeridos(valores, campos);
          if (Object.keys(errores).length > 0) {
            setErroresCampo(errores);
            return;
          }

          setErroresCampo({});
          await onGuardar(valores);
        }}
      >
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
          <Grid container spacing={2}>
            {campos.map((campo) => {
              const valor = valores[campo.nombre];

              if (
                campo.mostrarSi &&
                valores[campo.mostrarSi.campo] !== campo.mostrarSi.valor
              ) {
                return null;
              }

              const ancho =
                campo.ancho ??
                (campo.tipo === "multiline" ||
                campo.tipo === "boolean" ||
                campo.tipo === "lista"
                  ? 12
                  : 6);

              if (campo.tipo === "boolean") {
                return (
                  <Grid key={campo.nombre} size={{ xs: 12 }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={valor === true}
                          disabled={campoDeshabilitado(campo.nombre)}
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
                      <Box
                        sx={{ color: "text.secondary", fontSize: 12, ml: 4 }}
                      >
                        {campo.ayuda}
                      </Box>
                    ) : null}
                  </Grid>
                );
              }

              if (campo.tipo === "lista") {
                const filas: FilaListaCalculo[] = Array.isArray(valor)
                  ? (valor as FilaListaCalculo[])
                  : [];

                const columnas = campo.columnas ?? [];

                const actualizarFila = (
                  indice: number,
                  columna: string,
                  nuevoValor: ValorCalculo,
                ) => {
                  const siguientes: FilaListaCalculo[] = filas.map((fila, i) =>
                    i === indice ? { ...fila, [columna]: nuevoValor } : fila,
                  );
                  cambiar(campo.nombre, siguientes);
                };

                const agregarFila = () => {
                  const nuevaFila: FilaListaCalculo = {
                    ...(campo.filaInicial ?? {}),
                    orden: filas.length + 1,
                  };
                  cambiar(campo.nombre, [...filas, nuevaFila]);
                };

                const eliminarFila = (indice: number) => {
                  cambiar(
                    campo.nombre,
                    filas.filter((_, i) => i !== indice),
                  );
                };

                return (
                  <Grid key={campo.nombre} size={{ xs: 12 }}>
                    <Box
                      sx={{
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 1,
                        p: 1.5,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 1,
                        }}
                      >
                        <Typography variant="subtitle2">
                          {campo.etiqueta}
                        </Typography>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={agregarFila}
                          disabled={campoDeshabilitado(campo.nombre)}
                        >
                          {campo.textoAgregar ?? "Agregar"}
                        </Button>
                      </Box>

                      {filas.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          No hay elementos. Usa el botón para agregar el
                          primero.
                        </Typography>
                      ) : (
                        <Box sx={{ overflowX: "auto" }}>
                          <Box
                            component="table"
                            sx={{
                              width: "100%",
                              borderCollapse: "collapse",
                              "& th, & td": {
                                borderBottom: "1px solid",
                                borderColor: "divider",
                                py: 0.75,
                                px: 0.5,
                                textAlign: "left",
                                fontSize: 13,
                              },
                            }}
                          >
                            <thead>
                              <tr>
                                {columnas.map((col) => (
                                  <th key={col.nombre}>{col.etiqueta}</th>
                                ))}
                                <th style={{ width: 40 }} />
                              </tr>
                            </thead>
                            <tbody>
                              {filas.map((fila, i) => (
                                <tr key={i}>
                                  {columnas.map((col) => {
                                    const valorCelda = fila[col.nombre];
                                    const esNumeroCol = col.tipo === "number";
                                    return (
                                      <td key={col.nombre}>
                                        <TextField
                                          size="small"
                                          type="text"
                                          inputMode={
                                            esNumeroCol ? "decimal" : undefined
                                          }
                                          value={
                                            valorCelda === null ||
                                            valorCelda === undefined
                                              ? ""
                                              : String(valorCelda)
                                          }
                                          onChange={(e) =>
                                            actualizarFila(
                                              i,
                                              col.nombre,
                                              e.target.value,
                                            )
                                          }
                                          required={col.requerido}
                                          disabled={campoDeshabilitado(
                                            campo.nombre,
                                          )}
                                          sx={{ minWidth: 90 }}
                                        />
                                      </td>
                                    );
                                  })}
                                  <td>
                                    <IconButton
                                      size="small"
                                      color="error"
                                      onClick={() => eliminarFila(i)}
                                      disabled={campoDeshabilitado(
                                        campo.nombre,
                                      )}
                                      aria-label="Eliminar fila"
                                    >
                                      <DeleteIcon fontSize="small" />
                                    </IconButton>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </Box>
                        </Box>
                      )}

                      {errorDeCampo(campo.nombre) ? (
                        <FormHelperText error>
                          {errorDeCampo(campo.nombre)}
                        </FormHelperText>
                      ) : campo.ayuda ? (
                        <FormHelperText>{campo.ayuda}</FormHelperText>
                      ) : null}
                    </Box>
                  </Grid>
                );
              }

              if (campo.tipo === "select") {
                const opciones = campo.opciones ?? [];
                const opcionSeleccionada =
                  opciones.find((opcion) => opcion.valor === valor) ?? null;

                return (
                  <Grid key={campo.nombre} size={{ xs: 12, sm: ancho }}>
                    <TextField
                      select
                      fullWidth
                      size="small"
                      label={campo.etiqueta}
                      value={
                        typeof valor === "string"
                          ? valor
                          : typeof valor === "number"
                            ? String(valor)
                            : ""
                      }
                      onChange={(evento) =>
                        cambiar(campo.nombre, evento.target.value)
                      }
                      required={campo.requerido}
                      error={Boolean(errorDeCampo(campo.nombre))}
                      helperText={errorDeCampo(campo.nombre) ?? campo.ayuda}
                      disabled={campoDeshabilitado(campo.nombre)}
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
                  </Grid>
                );
              }

              if (campo.tipo === "date") {
                const valorFecha =
                  typeof valor === "string" && valor ? dayjs(valor) : null;

                return (
                  <Grid key={campo.nombre} size={{ xs: 12, sm: ancho }}>
                    <DatePicker
                      label={campo.etiqueta}
                      value={valorFecha}
                      onChange={(nuevaFecha) => {
                        cambiar(
                          campo.nombre,
                          nuevaFecha && nuevaFecha.isValid()
                            ? nuevaFecha.format("YYYY-MM-DD")
                            : "",
                        );
                      }}
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          size: "small",
                          required: campo.requerido,
                          error: Boolean(errorDeCampo(campo.nombre)),
                          helperText: errorDeCampo(campo.nombre) ?? campo.ayuda,
                          disabled: campoDeshabilitado(campo.nombre),
                        },
                      }}
                    />
                  </Grid>
                );
              }

              const esNumero = campo.tipo === "number";

              return (
                <Grid key={campo.nombre} size={{ xs: 12, sm: ancho }}>
                  <TextField
                    fullWidth
                    size="small"
                    label={campo.etiqueta}
                    type="text"
                    inputMode={esNumero ? "decimal" : undefined}
                    value={
                      valor === null || valor === undefined ? "" : String(valor)
                    }
                    onChange={(evento) =>
                      cambiar(campo.nombre, evento.target.value)
                    }
                    required={campo.requerido}
                    multiline={campo.tipo === "multiline"}
                    rows={campo.tipo === "multiline" ? 3 : undefined}
                    error={Boolean(errorDeCampo(campo.nombre))}
                    disabled={campoDeshabilitado(campo.nombre)}
                    slotProps={{
                      htmlInput: {
                        maxLength: campo.maxLength,
                        min: campo.min,
                        max: campo.max,
                        readOnly: campo.soloLectura,
                      },
                    }}
                    helperText={errorDeCampo(campo.nombre) ?? campo.ayuda}
                  />
                </Grid>
              );
            })}
          </Grid>
        </LocalizationProvider>

        {error ? (
          <FormHelperText error sx={{ mt: 1 }}>
            {error}
          </FormHelperText>
        ) : null}
      </Box>
    </FormModal>
  );
}

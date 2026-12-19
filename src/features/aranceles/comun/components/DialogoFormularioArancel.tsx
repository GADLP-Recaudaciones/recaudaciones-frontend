/* eslint-disable react-hooks/set-state-in-effect -- El formulario se reinicia al abrirse con otro registro. */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  FormHelperText,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/es";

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

function aplicarDerivados(
  valores: ValoresFormulario,
  campos: CampoFormulario[],
  tocados: Set<string>,
): ValoresFormulario {
  let siguientes = valores;
  let cambio = false;

  for (const campo of campos) {
    if (!campo.derivar) continue;
    if (campo.noDerivarSiTocado !== false && tocados.has(campo.nombre))
      continue;

    const nuevo = campo.derivar(siguientes);

    if (siguientes[campo.nombre] !== nuevo) {
      if (!cambio) {
        siguientes = { ...siguientes };
        cambio = true;
      }
      siguientes[campo.nombre] = nuevo;
    }
  }

  return cambio ? siguientes : valores;
}

export function DialogoFormularioArancel({
  abierto,
  titulo,
  campos,
  valoresIniciales,
  guardando,
  error,
  esquema,
  erroresServidor,
  textoGuardar = "Guardar",
  esEdicion = false,
  onCerrar,
  onGuardar,
  opcionesDinamicas,
  cargandoOpciones,
  onBuscarOpciones,
  onBuscarCampo,
}: {
  abierto: boolean;
  titulo: string;
  campos: CampoFormulario[];
  valoresIniciales: ValoresFormulario;
  guardando: boolean;
  error: string | null;
  esquema?: EsquemaFormulario;
  erroresServidor?: Record<string, string>;
  textoGuardar?: string;
  esEdicion?: boolean;
  onCerrar: () => void;
  onGuardar: (valores: ValoresFormulario) => Promise<void>;
  opcionesDinamicas?: Record<string, OpcionSelect[]>;
  cargandoOpciones?: Record<string, boolean>;
  onBuscarOpciones?: Record<string, (busqueda: string) => void | Promise<void>>;
  onBuscarCampo?: (
    nombre: string,
    valor: string,
  ) => Promise<Partial<Record<string, ValorFormulario>> | void>;
}) {
  const [valores, setValores] = useState<ValoresFormulario>(valoresIniciales);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [buscandoCampo, setBuscandoCampo] = useState<string | null>(null);
  const [tocados, setTocados] = useState<Set<string>>(new Set());

  const formularioId = "formulario-recurso";
  const claveValores = JSON.stringify(valoresIniciales);

  useEffect(() => {
    if (abierto) {
      const iniciales = aplicarDerivados(valoresIniciales, campos, new Set());

      const normalizados: ValoresFormulario = {};
      for (const [k, v] of Object.entries(iniciales)) {
        normalizados[k] = typeof v === "number" ? String(v) : v;
      }

      setTocados(new Set());
      setValores(normalizados);
      setErroresCampo({});
      setBuscandoCampo(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, claveValores]);

  /**
   * Valores iniciales de los campos que son `campoOrigen` de algún
   * `previewAsync`.
   */
  const origenInicial = useMemo(
    () =>
      campos
        .filter((c) => c.previewAsync)
        .reduce<Record<string, string>>((acc, c) => {
          acc[c.previewAsync!.campoOrigen] = String(
            valoresIniciales[c.previewAsync!.campoOrigen] ?? "",
          );
          return acc;
        }, {}),
    [campos, valoresIniciales],
  );

  /**
   * Clave derivada de los valores actuales de los `campoOrigen` de los
   * `previewAsync`. Cambia solo cuando alguno de esos orígenes cambia.
   */
  const claveOrigenes = useMemo(
    () =>
      campos
        .filter((c) => c.previewAsync)
        .map(
          (c) =>
            `${c.nombre}:${c.previewAsync!.campoOrigen}:${
              valores[c.previewAsync!.campoOrigen] ?? ""
            }`,
        )
        .join("|"),
    [campos, valores],
  );

  /**
   * Dispara los `previewAsync` cuando:
   * - El `campoOrigen` cambia respecto al valor inicial, o
   * - El campo destino está vacío (creación / DialogoNuevoDetalleArancel).
   *
   * Se ejecuta al abrir el formulario y cuando `claveOrigenes` cambia.
   * Sin `previewsDisparados`: el `useEffect` ya se encarga de no
   * re-dispararse en re-renders (porque `claveOrigenes` no cambia).
   */
  useEffect(() => {
    if (!abierto) return;

    let cancelado = false;

    const ejecutar = async () => {
      for (const campo of campos) {
        if (!campo.previewAsync) continue;

        const origen = campo.previewAsync.campoOrigen;
        const valorOrigen = String(valores[origen] ?? "");
        const valorInicial = origenInicial[origen] ?? "";
        const valorDestino = String(valores[campo.nombre] ?? "");

        // Si el origen no tiene valor, limpiar el destino
        if (!valorOrigen) {
          if (!cancelado) {
            setValores((previos) => ({
              ...previos,
              [campo.nombre]: "",
            }));
          }
          continue;
        }

        // Disparar si:
        // - El origen cambió respecto al inicial
        // - O el campo destino está vacío (creación / DialogoNuevoDetalleArancel)
        const origenCambio = valorOrigen !== valorInicial;
        const destinoVacio = !valorDestino;

        if (!origenCambio && !destinoVacio) {
          continue;
        }

        try {
          const resultado = await campo.previewAsync.calcular(valorOrigen);

          if (!cancelado) {
            setValores((previos) => ({
              ...previos,
              [campo.nombre]: resultado,
            }));
          }
        } catch {
          if (!cancelado) {
            setValores((previos) => ({
              ...previos,
              [campo.nombre]: "",
            }));
          }
        }
      }
    };

    void ejecutar();

    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, claveOrigenes, origenInicial]);

  useEffect(() => {
    if (erroresServidor && Object.keys(erroresServidor).length > 0) {
      setErroresCampo((previos) => ({
        ...previos,
        ...erroresServidor,
      }));
    }
  }, [erroresServidor]);

  const cambiar = (nombre: string, valor: ValorFormulario) => {
    const campo = campos.find((c) => c.nombre === nombre);

    // Si es edición y el campo es solo lectura en edición, no permitir cambios
    if (esEdicion && campo?.soloLecturaEnEdicion === true) return;

    const normalizado =
      campo?.mayusculas && typeof valor === "string"
        ? valor.toUpperCase()
        : valor;

    setTocados((previos) => {
      const siguientes = new Set(previos);
      siguientes.add(nombre);
      return siguientes;
    });

    setValores((previos) => {
      const siguientes: ValoresFormulario = {
        ...previos,
        [nombre]: normalizado,
      };

      const valorOrigen = String(normalizado ?? "");

      campos.forEach((campo) => {
        if (campo.generarAlCambiar?.campoOrigen === nombre) {
          siguientes[campo.nombre] =
            campo.generarAlCambiar.generar(valorOrigen);
        }
      });

      const tocadosActuales = new Set(tocados);
      tocadosActuales.add(nombre);

      return aplicarDerivados(siguientes, campos, tocadosActuales);
    });

    setErroresCampo((previos) => {
      if (!previos[nombre]) return previos;

      const siguientes = { ...previos };
      delete siguientes[nombre];
      return siguientes;
    });
  };

  const buscarCampo = async (nombre: string) => {
    const campo = campos.find((c) => c.nombre === nombre);
    if (esEdicion && campo?.soloLecturaEnEdicion === true) return;
    if (!onBuscarCampo || buscandoCampo || guardando) return;

    const valor = String(valores[nombre] ?? "").trim();

    if (!valor) {
      setErroresCampo((previos) => ({
        ...previos,
        [nombre]: "Ingresa un username o CI para buscar.",
      }));
      return;
    }

    setBuscandoCampo(nombre);

    try {
      const resultado = await onBuscarCampo(nombre, valor);

      if (resultado) {
        const valoresEncontrados: Record<string, ValorFormulario> = {};

        for (const [campo, valorEncontrado] of Object.entries(resultado)) {
          if (valorEncontrado !== undefined) {
            valoresEncontrados[campo] = valorEncontrado;
          }
        }

        setValores((previos) => ({
          ...previos,
          ...valoresEncontrados,
        }));

        setErroresCampo((previos) => {
          const siguientes = { ...previos };

          Object.keys(valoresEncontrados).forEach((campo) => {
            delete siguientes[campo];
          });

          return siguientes;
        });
      }
    } catch {
      setErroresCampo((previos) => ({
        ...previos,
        [nombre]: "No fue posible realizar la búsqueda.",
      }));
    } finally {
      setBuscandoCampo(null);
    }
  };

  const errorDeCampo = (nombre: string) => erroresCampo[nombre];

  // En edición, solo se deshabilitan los campos con `soloLecturaEnEdicion: true`
  const campoDeshabilitado = (nombre: string) => {
    const campo = campos.find((c) => c.nombre === nombre);
    return (
      guardando ||
      (esEdicion && campo?.soloLecturaEnEdicion === true) ||
      (buscandoCampo !== null && buscandoCampo !== nombre)
    );
  };

  return (
    <FormModal
      open={abierto}
      title={titulo}
      onClose={onCerrar}
      maxWidth="sm"
      actions={
        <>
          <Button
            onClick={onCerrar}
            color="inherit"
            disabled={guardando || buscandoCampo !== null}
          >
            Cancelar
          </Button>

          <LoadingButton
            type="submit"
            form={formularioId}
            formNoValidate
            variant="contained"
            loading={guardando || buscandoCampo !== null}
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
          if (buscandoCampo) return;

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
                (campo.tipo === "multiline" || campo.tipo === "boolean"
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
                        disabled={campoDeshabilitado(campo.nombre)}
                        getOptionLabel={(opcion) => opcion.etiqueta}
                        // La key debe ser el id: las etiquetas pueden repetirse.
                        getOptionKey={(opcion) => opcion.valor}
                        isOptionEqualToValue={(opcion, seleccionado) =>
                          opcion.valor === seleccionado.valor
                        }
                        onInputChange={(_, busqueda, motivo) => {
                          if (esEdicion) return;
                          if (motivo === "input") {
                            onBuscarOpciones?.[campo.nombre]?.(busqueda);
                          } else if (motivo === "reset" || motivo === "clear") {
                            onBuscarOpciones?.[campo.nombre]?.("");
                          }
                        }}
                        onChange={(_, nuevaOpcion) =>
                          cambiar(campo.nombre, nuevaOpcion?.valor ?? "")
                        }
                        renderOption={(props, opcion) => {
                          const { key, ...opcionProps } = props;
                          const datos = opcion as OpcionSelect & {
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
                                {datos.descripcion ?? opcion.etiqueta}
                              </Typography>
                              {datos.grupo ? (
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  sx={{
                                    lineHeight: 1.2,
                                    textAlign: "left",
                                    width: "100%",
                                  }}
                                >
                                  {datos.grupo}
                                </Typography>
                              ) : null}
                            </Box>
                          );
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label={campo.etiqueta}
                            required={campo.requerido}
                            error={Boolean(errorDeCampo(campo.nombre))}
                            helperText={
                              errorDeCampo(campo.nombre) ?? campo.ayuda
                            }
                            placeholder={
                              campo.placeholderBusqueda ?? "Buscar..."
                            }
                          />
                        )}
                        noOptionsText="No se encontraron resultados"
                        loadingText="Buscando..."
                      />
                    ) : (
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
                    )}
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

              const permiteBuscar =
                campo.buscarAlPresionarEnter && Boolean(onBuscarCampo);

              return (
                <Grid key={campo.nombre} size={{ xs: 12, sm: ancho }}>
                  <TextField
                    fullWidth
                    size="small"
                    label={campo.etiqueta}
                    type={campo.tipo ?? "text"}
                    value={typeof valor === "string" ? valor : ""}
                    onChange={(evento) => {
                      const valor = campo.soloNumeros
                        ? evento.target.value.replace(/[^0-9]/g, "")
                        : evento.target.value;

                      cambiar(campo.nombre, valor);
                    }}
                    onKeyDown={(evento) => {
                      if (
                        evento.key === "Enter" &&
                        permiteBuscar &&
                        !evento.shiftKey
                      ) {
                        evento.preventDefault();
                        void buscarCampo(campo.nombre);
                      }
                    }}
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
                        step: campo.step,
                        readOnly:
                          campo.soloLectura ||
                          (esEdicion && campo.soloLecturaEnEdicion === true),
                      },
                      input: {
                        endAdornment:
                          buscandoCampo === campo.nombre ? (
                            <CircularProgress size={18} />
                          ) : undefined,
                      },
                    }}
                    helperText={
                      buscandoCampo === campo.nombre
                        ? "Buscando información en LDAP..."
                        : (errorDeCampo(campo.nombre) ?? campo.ayuda)
                    }
                  />
                </Grid>
              );
            })}
          </Grid>
        </LocalizationProvider>
      </Box>
    </FormModal>
  );
}

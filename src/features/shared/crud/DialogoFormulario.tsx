/* eslint-disable react-hooks/set-state-in-effect -- El formulario se reinicia al abrirse con otro registro. */
"use client";

import { useEffect, useRef, useState } from "react";
import {
  Autocomplete,
  Alert,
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
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";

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
  onBuscarCampo,
  esEdicion = false,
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
  onCerrar: () => void;
  onGuardar: (valores: ValoresFormulario) => Promise<void>;
  opcionesDinamicas?: Record<string, OpcionSelect[]>;
  cargandoOpciones?: Record<string, boolean>;
  onBuscarOpciones?: Record<string, (busqueda: string) => void | Promise<void>>;
  onBuscarCampo?: (
    nombre: string,
    valor: string,
  ) => Promise<Partial<Record<string, ValorFormulario>> | void>;
  esEdicion?: boolean;
}) {
  const [valores, setValores] = useState<ValoresFormulario>(valoresIniciales);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [buscandoCampo, setBuscandoCampo] = useState<string | null>(null);
  const [tocados, setTocados] = useState<Set<string>>(new Set());

  const formularioId = "formulario-recurso";
  const claveValores = JSON.stringify(valoresIniciales);

  /**
   * Marca los campos remotos que ya dispararon su carga inicial
   * para no repetir la búsqueda cada vez que se re-renderiza el diálogo.
   */
  const inicializadosRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (abierto) {
      setTocados(new Set());
      setValores(aplicarDerivados(valoresIniciales, campos, new Set()));
      setErroresCampo({});
      setBuscandoCampo(null);
      inicializadosRef.current = new Set();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, claveValores]);

  /**
   * Carga inicial de opciones remotas: al abrir el diálogo se dispara
   * una búsqueda vacía por cada campo `buscarOpciones` que aún no tenga
   * opciones, para que el desplegable muestre datos sin exigir que el
   * usuario escriba.
   */
  useEffect(() => {
    if (!abierto) return;

    for (const campo of campos) {
      if (!campo.buscarOpciones) continue;
      if (inicializadosRef.current.has(campo.nombre)) continue;

      const cargador = onBuscarOpciones?.[campo.nombre];
      if (!cargador) continue;

      const yaCargado = (opcionesDinamicas?.[campo.nombre] ?? []).length > 0;
      if (yaCargado) {
        inicializadosRef.current.add(campo.nombre);
        continue;
      }

      inicializadosRef.current.add(campo.nombre);
      void cargador("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, campos]);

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
        {error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : null}
        <Grid container spacing={2}>
          {campos
            .filter((campo) => !campo.soloCreacion || !esEdicion)
            .filter((campo) => !campo.soloEdicion || esEdicion)
            .map((campo) => {
            const valor = valores[campo.nombre];

            if (
              campo.mostrarSi &&
              valores[campo.mostrarSi.campo] !== campo.mostrarSi.valor
            ) {
              return null;
            }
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
                        disabled:
                          guardando ||
                          (buscandoCampo !== null &&
                            buscandoCampo !== campo.nombre),
                      },
                    }}
                  />
                </Grid>
              );
            }

            if (campo.tipo === "select") {
              const opciones = campo.opcionesDinamicas
                ? (opcionesDinamicas?.[campo.nombre] ?? [])
                : (campo.opciones ?? []);

              const opcionSeleccionada =
                opciones.find((opcion) => opcion.valor === valor) ?? null;
              const multiples = campo.seleccionMultiple && !esEdicion;
              const opcionesSeleccionadas = opciones.filter((opcion) =>
                Array.isArray(valor) ? valor.includes(opcion.valor) : false,
              );

              return (
                <Grid key={campo.nombre} size={{ xs: 12, sm: ancho }}>
                  {campo.buscarOpciones && multiples ? (
                    <Autocomplete
                      multiple
                      fullWidth
                      size="small"
                      options={opciones}
                      value={opcionesSeleccionadas}
                      loading={cargandoOpciones?.[campo.nombre] ?? false}
                      getOptionLabel={(opcion) => opcion.etiqueta}
                      isOptionEqualToValue={(opcion, seleccionado) =>
                        opcion.valor === seleccionado.valor
                      }
                      renderOption={(props, opcion, { selected }) => {
                        const { key, ...optionProps } = props;
                        return (
                          <li key={key} {...optionProps}>
                            <Checkbox
                              checked={selected}
                              tabIndex={-1}
                              disableRipple
                              size="small"
                              sx={{ mr: 1 }}
                            />
                            {opcion.etiqueta}
                          </li>
                        );
                      }}
                      onInputChange={(_, busqueda, motivo) => {
                        if (motivo === "input") {
                          onBuscarOpciones?.[campo.nombre]?.(busqueda);
                        }
                      }}
                      onChange={(_, nuevasOpciones) =>
                        cambiar(
                          campo.nombre,
                          nuevasOpciones.map((opcion) => opcion.valor),
                        )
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
                      loadingText="Buscando..."
                    />
                  ) : campo.buscarOpciones ? (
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
                      renderOption={(props, opcion) => {
                        const { key, ...opcionProps } = props;
                        const datos = opcion as OpcionSelect & {
                          nro_arancel?: string;
                          descripcion?: string;
                          grupo?: string;
                        };
                        const tieneDetalle = Boolean(
                          datos.nro_arancel || datos.descripcion || datos.grupo,
                        );
                        if (!tieneDetalle) {
                          return (
                            <li key={key} {...opcionProps}>
                              {opcion.etiqueta}
                            </li>
                          );
                        }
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
                          helperText={errorDeCampo(campo.nombre) ?? campo.ayuda}
                          placeholder={campo.placeholderBusqueda ?? "Buscar..."}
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
                  onChange={(evento) =>
                    cambiar(campo.nombre, evento.target.value)
                  }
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
                  disabled={
                    guardando ||
                    (buscandoCampo !== null && buscandoCampo !== campo.nombre)
                  }
                  slotProps={{
                    htmlInput: {
                      maxLength: campo.maxLength,
                      min: campo.min,
                      max: campo.max,
                      step: campo.step,
                      readOnly: campo.soloLectura,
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
      </Box>
    </FormModal>
  );
}

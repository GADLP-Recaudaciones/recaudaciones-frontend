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
} from "@/features/shared/crud/tipos";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { obtenerUnidadesDeUsuarioAction } from "../acciones";
import SearchIcon from "@mui/icons-material/Search";

/**
 * Módulo: Seguridad / Usuarios
 * Archivo: DialogoFormularioUsuarios.tsx
 *
 * Opción de búsqueda LDAP: la prop `buscarOpcionesLDAP` permite al
 * diálogo mostrar un Autocomplete remoto sobre el campo `username`.
 * No modifica los tipos genéricos de `shared/crud/tipos.ts`.
 *
 * Campo `unidad_organizacional_ids`: se renderiza como Autocomplete
 * múltiple con búsqueda, chips y checkbox visual, más un botón
 * "Seleccionar todas / Quitar todas" encima. Mismo comportamiento
 * que antes + check por opción.
 */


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

export function DialogoFormularioUsuarios({
  fila,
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
  ocultarCampos,
  esAdmin = false,
}: {
  fila: { id: string } | null;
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
  /**
   * Nombres de campos que no deben renderizarse. Se usa para ocultar
   * sucursal y ventanilla cuando el usuario es administrador.
   */
  ocultarCampos?: string[];
  esAdmin?: boolean;
}) {
  const [valores, setValores] = useState<ValoresFormulario>(valoresIniciales);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [buscandoCampo, setBuscandoCampo] = useState<string | null>(null);
  const [tocados, setTocados] = useState<Set<string>>(new Set());
  const [cargandoRelaciones, setCargandoRelaciones] = useState(false);

  // Texto de búsqueda controlado para no perderlo al cambiar las opciones
  const [textosBusqueda, setTextosBusqueda] = useState<Record<string, string>>({});

  // Caché de etiquetas para que los chips no muestren UUID al buscar
  const [opcionesSeleccionadasCache, setOpcionesSeleccionadasCache] = useState<
    Record<string, Record<string, OpcionSelect>>
  >({});

  // Opciones del autocomplete de LDAP.

    const [busquedaLDAP, setBusquedaLDAP] = useState("");
  const [datosCargados, setDatosCargados] = useState(false);

  const formularioId = "formulario-usuario";
  const claveValores = JSON.stringify(valoresIniciales);

  const inicializadosRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!abierto || !fila) return;
    let vivo = true;

    setCargandoRelaciones(true);
    obtenerUnidadesDeUsuarioAction(fila.id)
      .then((res) => {
        if (!vivo) return;
        if (res.ok) {
          const unidades = res.unidades ?? [];

          setValores((prev) => ({
            ...prev,
            unidad_organizacional_ids: unidades.map((u) => u.id),
          }));

          const nuevosCache: Record<string, { valor: string; etiqueta: string }> = {};
          for (const u of unidades) {
            nuevosCache[u.id] = {
              valor: u.id,
              etiqueta: `${u.codigo} - ${u.nombre}`,
            };
          }

          setOpcionesSeleccionadasCache((prev) => ({
            ...prev,
            unidad_organizacional_ids: {
              ...(prev.unidad_organizacional_ids ?? {}),
              ...nuevosCache,
            },
          }));
        }
      })
      .finally(() => {
        if (vivo) setCargandoRelaciones(false);
      });

    return () => { vivo = false; };
  }, [abierto, fila]);

  useEffect(() => {
    if (abierto) {
      setTocados(new Set());
      setValores(aplicarDerivados(valoresIniciales, campos, new Set()));
      setErroresCampo({});
      setBuscandoCampo(null);
      setTextosBusqueda({});
      /*
       * En edición, el campo `username` debe mostrar el valor guardado.
       * Se inicializa el texto del Autocomplete con el username actual
       * para que el usuario lo vea, sin disparar la búsqueda remota
       * (el useEffect de búsqueda solo se activa al teclear 2+ chars).
       */
      const usernameInicial =
        typeof valoresIniciales.username === "string"
          ? valoresIniciales.username
          : "";
      setBusquedaLDAP(usernameInicial);
      setDatosCargados(false); // <-- Agregado
      inicializadosRef.current = new Set();
      
      const cacheInicial: Record<string, Record<string, OpcionSelect>> = {};
      for (const campo of campos) {
        if (campo.opcionesDinamicas && opcionesDinamicas?.[campo.nombre]) {
          cacheInicial[campo.nombre] = {};
          for (const opcion of opcionesDinamicas[campo.nombre]) {
            cacheInicial[campo.nombre][opcion.valor] = opcion;
          }
        }
      }
      setOpcionesSeleccionadasCache(cacheInicial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, claveValores]);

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

  // Búsqueda remota LDAP con debounce sobre el campo `username`.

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

        // Si encontramos datos (por ejemplo el correo o el nombre), bloqueamos la edición
        if (Object.keys(valoresEncontrados).length > 0) {
          setDatosCargados(true);
        }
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

  if (cargandoRelaciones) {
    return (
      <FormModal open={abierto} title={titulo} onClose={onCerrar}>
        <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
          <CircularProgress />
        </Box>
      </FormModal>
    );
  }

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
            .filter((campo) => !ocultarCampos?.includes(campo.nombre))
            .filter((campo) => !(esAdmin && ["sucursal_id", "ventanilla"].includes(campo.nombre)))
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

            /*
             * Campo `username` con búsqueda LDAP:
             * Si el diálogo recibió `buscarOpcionesLDAP` y el campo
             * tiene `buscarAlPresionarEnter`, se renderiza como
             * Autocomplete remoto. Al seleccionar una opción, se
             * rellenan los demás campos del usuario.
             */
            if (campo.nombre === "username" && onBuscarCampo) {
              return (
                <Grid key={campo.nombre} size={{ xs: 12, sm: ancho }}>
                  <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                    <TextField
                      fullWidth
                      size="small"
                      label={campo.etiqueta}
                      required={campo.requerido}
                      value={busquedaLDAP}
                      onChange={(evento) => {
                        setBusquedaLDAP(evento.target.value);
                        // Guardamos el valor en el formulario para que buscarCampo lo encuentre
                        cambiar(campo.nombre, evento.target.value);
                      }}
                      error={Boolean(errorDeCampo(campo.nombre))}
                      helperText={
                        errorDeCampo(campo.nombre) ??
                        campo.ayuda ??
                        "Escribe username o CI y presiona Buscar."
                      }
                      placeholder="Username o CI..."
                      onKeyDown={(evento) => {
                        if (evento.key === "Enter" && !evento.shiftKey) {
                          evento.preventDefault();
                          void buscarCampo(campo.nombre);
                        }
                      }}
                    />
                    <Button
                      variant="outlined"
                      onClick={() => void buscarCampo(campo.nombre)}
                      disabled={buscandoCampo === campo.nombre || guardando}
                      sx={{ height: 40, minWidth: 110, flexShrink: 0 }}
                      startIcon={
                        buscandoCampo === campo.nombre ? (
                          <CircularProgress size={20} />
                        ) : (
                          <SearchIcon />
                        )
                      }
                    >
                      Buscar
                    </Button>
                  </Box>
                </Grid>
              );
            }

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
              const multiples = campo.seleccionMultiple;

              const mapaOpciones = new Map<string, OpcionSelect>();
              for (const opcion of opciones) mapaOpciones.set(opcion.valor, opcion);
              
              const cacheCampo = opcionesSeleccionadasCache[campo.nombre] ?? {};
              for (const [id, opcion] of Object.entries(cacheCampo)) {
                if (!mapaOpciones.has(id)) mapaOpciones.set(id, opcion);
              }

              const opcionesConSeleccion = Array.from(mapaOpciones.values());

              const opcionesSeleccionadas = opcionesConSeleccion.filter(
                (opcion) =>
                  Array.isArray(valor) ? valor.includes(opcion.valor) : false,
              );

              /*
               * Campo `unidad_organizacional_ids`:
               * Autocomplete múltiple con búsqueda + chips + checkbox
               * visual por opción, más un botón "Seleccionar todas /
               * Quitar todas" encima. Se conserva el comportamiento
               * original del Autocomplete y solo se agrega el check.
               */
              if (campo.nombre === "unidad_organizacional_ids" && multiples) {
                const todasSeleccionadas =
                  opcionesConSeleccion.length > 0 &&
                  opcionesConSeleccion.every((opcion) =>
                    opcionesSeleccionadas.some(
                      (sel) => sel.valor === opcion.valor,
                    ),
                  );

                return (
                  <Grid key={campo.nombre} size={{ xs: 12, sm: ancho }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        flexWrap: "wrap",
                        mb: 0.5,
                      }}
                    >
                      <Box
                        sx={{
                          color: "text.secondary",
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {campo.etiqueta}
                        {campo.requerido ? " *" : ""}
                      </Box>
                      {opcionesConSeleccion.length > 0 ? (
                        <Button
                          size="small"
                          onClick={() =>
                            cambiar(
                              campo.nombre,
                              todasSeleccionadas
                                ? []
                                : opcionesConSeleccion.map(
                                    (opcion) => opcion.valor,
                                  ),
                            )
                          }
                          disabled={
                            guardando ||
                            (cargandoOpciones?.[campo.nombre] ?? false)
                          }
                        >
                          {todasSeleccionadas
                            ? "Quitar todas"
                            : "Seleccionar todas"}
                        </Button>
                      ) : null}
                    </Box>

                    <Autocomplete
                      multiple
                      fullWidth
                      size="small"
                      options={opcionesConSeleccion}
                      value={opcionesSeleccionadas}
                      loading={cargandoOpciones?.[campo.nombre] ?? false}
                      disableCloseOnSelect
                      disableListWrap
                      clearOnBlur={false}
                      inputValue={textosBusqueda[campo.nombre] ?? ""}
                      onInputChange={(_, busqueda, motivo) => {
                        if (motivo === "reset") return;
                        setTextosBusqueda((previos) => ({
                          ...previos,
                          [campo.nombre]: busqueda,
                        }));
                        onBuscarOpciones?.[campo.nombre]?.(busqueda);
                      }}
                      getOptionLabel={(opcion) => opcion.etiqueta}
                      isOptionEqualToValue={(opcion, seleccionado) =>
                        opcion.valor === seleccionado.valor
                      }
                      renderOption={(props, opcion, { selected }) => {
                        const { key, ...optionProps } = props;
                        const datos = opcion as OpcionSelect & {
                          nro_arancel?: string;
                          descripcion?: string;
                        };
                        return (
                          <Box
                            component="li"
                            key={key}
                            {...optionProps}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              textAlign: "left",
                              width: "100%",
                              gap: 1,
                              py: 0.75,
                              px: 1,
                            }}
                          >
                            <Checkbox
                              size="small"
                              checked={selected}
                              tabIndex={-1}
                              disableRipple
                              sx={{ p: 0.5, flexShrink: 0 }}
                            />
                            {datos.nro_arancel ? (
                              <Typography
                                sx={{
                                  fontWeight: 800,
                                  fontSize: 14,
                                  color: "primary.main",
                                  flexShrink: 0,
                                  lineHeight: 1.3,
                                }}
                              >
                                {datos.nro_arancel}
                              </Typography>
                            ) : null}
                            {datos.nro_arancel && datos.descripcion ? (
                              <Typography
                                color="text.secondary"
                                sx={{ flexShrink: 0, lineHeight: 1.3 }}
                              >
                                ·
                              </Typography>
                            ) : null}
                            <Typography
                              variant="body2"
                              color="text.primary"
                              sx={{
                                lineHeight: 1.35,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {datos.descripcion ?? opcion.etiqueta}
                            </Typography>
                          </Box>
                        );
                      }}
                      onChange={(_, nuevasOpciones) => {
                        setOpcionesSeleccionadasCache((previos) => ({
                          ...previos,
                          [campo.nombre]: {
                            ...(previos[campo.nombre] ?? {}),
                            ...Object.fromEntries(
                              nuevasOpciones.map((op) => [op.valor, op])
                            ),
                          },
                        }));

                        cambiar(
                          campo.nombre,
                          nuevasOpciones.map((opcion) => opcion.valor),
                        );
                      }}
                      onKeyDown={(evento) => {
                        const texto = textosBusqueda[campo.nombre] ?? "";
                        if (
                          evento.key === "Backspace" &&
                          texto.length > 0
                        ) {
                          evento.stopPropagation();
                        }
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
                  </Grid>
                );
              }

              return (
                <Grid key={campo.nombre} size={{ xs: 12, sm: ancho }}>
                  {campo.buscarOpciones && multiples ? (
                    <Autocomplete
                      multiple
                      fullWidth
                      size="small"
                      options={opcionesConSeleccion}
                      value={opcionesSeleccionadas}
                      loading={cargandoOpciones?.[campo.nombre] ?? false}
                      disableCloseOnSelect
                      disableListWrap
                      clearOnBlur={false}
                      inputValue={textosBusqueda[campo.nombre] ?? ""}
                      onInputChange={(_, busqueda, motivo) => {
                        if (motivo === "reset") return;
                        setTextosBusqueda((previos) => ({
                          ...previos,
                          [campo.nombre]: busqueda,
                        }));
                        onBuscarOpciones?.[campo.nombre]?.(busqueda);
                      }}
                      getOptionLabel={(opcion) => opcion.etiqueta}
                      isOptionEqualToValue={(opcion, seleccionado) =>
                        opcion.valor === seleccionado.valor
                      }
                      renderOption={(props, opcion, { selected }) => {
                        const { key, ...optionProps } = props;
                        return (
                          <li 
                            key={key} 
                            {...optionProps}
                            style={{ 
                              ...optionProps.style, 
                              opacity: selected ? 0.5 : 1 
                            }}
                          >
                            {opcion.etiqueta} {selected && "(Seleccionado)"}
                          </li>
                        );
                      }}
                      onChange={(_, nuevasOpciones) => {
                        setOpcionesSeleccionadasCache((previos) => ({
                          ...previos,
                          [campo.nombre]: {
                            ...(previos[campo.nombre] ?? {}),
                            ...Object.fromEntries(
                              nuevasOpciones.map((op) => [op.valor, op])
                            ),
                          },
                        }));
                        
                        cambiar(
                          campo.nombre,
                          nuevasOpciones.map((opcion) => opcion.valor),
                        );
                      }}
                      onKeyDown={(evento) => {
                        const texto = textosBusqueda[campo.nombre] ?? "";
                        if (
                          evento.key === "Backspace" &&
                          texto.length > 0
                        ) {
                          evento.stopPropagation();
                        }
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
                  ) : campo.buscarOpciones ? (
                    <Autocomplete
                      fullWidth
                      size="small"
                      options={opciones}
                      value={opcionSeleccionada}
                      loading={cargandoOpciones?.[campo.nombre] ?? false}
                      clearOnBlur={false}
                      inputValue={textosBusqueda[campo.nombre] ?? ""}
                      onInputChange={(_, busqueda, motivo) => {
                        if (motivo === "reset") return;
                        setTextosBusqueda((previos) => ({
                          ...previos,
                          [campo.nombre]: busqueda,
                        }));
                        onBuscarOpciones?.[campo.nombre]?.(busqueda);
                      }}
                      onChange={(_, nuevaOpcion) => {
                        cambiar(campo.nombre, nuevaOpcion?.valor ?? "");
                        setTextosBusqueda((previos) => ({
                          ...previos,
                          [campo.nombre]: "",
                        }));
                      }}
                      getOptionLabel={(opcion) => opcion.etiqueta}
                      isOptionEqualToValue={(opcion, seleccionado) =>
                        opcion.valor === seleccionado.valor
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
                  disabled={!esEdicion && ["email", "ci"].includes(campo.nombre) && datosCargados}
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
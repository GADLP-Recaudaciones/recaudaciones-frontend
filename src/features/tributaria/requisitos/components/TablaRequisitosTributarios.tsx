/* eslint-disable react-hooks/set-state-in-effect -- Carga opciones remotas para los selectores al montar el CRUD. */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, MenuItem, TextField } from "@mui/material";
import type { ParametrosListado } from "@/features/seguridad/comun/tipos";
import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario, OpcionSelect } from "@/features/shared/crud/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { listarRequisitosCatalogoAction } from "@/features/catalogos/requisitos/acciones";
import type { RequisitoCatalogo } from "@/features/catalogos/requisitos/tipos";
import { listarTiposTramiteAction } from "@/features/tramites/acciones";
import type { TipoTramite } from "@/features/tramites/tipos";
import {
  actualizarRequisitoTributarioSchema,
  requisitoTributarioSchema,
} from "../schemas/requisito-tributario.schema";
import {
  actualizarRequisitoTributarioAction,
  cambiarEstadoRequisitoTributarioAction,
  crearRequisitoTributarioAction,
  listarRequisitosTributariosAction,
} from "../acciones";
import type { RequisitoTributario } from "../tipos";

const CAMPOS: CampoFormulario[] = [
  {
    nombre: "tipo_tramite_id",
    etiqueta: "Tipo de trámite Tributario",
    tipo: "select",
    requerido: true,
    ancho: 12,
    opcionesDinamicas: true,
    buscarOpciones: true,
    placeholderBusqueda: "Buscar tipo de trámite…",
  },
  {
    nombre: "requisito_ids",
    etiqueta: "Requisito del catálogo",
    tipo: "select",
    requerido: true,
    ancho: 12,
    opcionesDinamicas: true,
    buscarOpciones: true,
    seleccionMultiple: true,
    soloCreacion: true,
    placeholderBusqueda: "Buscar requisito…",
  },
  {
    nombre: "requisito_id",
    etiqueta: "Requisito del catálogo",
    tipo: "select",
    requerido: true,
    ancho: 12,
    opcionesDinamicas: true,
    buscarOpciones: true,
    soloEdicion: true,
    placeholderBusqueda: "Buscar requisito…",
  },
  {
    nombre: "orden",
    etiqueta: "Orden de presentación",
    tipo: "number",
    requerido: true,
    min: 0,
    step: 1,
    ancho: 6,
  },
];

export function TablaRequisitosTributarios() {
  const [tipos, setTipos] = useState<TipoTramite[]>([]);
  const [opcionesTipo, setOpcionesTipo] = useState<OpcionSelect[]>([]);
  const [opcionesRequisito, setOpcionesRequisito] = useState<OpcionSelect[]>([]);
  const [cargandoTipo, setCargandoTipo] = useState(false);
  const [cargandoRequisito, setCargandoRequisito] = useState(false);
  const [errorOpciones, setErrorOpciones] = useState<string | null>(null);

  const cargarTipos = useCallback(async (busqueda = "") => {
    setCargandoTipo(true);
    try {
      const resultado = await listarTiposTramiteAction("TRIBUTARIO");
      if (!resultado.ok) {
        setErrorOpciones(resultado.mensaje);
        setOpcionesTipo([]);
        return;
      }
      setTipos(resultado.tipos);
      const criterio = busqueda.trim().toLocaleLowerCase("es-BO");
      setOpcionesTipo(
        resultado.tipos
          .filter((tipo) => !criterio || tipo.nombre.toLocaleLowerCase("es-BO").includes(criterio))
          .map((tipo) => ({ valor: tipo.id, etiqueta: `${tipo.nombre} · TRIBUTARIO` })),
      );
      setErrorOpciones(null);
    } catch {
      setErrorOpciones("No se pudieron cargar los tipos de trámite Tributario.");
      setOpcionesTipo([]);
    } finally {
      setCargandoTipo(false);
    }
  }, []);

  const cargarRequisitos = useCallback(async (busqueda = "") => {
    setCargandoRequisito(true);
    try {
      const resultado = await listarRequisitosCatalogoAction({
        page: 1,
        limit: 100,
        search: busqueda || undefined,
        status: "ACTIVO",
        sortBy: "nombre",
        sortOrder: "ASC",
      });
      if (!resultado.ok) {
        setErrorOpciones(resultado.mensaje);
        setOpcionesRequisito([]);
        return;
      }
      const nuevasOpciones = resultado.pagina.items.map((requisito: RequisitoCatalogo) => ({
          valor: requisito.id,
          etiqueta: `${requisito.nombre} · ${requisito.codigo}`,
        }));
      setOpcionesRequisito((actuales) => {
        const opcionesPorId = new Map(actuales.map((opcion) => [opcion.valor, opcion]));
        nuevasOpciones.forEach((opcion) => opcionesPorId.set(opcion.valor, opcion));
        return [...opcionesPorId.values()];
      });
      setErrorOpciones(null);
    } catch {
      setErrorOpciones("No se pudieron cargar los requisitos del catálogo.");
      setOpcionesRequisito([]);
    } finally {
      setCargandoRequisito(false);
    }
  }, []);

  useEffect(() => {
    void cargarTipos();
    void cargarRequisitos();
  }, [cargarRequisitos, cargarTipos]);

  const columnas = useMemo<GridColDef<RequisitoTributario>[]>(
    () => [
      { field: "tipo_tramite_nombre", headerName: "Tipo de trámite", minWidth: 220, flex: 1 },
      { field: "requisito_nombre", headerName: "Requisito", minWidth: 250, flex: 1.2 },
      { field: "requisito_codigo", headerName: "Código", minWidth: 140, flex: 0.6 },
      { field: "orden", headerName: "Orden", minWidth: 100, flex: 0.4 },
      {
        field: "estado",
        headerName: "Estado",
        minWidth: 110,
        sortable: false,
        renderCell: (params) => <EtiquetaEstado estado={params.row.estado} />,
      },
    ],
    [],
  );

  return (
    <>
      {errorOpciones ? <Alert severity="error" sx={{ mb: 2 }}>{errorOpciones}</Alert> : null}
      {tipos.length === 0 && !errorOpciones ? (
        <Alert severity="info" sx={{ mb: 2 }}>
          Registre primero un tipo de trámite activo del grupo TRIBUTARIO en el catálogo `tramite.tipo_tramite`.
        </Alert>
      ) : null}
      <TablaRecurso<RequisitoTributario>
        cargar={listarRequisitosTributariosAction}
        columnas={columnas}
        campos={CAMPOS}
        valoresIniciales={(fila) => ({
          tipo_tramite_id: fila?.tipo_tramite_id ?? "",
          requisito_id: fila?.requisito_id ?? "",
          requisito_ids: [],
          orden: fila?.orden ?? 0,
        })}
        esquema={requisitoTributarioSchema}
        esquemaEdicion={actualizarRequisitoTributarioSchema}
        crear={crearRequisitoTributarioAction}
        actualizar={actualizarRequisitoTributarioAction}
        cambiarEstado={cambiarEstadoRequisitoTributarioAction}
        permisos={{
          crear: PERMISOS.requisitoGestionar,
          editar: PERMISOS.requisitoGestionar,
          estado: PERMISOS.requisitoGestionar,
        }}
        etiquetaCrear="Nuevo requisito tributario"
        etiquetaEntidad="requisito tributario"
        searchPlaceholder="Buscar por tipo, nombre o código de requisito…"
        mostrarRefrescar
        erroresServidorComoToast
        opcionesDinamicas={{
          tipo_tramite_id: opcionesTipo,
          requisito_ids: opcionesRequisito,
          requisito_id: opcionesRequisito,
        }}
        cargandoOpciones={{
          tipo_tramite_id: cargandoTipo,
          requisito_ids: cargandoRequisito,
          requisito_id: cargandoRequisito,
        }}
        onBuscarOpciones={{
          tipo_tramite_id: cargarTipos,
          requisito_ids: cargarRequisitos,
          requisito_id: cargarRequisitos,
        }}
        filtrosDinamicos={(parametros, actualizarFiltro) => (
          <TextField
            select
            size="small"
            label="Tipo de trámite"
            value={(parametros as ParametrosListado & { tipo_tramite_id?: string }).tipo_tramite_id ?? ""}
            onChange={(evento) => actualizarFiltro("tipo_tramite_id", evento.target.value || undefined)}
            sx={{ minWidth: 240 }}
          >
            <MenuItem value="">Todos los tipos</MenuItem>
            {tipos.map((tipo) => <MenuItem key={tipo.id} value={tipo.id}>{tipo.nombre}</MenuItem>)}
          </TextField>
        )}
      />
    </>
  );
}

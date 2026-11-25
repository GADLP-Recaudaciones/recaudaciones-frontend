/* eslint-disable react-hooks/set-state-in-effect -- Carga el catálogo de tipos para el filtro y formulario. */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, MenuItem, TextField } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { TablaRecurso } from "@/features/shared/crud/TablaRecurso";
import type { CampoFormulario, OpcionSelect } from "@/features/shared/crud/tipos";
import type { ParametrosListado } from "@/features/seguridad/comun/tipos";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";
import { listarTiposTramiteAction } from "@/features/tramites/acciones";
import type { TipoTramite } from "@/features/tramites/tipos";
import {
  actualizarAlicuotaAction,
  cambiarEstadoAlicuotaAction,
  crearAlicuotaAction,
  listarAlicuotasAction,
} from "../acciones";
import { alicuotaSchema } from "../schemas/alicuota.schema";
import type { AlicuotaTributaria } from "../tipos";

type ParametrosAlicuotas = ParametrosListado & { tipo_tramite_id?: string };

const CAMPOS: CampoFormulario[] = [
  {
    nombre: "tipo_tramite_id",
    etiqueta: "Tipo de trámite · TRIBUTARIO",
    tipo: "select",
    requerido: true,
    ancho: 12,
    opcionesDinamicas: true,
    buscarOpciones: true,
    placeholderBusqueda: "Buscar tipo de trámite…",
  },
  {
    nombre: "parentesco",
    etiqueta: "Parentesco",
    requerido: true,
    maxLength: 50,
    ancho: 6,
    ayuda: "Indique el parentesco al que se aplica la alícuota.",
  },
  {
    nombre: "porcentaje",
    etiqueta: "Porcentaje (0.015 = 1,5 %)",
    tipo: "number",
    requerido: true,
    min: 0,
    max: 99.9999,
    step: 0.0001,
    ancho: 6,
    ayuda: "Use hasta cuatro decimales; se guarda como proporción.",
  },
  {
    nombre: "vigente_desde",
    etiqueta: "Vigente desde",
    tipo: "date",
    requerido: true,
    ancho: 6,
  },
  {
    nombre: "vigente_hasta",
    etiqueta: "Vigente hasta",
    tipo: "date",
    ancho: 6,
    ayuda: "Opcional. Déjelo vacío si la vigencia no tiene fecha de cierre.",
  },
];

function fechaLegible(fecha: string | null): string {
  if (!fecha) return "Sin fecha de cierre";
  const [anio, mes, dia] = fecha.slice(0, 10).split("-");
  return `${dia}/${mes}/${anio}`;
}

function porcentajeLegible(valor: string): string {
  const porcentaje = Number(valor) * 100;
  return `${porcentaje.toLocaleString("es-BO", { maximumFractionDigits: 4 })} %`;
}

export function TablaAlicuotas() {
  const [tipos, setTipos] = useState<TipoTramite[]>([]);
  const [opcionesTipo, setOpcionesTipo] = useState<OpcionSelect[]>([]);
  const [cargandoTipos, setCargandoTipos] = useState(false);
  const [errorTipos, setErrorTipos] = useState<string | null>(null);

  const cargarTipos = useCallback(async (busqueda = "") => {
    setCargandoTipos(true);
    try {
      const resultado = await listarTiposTramiteAction("TRIBUTARIO");
      if (!resultado.ok) {
        setErrorTipos(resultado.mensaje);
        setTipos([]);
        setOpcionesTipo([]);
        return;
      }
      setTipos(resultado.tipos);
      const filtro = busqueda.trim().toLocaleLowerCase("es-BO");
      setOpcionesTipo(
        resultado.tipos
          .filter((tipo) => !filtro || tipo.nombre.toLocaleLowerCase("es-BO").includes(filtro))
          .map((tipo) => ({ valor: tipo.id, etiqueta: `${tipo.nombre} · TRIBUTARIO` })),
      );
      setErrorTipos(null);
    } catch {
      setErrorTipos("No se pudieron cargar los tipos de trámite Tributario.");
      setTipos([]);
      setOpcionesTipo([]);
    } finally {
      setCargandoTipos(false);
    }
  }, []);

  useEffect(() => {
    void cargarTipos();
  }, [cargarTipos]);

  const columnas = useMemo<GridColDef<AlicuotaTributaria>[]>(
    () => [
      { field: "tipo_tramite_nombre", headerName: "Tipo de trámite", minWidth: 220, flex: 1 },
      { field: "parentesco", headerName: "Parentesco", minWidth: 170, flex: 0.8 },
      {
        field: "porcentaje",
        headerName: "Porcentaje",
        minWidth: 130,
        flex: 0.55,
        valueFormatter: (value) => porcentajeLegible(String(value ?? "0")),
      },
      {
        field: "vigente_desde",
        headerName: "Vigente desde",
        minWidth: 140,
        flex: 0.6,
        valueFormatter: (value) => fechaLegible(String(value ?? "")),
      },
      {
        field: "vigente_hasta",
        headerName: "Vigente hasta",
        minWidth: 150,
        flex: 0.65,
        valueFormatter: (value) => fechaLegible(value ? String(value) : null),
      },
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
      {errorTipos ? <Alert severity="error" sx={{ mb: 2 }}>{errorTipos}</Alert> : null}
      {tipos.length === 0 && !errorTipos ? (
        <Alert severity="info" sx={{ mb: 2 }}>
          Registre primero un tipo de trámite activo del grupo TRIBUTARIO para configurar sus alícuotas.
        </Alert>
      ) : null}
      <TablaRecurso<AlicuotaTributaria>
        cargar={listarAlicuotasAction}
        columnas={columnas}
        campos={CAMPOS}
        valoresIniciales={(fila) => ({
          tipo_tramite_id: fila?.tipo_tramite_id ?? "",
          parentesco: fila?.parentesco ?? "",
          porcentaje: fila?.porcentaje ?? "",
          vigente_desde: fila?.vigente_desde?.slice(0, 10) ?? "",
          vigente_hasta: fila?.vigente_hasta?.slice(0, 10) ?? "",
        })}
        esquema={alicuotaSchema}
        crear={crearAlicuotaAction}
        actualizar={actualizarAlicuotaAction}
        cambiarEstado={cambiarEstadoAlicuotaAction}
        permisos={{
          crear: PERMISOS.tipoTramiteTributarioCrear,
          editar: PERMISOS.tipoTramiteTributarioEditar,
          estado: PERMISOS.tipoTramiteTributarioEstado,
        }}
        etiquetaCrear="Nueva alícuota"
        etiquetaEntidad="alícuota"
        searchPlaceholder="Buscar por tipo de trámite o parentesco…"
        mostrarRefrescar
        erroresServidorComoToast
        opcionesDinamicas={{ tipo_tramite_id: opcionesTipo }}
        cargandoOpciones={{ tipo_tramite_id: cargandoTipos }}
        onBuscarOpciones={{ tipo_tramite_id: cargarTipos }}
        filtrosDinamicos={(parametros, actualizarFiltro) => (
          <TextField
            select
            size="small"
            label="Tipo de trámite"
            value={(parametros as ParametrosAlicuotas).tipo_tramite_id ?? ""}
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

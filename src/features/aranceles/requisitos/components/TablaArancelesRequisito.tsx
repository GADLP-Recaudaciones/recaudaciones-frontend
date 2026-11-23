"use client";

import { useCallback, useMemo, useState } from "react";
import { Stack } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";

import type {
  CampoFormulario,
  OpcionSelect,
  ValoresFormulario,
} from "@/features/shared/crud/tipos";

import { useToast } from "@/common/components/ToastProvider";
import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { SelectorEstado } from "@/features/seguridad/comun/components/SelectorEstado";
import { PERMISOS } from "@/features/seguridad/comun/constantes";

import type { ArancelRequisito, ArancelRequisitoBulkDto } from "../tipos";

import {
  actualizarArancelRequisitoAction,
  cambiarEstadoArancelRequisitoAction,
  crearArancelRequisitoEnBloqueAction,
  listarArancelesRequisitoAction,
} from "../acciones";

import { arancelRequisitoSchema } from "../schemas/arancel-requisito.schema";
import { DialogoArancelRequisitoBloque } from "./DialogoArancelRequisitoBloque";

import { ArancelDetalle } from "../../detalles/tipos";
import { RequisitoCatalogo } from "@/features/catalogos/requisitos/tipos";

import { listarArancelesDetalleAction } from "../../detalles/acciones";
import { listarRequisitosCatalogoAction } from "@/features/catalogos/requisitos/acciones";
import { TablaRecursoArancel } from "../../comun/components/TablaRecursoArancel";

const CAMPOS: CampoFormulario[] = [
  {
    nombre: "arancel_detalle_id",
    etiqueta: "Detalle del arancel",
    tipo: "select",
    requerido: true,
    ancho: 12,
    opcionesDinamicas: true,
    buscarOpciones: true,
    placeholderBusqueda: "Buscar detalle del arancel...",
  },
  {
    nombre: "requisito_id",
    etiqueta: "Requisito",
    tipo: "select",
    requerido: true,
    ancho: 12,
    opcionesDinamicas: true,
    buscarOpciones: true,
    placeholderBusqueda: "Buscar requisito...",
  },
  {
    nombre: "orden",
    etiqueta: "Orden",
    tipo: "number",
    requerido: true,
    min: 1,
    max: 32767,
    step: 1,
  },
];

export function TablaArancelesRequisito() {
  const toast = useToast();

  // Forzar actualización de la tabla
  const [tablaKey, setTablaKey] = useState(0);

  // Opciones dinámicas
  const [opcionesDetalle, setOpcionesDetalle] = useState<OpcionSelect[]>([]);
  const [opcionesRequisitos, setOpcionesRequisitos] = useState<OpcionSelect[]>(
    [],
  );

  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [cargandoRequisitos, setCargandoRequisitos] = useState(false);

  // Creación en bloque
  const [bloqueAbierto, setBloqueAbierto] = useState(false);
  const [guardandoBloque, setGuardandoBloque] = useState(false);
  const [errorBloque, setErrorBloque] = useState<string | null>(null);
  const [erroresBloque, setErroresBloque] = useState<Record<string, string>>(
    {},
  );

  // Cargar detalles del arancel
  const cargarDetalle = useCallback(
    async (search = "") => {
      setCargandoDetalle(true);

      try {
        const resultado = await listarArancelesDetalleAction({
          page: 1,
          limit: 50,
          search,
          status: "ACTIVO",
        });

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        setOpcionesDetalle(
          resultado.pagina.items.map((d: ArancelDetalle) => ({
            valor: d.id,
            etiqueta: `${d.nro_arancel} - ${d.descripcion}`,
          })),
        );
      } catch {
        toast.error("No fue posible cargar los detalles del arancel.");
      } finally {
        setCargandoDetalle(false);
      }
    },
    [toast],
  );

  // Cargar requisitos
  const cargarRequisitos = useCallback(
    async (search = "") => {
      setCargandoRequisitos(true);

      try {
        const resultado = await listarRequisitosCatalogoAction({
          page: 1,
          limit: 50,
          search,
          status: "ACTIVO",
        });

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        setOpcionesRequisitos(
          resultado.pagina.items.map((r: RequisitoCatalogo) => ({
            valor: r.id,
            etiqueta: `${r.descripcion}`,
          })),
        );
      } catch {
        toast.error("No fue posible cargar los requisitos.");
      } finally {
        setCargandoRequisitos(false);
      }
    },
    [toast],
  );

  // Abrir creación en bloque
  const abrirBloque = useCallback(() => {
    setErrorBloque(null);
    setErroresBloque({});

    void cargarDetalle("");
    void cargarRequisitos("");

    setBloqueAbierto(true);
  }, [cargarDetalle, cargarRequisitos]);

  // Columnas
  const columnas = useMemo<GridColDef<ArancelRequisito>[]>(
    () => [
      {
        field: "nro_arancel",
        headerName: "N.º de arancel",
        minWidth: 140,
        flex: 0.8,
      },
      {
        field: "descripcion_arancel",
        headerName: "Descripción del arancel",
        minWidth: 220,
        flex: 1.2,
      },
      {
        field: "codigo_requisito",
        headerName: "Código requisito",
        minWidth: 150,
        flex: 0.7,
      },
      {
        field: "descripcion_requisito",
        headerName: "Descripción del requisito",
        minWidth: 260,
        flex: 1.4,
      },
      {
        field: "orden",
        headerName: "Orden",
        minWidth: 90,
        flex: 0.4,
      },
      {
        field: "estado",
        headerName: "Estado",
        minWidth: 110,
        flex: 0.5,
        sortable: false,
        renderCell: (p) => <EtiquetaEstado estado={p.row.estado} />,
      },
      {
        field: "responsable_creacion",
        headerName: "Creado por",
        minWidth: 150,
        flex: 0.8,
        valueGetter: (_v, f) => f._user_created ?? "—",
      },
      {
        field: "_user_created",
        headerName: "Creado por",
        minWidth: 150,
        flex: 0.7,
        sortable: false,
        valueFormatter: (value) => value || "—",
      },
      {
        field: "_created_at",
        headerName: "Fecha de creación",
        minWidth: 180,
        flex: 0.8,
        sortable: false,
        valueFormatter: (value) =>
          value ? new Date(value).toLocaleString("es-BO") : "—",
      },
      {
        field: "_updated_at",
        headerName: "Última actualización",
        minWidth: 220,
        flex: 1,
        sortable: false,
        valueFormatter: (value) =>
          value ? new Date(value).toLocaleString("es-BO") : "—",
      },
    ],
    [],
  );

  // Valores iniciales para edición
  const valoresIniciales = useCallback(
    (fila: ArancelRequisito | null): ValoresFormulario => ({
      arancel_detalle_id: fila?.arancel_detalle_id ?? "",
      requisito_id: fila?.requisito_id ?? "",
      orden: fila ? String(fila.orden) : "1",
    }),
    [],
  );

  // Actualizar registro
  const actualizar = useCallback(
    async (id: string, valores: ValoresFormulario) => {
      return actualizarArancelRequisitoAction(id, {
        arancel_detalle_id: String(valores.arancel_detalle_id),
        requisito_id: String(valores.requisito_id),
        orden: Number(valores.orden),
      });
    },
    [],
  );

  // Cambiar estado
  const cambiarEstado = useCallback(async (id: string) => {
    return cambiarEstadoArancelRequisitoAction(id);
  }, []);

  // Guardar creación masiva
  const guardarBloque = async (payload: ArancelRequisitoBulkDto) => {
    setGuardandoBloque(true);
    setErrorBloque(null);
    setErroresBloque({});

    try {
      const resultado = await crearArancelRequisitoEnBloqueAction(payload);

      if (resultado.ok) {
        toast.success(resultado.mensaje);

        setBloqueAbierto(false);
        setTablaKey((actual) => actual + 1);
      } else {
        // Mostrar el error general del servidor mediante Toast.
        toast.error(resultado.mensaje);

        // Si existen errores por campo, mostrarlos también.
        if (resultado.errores && Object.keys(resultado.errores).length > 0) {
          const mensajes = Object.values(resultado.errores);

          mensajes.forEach((mensaje) => {
            toast.error(mensaje);
          });
        }
      }
    } catch {
      toast.error("No fue posible asociar los requisitos.");
    } finally {
      setGuardandoBloque(false);
    }
  };
  return (
    <>
      <TablaRecursoArancel<ArancelRequisito>
        key={tablaKey}
        cargar={listarArancelesRequisitoAction}
        esquema={arancelRequisitoSchema}
        columnas={columnas}
        campos={CAMPOS}
        valoresIniciales={valoresIniciales}
        crear={actualizarArancelRequisitoAction.bind(null, "")}
        actualizar={actualizar}
        cambiarEstado={cambiarEstado}
        ocultarEditar={(fila) => fila.estado === "INACTIVO"}
        permisos={{
          crear: PERMISOS.arancelRequisitoGestionar,
          editar: PERMISOS.arancelRequisitoGestionar,
          estado: PERMISOS.arancelRequisitoGestionar,
        }}
        etiquetaCrear="Asociar requisitos"
        etiquetaEntidad="requisito del arancel"
        searchPlaceholder="Buscar arancel o requisito..."
        mostrarRefrescar
        erroresServidorComoToast
        opcionesDinamicas={{
          arancel_detalle_id: opcionesDetalle,
          requisito_id: opcionesRequisitos,
        }}
        cargandoOpciones={{
          arancel_detalle_id: cargandoDetalle,
          requisito_id: cargandoRequisitos,
        }}
        onBuscarOpciones={{
          arancel_detalle_id: cargarDetalle,
          requisito_id: cargarRequisitos,
        }}
        abrirCreacionEnBloque={abrirBloque}
        filtrosDinamicos={(_parametros, actualizarFiltro) => (
          <Stack
            direction="row"
            useFlexGap
            sx={{
              gap: 1,
              flexWrap: "wrap",
              alignItems: "center",
              minWidth: 0,
            }}
          >
            <SelectorEstado
              valor="TODOS"
              onChange={(v) => actualizarFiltro("status", v)}
            />
          </Stack>
        )}
      />

      <DialogoArancelRequisitoBloque
        abierto={bloqueAbierto}
        arancelesDetalle={opcionesDetalle}
        cargandoDetalle={cargandoDetalle}
        requisitosCatalogo={opcionesRequisitos}
        cargandoRequisitos={cargandoRequisitos}
        onBuscarDetalle={cargarDetalle}
        onBuscarRequisitos={cargarRequisitos}
        guardando={guardandoBloque}
        error={errorBloque}
        erroresCampo={erroresBloque}
        onCerrar={() => {
          if (!guardandoBloque) {
            setBloqueAbierto(false);
          }
        }}
        onGuardar={guardarBloque}
      />
    </>
  );
}

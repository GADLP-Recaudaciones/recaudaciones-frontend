"use client";

import { useCallback, useMemo, useState } from "react";
import { Alert, Stack } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";

import { DataTable } from "@/common/components/DataTable";
import { ConfirmDialog } from "@/common/components/ConfirmDialog";
import { useToast } from "@/common/components/ToastProvider";

import { DialogoFormulario } from "@/features/shared/crud/DialogoFormulario";
import type {
  CampoFormulario,
  OpcionSelect,
  ValoresFormulario,
} from "@/features/shared/crud/tipos";

import { texto } from "@/features/shared/schemas/campos";

import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { SelectorEstado } from "@/features/seguridad/comun/components/SelectorEstado";
import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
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

function valoresDe(fila: ArancelRequisito | null): Record<string, string> {
  return {
    arancel_detalle_id: fila?.arancel_detalle_id ?? "",
    requisito_id: fila?.requisito_id ?? "",
    orden: fila ? String(fila.orden) : "1",
  };
}

export function TablaArancelesRequisito() {
  const { puede } = useSession();
  const toast = useToast();

  const listado = useListadoSeguridad(listarArancelesRequisitoAction, {
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "DESC",
  });

  // ------- Opciones para los selects -------
  const [opcionesDetalle, setOpcionesDetalle] = useState<OpcionSelect[]>([]);
  const [opcionesRequisitos, setOpcionesRequisitos] = useState<OpcionSelect[]>(
    [],
  );

  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [cargandoRequisitos, setCargandoRequisitos] = useState(false);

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
      } finally {
        setCargandoDetalle(false);
      }
    },
    [toast],
  );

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
            etiqueta: `${r.codigo} - ${r.descripcion}`,
          })),
        );
      } finally {
        setCargandoRequisitos(false);
      }
    },
    [toast],
  );

  // ------- Edición (individual) -------
  const [formulario, setFormulario] = useState<{
    abierto: boolean;
    fila: ArancelRequisito | null;
  }>({ abierto: false, fila: null });

  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});

  // ------- Creación (bloque) -------
  const [bloqueAbierto, setBloqueAbierto] = useState(false);
  const [guardandoBloque, setGuardandoBloque] = useState(false);
  const [errorBloque, setErrorBloque] = useState<string | null>(null);
  const [erroresBloque, setErroresBloque] = useState<Record<string, string>>(
    {},
  );

  // ------- Cambio de estado -------
  const [porCambiarEstado, setPorCambiarEstado] =
    useState<ArancelRequisito | null>(null);
  const [cambiandoEstado, setCambiandoEstado] = useState(false);

  const abrirEdicion = useCallback(
    (fila: ArancelRequisito) => {
      setErrorFormulario(null);
      setErroresCampo({});
      void cargarDetalle("");
      void cargarRequisitos("");
      setFormulario({ abierto: true, fila });
    },
    [cargarDetalle, cargarRequisitos],
  );

  const abrirBloque = useCallback(() => {
    setErrorBloque(null);
    setErroresBloque({});
    void cargarDetalle("");
    void cargarRequisitos("");
    setBloqueAbierto(true);
  }, [cargarDetalle, cargarRequisitos]);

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
      { field: "orden", headerName: "Orden", minWidth: 90, flex: 0.4 },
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
        field: "acciones",
        type: "actions",
        headerName: "Acciones",
        width: 110,
        sortable: false,
        filterable: false,
        getActions: (p) => {
          const acciones = [];
          if (puede(PERMISOS.arancelRequisitoGestionar)) {
            acciones.push(
              <GridActionsCellItem
                key="editar"
                icon={<EditOutlinedIcon />}
                label="Editar"
                onClick={() => abrirEdicion(p.row)}
              />,
            );
            acciones.push(
              <GridActionsCellItem
                key="estado"
                icon={
                  p.row.estado === "ACTIVO" ? (
                    <BlockOutlinedIcon />
                  ) : (
                    <CheckCircleOutlineOutlinedIcon />
                  )
                }
                label={p.row.estado === "ACTIVO" ? "Desactivar" : "Activar"}
                onClick={() => setPorCambiarEstado(p.row)}
              />,
            );
          }
          return acciones;
        },
      },
    ],
    [puede, abrirEdicion],
  );

  const guardarEdicion = async (valores: ValoresFormulario) => {
    setGuardando(true);
    setErrorFormulario(null);
    setErroresCampo({});

    try {
      if (!formulario.fila) return;

      const datos = {
        arancel_detalle_id: texto(valores.arancel_detalle_id),
        requisito_id: texto(valores.requisito_id),
        orden: Number(valores.orden),
      };

      const resultado = await actualizarArancelRequisitoAction(
        formulario.fila.id,
        datos,
      );

      if (resultado.ok) {
        toast.success(resultado.mensaje);
        setFormulario({ abierto: false, fila: null });
        setErroresCampo({});
        listado.recargar();
      } else {
        setErrorFormulario(resultado.mensaje);
        setErroresCampo(resultado.errores ?? {});
      }
    } finally {
      setGuardando(false);
    }
  };

  const guardarBloque = async (payload: ArancelRequisitoBulkDto) => {
    setGuardandoBloque(true);
    setErrorBloque(null);
    setErroresBloque({});

    try {
      const resultado = await crearArancelRequisitoEnBloqueAction(payload);

      if (resultado.ok) {
        toast.success(resultado.mensaje);
        setBloqueAbierto(false);
        listado.recargar();
      } else {
        setErrorBloque(resultado.mensaje);
        setErroresBloque(resultado.errores ?? {});
      }
    } finally {
      setGuardandoBloque(false);
    }
  };

  const confirmarCambioEstado = async () => {
    if (!porCambiarEstado) return;
    setCambiandoEstado(true);

    try {
      const resultado = await cambiarEstadoArancelRequisitoAction(
        porCambiarEstado.id,
      );

      if (resultado.ok) {
        toast.success(resultado.mensaje);
        listado.recargar();
      } else {
        toast.error(resultado.mensaje);
      }

      setPorCambiarEstado(null);
    } finally {
      setCambiandoEstado(false);
    }
  };

  return (
    <>
      {listado.error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {listado.error}
        </Alert>
      ) : null}

      <DataTable<ArancelRequisito>
        rows={listado.filas}
        columns={columnas}
        loading={listado.cargando}
        meta={listado.paginacion}
        search={String(listado.parametros.search ?? "")}
        onSearchChange={(v) => listado.actualizarFiltro("search", v)}
        searchPlaceholder="Buscar arancel o requisito..."
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(m) =>
          listado.cambiarOrden(
            m[0]?.field,
            m[0]?.sort === "asc" ? "ASC" : "DESC",
          )
        }
        onCreate={
          puede(PERMISOS.arancelRequisitoGestionar) ? abrirBloque : undefined
        }
        createLabel="Asociar requisitos"
        extraToolbar={
          <Stack
            direction="row"
            useFlexGap
            sx={{
              gap: 1,
              flexWrap: "wrap",
              alignItems: "center",
              minWidth: 0,
              width: "100%",
            }}
          >
            <SelectorEstado
              valor={String(listado.parametros.status ?? "TODOS")}
              onChange={(v) => listado.actualizarFiltro("status", v)}
            />
          </Stack>
        }
      />

      {/* Edición individual */}
      <DialogoFormulario
        abierto={formulario.abierto}
        titulo="Editar requisito del arancel"
        campos={CAMPOS}
        valoresIniciales={valoresDe(formulario.fila)}
        guardando={guardando}
        error={errorFormulario}
        esquema={arancelRequisitoSchema}
        erroresServidor={erroresCampo}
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
        textoGuardar="Guardar cambios"
        onCerrar={() => {
          if (!guardando) {
            setErroresCampo({});
            setFormulario({ abierto: false, fila: null });
          }
        }}
        onGuardar={guardarEdicion}
      />

      {/* Creación en bloque */}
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
          if (!guardandoBloque) setBloqueAbierto(false);
        }}
        onGuardar={guardarBloque}
      />

      <ConfirmDialog
        open={porCambiarEstado !== null}
        title={
          porCambiarEstado?.estado === "ACTIVO"
            ? "Desactivar requisito del arancel"
            : "Activar requisito del arancel"
        }
        message={
          porCambiarEstado
            ? `¿Confirmas ${
                porCambiarEstado.estado === "ACTIVO" ? "desactivar" : "activar"
              } el requisito ${porCambiarEstado.descripcion_requisito}?`
            : ""
        }
        confirmLabel={
          porCambiarEstado?.estado === "ACTIVO" ? "Desactivar" : "Activar"
        }
        confirmColor={
          porCambiarEstado?.estado === "ACTIVO" ? "error" : "success"
        }
        loading={cambiandoEstado}
        onCancel={() => setPorCambiarEstado(null)}
        onConfirm={confirmarCambioEstado}
      />
    </>
  );
}

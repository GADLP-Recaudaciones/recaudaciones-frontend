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
  ValoresFormulario,
} from "@/features/shared/crud/tipos";

import { texto } from "@/features/shared/schemas/campos";

import { EtiquetaEstado } from "@/features/seguridad/comun/components/EtiquetaEstado";
import { SelectorEstado } from "@/features/seguridad/comun/components/SelectorEstado";
import { useSession } from "@/features/seguridad/auth/components/SessionProvider";
import { useListadoSeguridad } from "@/features/seguridad/comun/hooks/useListadoSeguridad";
import { PERMISOS } from "@/features/seguridad/comun/constantes";

import type { ArancelRequisito } from "../tipos";

import {
  actualizarArancelRequisitoAction,
  cambiarEstadoArancelRequisitoAction,
  crearArancelRequisitoAction,
  listarArancelesRequisitoAction,
} from "../acciones";

import { useArancelOpciones } from "../../comun/components/ArancelOpciones";
import { arancelRequisitoSchema } from "../schemas/arancel-requisito.schema";

const CAMPOS: CampoFormulario[] = [
  {
    nombre: "arancel_detalle_id",
    etiqueta: "Detalle del arancel",
    tipo: "select",
    requerido: true,
    ancho: 12,
    opcionesDinamicas: true,
  },
  {
    nombre: "requisito_id",
    etiqueta: "Requisito",
    tipo: "select",
    requerido: true,
    ancho: 12,
    opcionesDinamicas: true,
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

  const { arancelesDetalle, requisitosCatalogo } = useArancelOpciones();

  const listado = useListadoSeguridad(listarArancelesRequisitoAction, {
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "DESC",
  });

  const [formulario, setFormulario] = useState<{
    abierto: boolean;
    fila: ArancelRequisito | null;
  }>({
    abierto: false,
    fila: null,
  });

  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});

  const [porCambiarEstado, setPorCambiarEstado] =
    useState<ArancelRequisito | null>(null);

  const [cambiandoEstado, setCambiandoEstado] = useState(false);

  /**
   * Abre el formulario para crear o editar.
   */
  const abrirFormulario = useCallback((fila: ArancelRequisito | null) => {
    setErrorFormulario(null);
    setErroresCampo({});

    setFormulario({
      abierto: true,
      fila,
    });
  }, []);

  /**
   * Columnas del listado.
   */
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
        renderCell: (parametros) => (
          <EtiquetaEstado estado={parametros.row.estado} />
        ),
      },
      {
        field: "responsable_creacion",
        headerName: "Creado por",
        minWidth: 150,
        flex: 0.8,
        valueGetter: (_valor, fila) => fila.responsable_creacion ?? "—",
      },
      {
        field: "acciones",
        type: "actions",
        headerName: "Acciones",
        width: 110,
        sortable: false,
        filterable: false,
        getActions: (parametros) => {
          const acciones = [];

          if (puede(PERMISOS.arancelRequisitoGestionar)) {
            acciones.push(
              <GridActionsCellItem
                key="editar"
                icon={<EditOutlinedIcon />}
                label="Editar"
                onClick={() => abrirFormulario(parametros.row)}
              />,
            );

            acciones.push(
              <GridActionsCellItem
                key="estado"
                icon={
                  parametros.row.estado === "ACTIVO" ? (
                    <BlockOutlinedIcon />
                  ) : (
                    <CheckCircleOutlineOutlinedIcon />
                  )
                }
                label={
                  parametros.row.estado === "ACTIVO" ? "Desactivar" : "Activar"
                }
                onClick={() => setPorCambiarEstado(parametros.row)}
              />,
            );
          }

          return acciones;
        },
      },
    ],
    [puede, abrirFormulario],
  );

  /**
   * Crear o actualizar requisito asociado.
   */
  const guardar = async (valores: ValoresFormulario) => {
    setGuardando(true);
    setErrorFormulario(null);
    setErroresCampo({});

    try {
      const datos = {
        arancel_detalle_id: texto(valores.arancel_detalle_id),
        requisito_id: texto(valores.requisito_id),
        orden: Number(valores.orden),
      };

      const resultado = formulario.fila
        ? await actualizarArancelRequisitoAction(formulario.fila.id, datos)
        : await crearArancelRequisitoAction(datos);

      if (resultado.ok) {
        toast.success(resultado.mensaje);

        setFormulario({
          abierto: false,
          fila: null,
        });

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

  /**
   * Activar o desactivar requisito asociado.
   */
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
        onSearchChange={(valor) => listado.actualizarFiltro("search", valor)}
        searchPlaceholder="Buscar arancel o requisito..."
        onPaginationChange={listado.cambiarPagina}
        onSortChange={(modelo) =>
          listado.cambiarOrden(
            modelo[0]?.field,
            modelo[0]?.sort === "asc" ? "ASC" : "DESC",
          )
        }
        onCreate={
          puede(PERMISOS.arancelRequisitoGestionar)
            ? () => abrirFormulario(null)
            : undefined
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
              onChange={(valor) => listado.actualizarFiltro("status", valor)}
            />
          </Stack>
        }
      />

      <DialogoFormulario
        abierto={formulario.abierto}
        titulo={
          formulario.fila
            ? "Editar requisito del arancel"
            : "Asociar requisito al arancel"
        }
        campos={CAMPOS}
        valoresIniciales={valoresDe(formulario.fila)}
        guardando={guardando}
        error={errorFormulario}
        esquema={arancelRequisitoSchema}
        erroresServidor={erroresCampo}
        opcionesDinamicas={{
          arancel_detalle_id: arancelesDetalle,
          requisito_id: requisitosCatalogo,
        }}
        textoGuardar={formulario.fila ? "Guardar cambios" : "Registrar"}
        onCerrar={() => {
          if (!guardando) {
            setErroresCampo({});
            setFormulario({
              abierto: false,
              fila: null,
            });
          }
        }}
        onGuardar={guardar}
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

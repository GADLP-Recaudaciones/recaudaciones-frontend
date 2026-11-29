"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { useToast } from "@/common/components/ToastProvider";
import { DialogoFormularioArancel } from "../../comun/components/DialogoFormularioArancel";
import type {
  CampoFormulario,
  OpcionSelect,
} from "../../comun/components/tipos";

import { arancelDetalleSchema } from "../../detalles/schemas/arancel-detalle.schema";
import { crearArancelDetalleAction } from "../../detalles/acciones";
import { GrupoArancelDetalle } from "../../detalles/tipos";

interface Props {
  abierto: boolean;
  arancelGeneralId: string;
  opcionesUnidades: OpcionSelect[];
  cargandoUnidades: boolean;
  onBuscarUnidades: (search: string) => void;

  opcionesPadres: OpcionSelect[];
  cargandoPadres: boolean;
  onBuscarPadres: (search: string) => void;

  onCerrar: () => void;
}

export function DialogoNuevoDetalleArancel({
  abierto,
  arancelGeneralId,
  opcionesUnidades,
  cargandoUnidades,
  onBuscarUnidades,
  opcionesPadres,
  cargandoPadres,
  onBuscarPadres,
  onCerrar,
}: Props) {
  const toast = useToast();
  const router = useRouter();
  const [guardando, setGuardando] = useState(false);

  const camposDetalle = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "unidad_ejecutora_id",
        etiqueta: "Unidad ejecutora",
        tipo: "select",
        requerido: true,
        opcionesDinamicas: true,
        buscarOpciones: true,
        placeholderBusqueda: "Buscar unidad ejecutora...",
      },
      {
        nombre: "nro_arancel",
        etiqueta: "N° arancel",
        requerido: true,
        maxLength: 50,
        soloNumeros: true,
      },
      {
        nombre: "padre_id",
        etiqueta: "Arancel padre",
        tipo: "select",
        requerido: false,
        opcionesDinamicas: true,
        buscarOpciones: true,
        placeholderBusqueda: "Buscar arancel padre...",
      },
      {
        nombre: "grupo",
        etiqueta: "Grupo",
        tipo: "select",
        requerido: true,
        opciones: [
          {
            valor: GrupoArancelDetalle.VALORES,
            etiqueta: "Valores",
          },
          {
            valor: GrupoArancelDetalle.REQUISITOS,
            etiqueta: "Requisitos",
          },
        ],
      },
      {
        nombre: "descripcion",
        etiqueta: "Descripción",
        tipo: "multiline",
        requerido: true,
        maxLength: 250,
      },
      {
        nombre: "monto_variable",
        etiqueta: "Monto variable",
        tipo: "boolean",
        ayuda: "Activa esta opción para habilitar el campo de monto.",
      },
      {
        nombre: "monto",
        etiqueta: "Monto",
        tipo: "number",
        requerido: true,
        min: 0,
        step: 0.01,
        ancho: 12,
        mostrarSi: { campo: "monto_variable", valor: true },
      },
    ],
    [],
  );

  const valoresInicialesDetalle = useMemo(
    () => ({
      arancel_general_id: arancelGeneralId,
      unidad_ejecutora_id: "",
      padre_id: null,
      nro_arancel: "",
      grupo: GrupoArancelDetalle.VALORES,
      descripcion: "",
      monto_variable: true,
      monto: null,
    }),
    [arancelGeneralId],
  );

  const guardarDetalle = async (
    valores: Parameters<typeof crearArancelDetalleAction>[0],
  ) => {
    if (guardando) return;
    setGuardando(true);
    try {
      const resultado = await crearArancelDetalleAction(valores);
      if (!resultado.ok) {
        toast.error(resultado.mensaje);
        return;
      }
      toast.success(resultado.mensaje);
      onCerrar();
      router.refresh();
    } catch {
      toast.error("No fue posible crear el detalle del arancel.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <DialogoFormularioArancel
      abierto={abierto}
      titulo="Nuevo detalle de arancel"
      campos={camposDetalle}
      valoresIniciales={valoresInicialesDetalle}
      guardando={guardando}
      error={null}
      esquema={arancelDetalleSchema}
      textoGuardar="Crear detalle"
      onCerrar={() => {
        if (guardando) return;
        onCerrar();
      }}
      opcionesDinamicas={{
        unidad_ejecutora_id: opcionesUnidades,
        padre_id: opcionesPadres,
      }}
      cargandoOpciones={{
        unidad_ejecutora_id: cargandoUnidades,
        padre_id: cargandoPadres,
      }}
      onBuscarOpciones={{
        unidad_ejecutora_id: onBuscarUnidades,
        padre_id: onBuscarPadres,
      }}
      onGuardar={guardarDetalle}
    />
  );
}

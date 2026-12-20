"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
import type { ArancelGeneral } from "../../arancel-general/tipos";
import { listarArancelesGeneralesAction } from "../../arancel-general/acciones";

interface Props {
  abierto: boolean;
  arancelGeneralId: string;
  nroArancelPreview: string;
  onCerrar: () => void;
}

export function DialogoNuevoDetalleArancel({
  abierto,
  arancelGeneralId,
  nroArancelPreview,
  onCerrar,
}: Props) {
  const toast = useToast();
  const router = useRouter();
  const [guardando, setGuardando] = useState(false);

  // Opciones dinámicas de aranceles generales.
  const [opcionesAranceles, setOpcionesAranceles] = useState<OpcionSelect[]>(
    [],
  );
  const [cargandoAranceles, setCargandoAranceles] = useState(false);

  const cargarAranceles = useCallback(
    async (search = "") => {
      setCargandoAranceles(true);

      try {
        const resultado = await listarArancelesGeneralesAction({
          page: 1,
          limit: 50,
          search,
          status: "ACTIVO",
        });

        if (!resultado.ok) {
          toast.error(resultado.mensaje);
          return;
        }

        setOpcionesAranceles(
          resultado.pagina.items.map((arancel: ArancelGeneral) => {
            const partes = [
              arancel.codigo,
              arancel.nombre,
              arancel.descripcion,
            ].filter(Boolean);

            return {
              valor: arancel.id,
              etiqueta: partes.join(" - "),
            };
          }),
        );
      } catch {
        toast.error("No fue posible cargar los aranceles generales.");
      } finally {
        setCargandoAranceles(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    void Promise.resolve().then(() => {
      cargarAranceles();
    });
  }, [cargarAranceles]);

  const camposDetalle = useMemo<CampoFormulario[]>(
    () => [
      {
        nombre: "arancel_general_id",
        etiqueta: "Arancel general",
        tipo: "select",
        requerido: true,
        opcionesDinamicas: true,
        buscarOpciones: true,
        placeholderBusqueda: "Buscar arancel general...",
      },
      {
        nombre: "nro_arancel",
        etiqueta: "N° arancel",
        soloLectura: true,
        ayuda: "Se genera automáticamente al guardar.",
        // 👇 SIN previewAsync: el valor ya viene en valoresIniciales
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
        nombre: "codigo_anterior",
        etiqueta: "Código anterior",
        maxLength: 50,
        ayuda: "Opcional. Solo se registra al crear el detalle.",
      },
    ],
    [],
  );

  const valoresInicialesDetalle = useMemo(
    () => ({
      arancel_general_id: arancelGeneralId,
      nro_arancel: nroArancelPreview,
      grupo: GrupoArancelDetalle.VALORES,
      descripcion: "",
      codigo_anterior: "",
    }),
    [arancelGeneralId, nroArancelPreview],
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
      onGuardar={guardarDetalle}
      opcionesDinamicas={{
        arancel_general_id: opcionesAranceles,
      }}
      cargandoOpciones={{
        arancel_general_id: cargandoAranceles,
      }}
      onBuscarOpciones={{
        arancel_general_id: cargarAranceles,
      }}
    />
  );
}

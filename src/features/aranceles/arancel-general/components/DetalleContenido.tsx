import { Box, Button, Chip, Divider, Typography } from "@mui/material";
import { Add } from "@mui/icons-material";
import { useState } from "react";

import { SeccionRelaciones } from "./SeccionRelaciones";
import { ArancelGeneralDetalleResponse } from "../tipos";
import { DialogoGestionarHijosArancel } from "../../detalles/components/DialogoGestionarHijosArancel";

import { SeccionTarifas } from "../../arancel-tarifa/components/SeccionTarifas";
import { SeccionRequisitosArancel } from "../../requisitos/components/SeccionRequisitosArancel";

function Campo({
  etiqueta,
  valor,
}: {
  etiqueta: string;
  valor: React.ReactNode;
}) {
  return (
    <Box>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: 0.4,
          fontSize: "0.68rem",
          display: "block",
        }}
      >
        {etiqueta}
      </Typography>
      <Box sx={{ mt: 0.5 }}>
        {typeof valor === "string" || typeof valor === "number" ? (
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {valor || "—"}
          </Typography>
        ) : (
          (valor ?? "—")
        )}
      </Box>
    </Box>
  );
}

function GrillaCampos({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, minmax(0,1fr))",
          md: "repeat(3, minmax(0,1fr))",
          lg: "repeat(4, minmax(0,1fr))",
        },
        gap: 2.5,
        rowGap: 2,
      }}
    >
      {children}
    </Box>
  );
}

function TituloSeccion({
  titulo,
  contador,
  accion,
}: {
  titulo: string;
  contador?: number;
  accion?: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        mb: 1.5,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          {titulo}
        </Typography>
        {contador !== undefined && (
          <Chip
            label={contador}
            size="small"
            sx={{
              height: 20,
              fontSize: "0.7rem",
              fontWeight: 700,
              bgcolor: "action.selected",
            }}
          />
        )}
      </Box>
      {accion}
    </Box>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Componente                                  */
/* -------------------------------------------------------------------------- */
export function DetalleContenido({
  detalle,
}: {
  detalle: ArancelGeneralDetalleResponse;
}) {
  const [dialogoHijosAbierto, setDialogoHijosAbierto] = useState(false);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* Información del detalle */}
      <Box>
        <TituloSeccion titulo="Información del detalle" />
        <GrillaCampos>
          <Campo etiqueta="Número de arancel" valor={detalle.nro_arancel} />
          <Campo etiqueta="Grupo" valor={detalle.grupo} />
          {detalle.monto_variable && (
            <Campo
              etiqueta="Monto"
              valor={
                detalle.monto !== null ? (
                  <Box
                    component="span"
                    sx={{ fontWeight: 700, color: "primary.main" }}
                  >
                    Bs. {detalle.monto}
                  </Box>
                ) : (
                  "No definido"
                )
              }
            />
          )}
          <Campo
            etiqueta="Monto"
            valor={
              detalle.monto ? (
                <Box
                  component="span"
                  sx={{ fontWeight: 700, color: "primary.main" }}
                >
                  Bs. {detalle.monto}
                </Box>
              ) : (
                "No definido"
              )
            }
          />
        </GrillaCampos>
      </Box>

      <Divider />

      {/* Unidad ejecutora */}
      <Box>
        <TituloSeccion titulo="Unidad ejecutora" />
        <GrillaCampos>
          <Campo etiqueta="Nombre" valor={detalle.unidad_ejecutora.nombre} />
          <Campo etiqueta="Código" valor={detalle.unidad_ejecutora.codigo} />
          <Campo
            etiqueta="Tipo de arancel"
            valor={detalle.unidad_ejecutora.tipo_arancel.nombre}
          />
          <Campo
            etiqueta="Tipo arancel"
            valor={detalle.unidad_ejecutora.tipo_arancel.nombre}
          />
          <Campo
            etiqueta="Tipo"
            valor={detalle.unidad_ejecutora.tipo_arancel.tipo}
          />
          <Campo
            etiqueta="Grupo tributario"
            valor={detalle.unidad_ejecutora.tipo_arancel.grupo}
          />
        </GrillaCampos>
      </Box>

      <Divider />

      <SeccionRequisitosArancel requisitos={detalle.requisitos} />

      <Divider />

      {/* Tarifas — componente reutilizable */}
      <SeccionTarifas arancelDetalleId={detalle.id} tarifas={detalle.tarifas} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "repeat(2, minmax(0, 1fr))",
          },
          gap: 2.5,
          alignItems: "start",
        }}
      >
        {/* Relaciones padre */}
        <SeccionRelaciones
          titulo="Aranceles padres"
          relaciones={detalle.relaciones_padre}
        />

        {/* Relaciones hijo */}
        <SeccionRelaciones
          titulo="Aranceles hijos"
          relaciones={detalle.relaciones_hijo}
          accion={
            <Button
              size="small"
              variant="outlined"
              startIcon={<Add />}
              onClick={() => setDialogoHijosAbierto(true)}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                borderRadius: 2,
              }}
            >
              Gestionar hijos
            </Button>
          }
        />
      </Box>

      <DialogoGestionarHijosArancel
        abierto={dialogoHijosAbierto}
        padreId={detalle.id}
        onCerrar={() => setDialogoHijosAbierto(false)}
      />
    </Box>
  );
}

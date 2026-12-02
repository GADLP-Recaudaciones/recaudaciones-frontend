import { Box, Button, Chip, Divider, Paper, Typography } from "@mui/material";
import { Add } from "@mui/icons-material";
import { useState } from "react";

import { SeccionRelaciones } from "./SeccionRelaciones";
import { ArancelGeneralDetalleResponse } from "../tipos";
import { DialogoGestionarHijosArancel } from "../../detalles/components/DialogoGestionarHijosArancel";

import { SeccionTarifas } from "../../arancel-tarifa/components/SeccionTarifas";

const esActivo = (estado: string) => estado.toUpperCase() === "ACTIVO";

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

function EstadoChip({ estado }: { estado: string }) {
  const activo = esActivo(estado);
  return (
    <Chip
      label={estado}
      size="small"
      variant={activo ? "filled" : "outlined"}
      color={activo ? "success" : "default"}
      sx={{
        fontWeight: 600,
        textTransform: "capitalize",
        height: 22,
        fontSize: "0.72rem",
      }}
    />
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

function MensajeVacio({ mensaje }: { mensaje: string }) {
  return (
    <Box
      sx={{
        py: 3,
        px: 2,
        textAlign: "center",
        border: "1px dashed",
        borderColor: "divider",
        borderRadius: 2,
        bgcolor: "action.hover",
      }}
    >
      <Typography variant="body2" color="text.secondary">
        {mensaje}
      </Typography>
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

      {/* Requisitos */}
      <Box>
        <TituloSeccion
          titulo="Requisitos"
          contador={detalle.requisitos.length}
        />
        {detalle.requisitos.length === 0 ? (
          <MensajeVacio mensaje="Sin requisitos registrados." />
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {[...detalle.requisitos]
              .sort((a, b) => a.orden - b.orden)
              .map((r) => (
                <Paper
                  key={r.id}
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    transition: "border-color 0.2s, box-shadow 0.2s",
                    "&:hover": {
                      borderColor: "primary.main",
                      boxShadow: (theme) =>
                        `0 2px 8px ${theme.palette.action.hover}`,
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {r.orden}. {r.nombre}
                      </Typography>
                      {r.descripcion && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "block" }}
                        >
                          {r.descripcion}
                        </Typography>
                      )}
                    </Box>
                    <EstadoChip estado={r.estado} />
                  </Box>
                </Paper>
              ))}
          </Box>
        )}
      </Box>

      <Divider />

      {/* Tarifas — ahora componente reutilizable */}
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

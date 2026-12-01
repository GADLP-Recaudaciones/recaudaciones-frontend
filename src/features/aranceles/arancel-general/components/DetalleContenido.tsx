import {
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { SeccionRelaciones } from "./SeccionRelaciones";
import { ArancelGeneralDetalleResponse } from "../tipos";
import { useState } from "react";
import { DialogoGestionarHijosArancel } from "../../detalles/components/DialogoGestionarHijosArancel";
import { Add } from "@mui/icons-material";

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
        sx={{ fontWeight: 600 }}
      >
        {etiqueta}
      </Typography>
      <Typography variant="body2">{valor || "—"}</Typography>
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
        },
        gap: 2,
      }}
    >
      {children}
    </Box>
  );
}

function EstadoChip({ estado }: { estado: string }) {
  return (
    <Chip
      label={estado}
      size="small"
      variant="outlined"
      color={estado === "ACTIVO" ? "success" : "default"}
    />
  );
}

export function DetalleContenido({
  detalle,
}: {
  detalle: ArancelGeneralDetalleResponse;
}) {
  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* Información del detalle */}
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
          Información del detalle
        </Typography>
        <GrillaCampos>
          <Campo etiqueta="Número de arancel" valor={detalle.nro_arancel} />
          <Campo etiqueta="Grupo" valor={detalle.grupo} />
          <Campo
            etiqueta="Monto variable"
            valor={detalle.monto_variable ? "Sí" : "No"}
          />
          <Campo
            etiqueta="Monto fijo"
            valor={detalle.monto ? `Bs. ${detalle.monto}` : "No definido"}
          />
        </GrillaCampos>
      </Box>

      <Divider />

      {/* Unidad ejecutora */}
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
          Unidad ejecutora
        </Typography>
        <GrillaCampos>
          <Campo etiqueta="Nombre" valor={detalle.unidad_ejecutora.nombre} />
          <Campo etiqueta="Código" valor={detalle.unidad_ejecutora.codigo} />
          <Campo
            etiqueta="Tipo de arancel"
            valor={detalle.unidad_ejecutora.tipo_arancel.nombre}
          />
          <Campo
            etiqueta="Código tipo arancel"
            valor={detalle.unidad_ejecutora.tipo_arancel.codigo}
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
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
          Requisitos ({detalle.requisitos.length})
        </Typography>
        {detalle.requisitos.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Sin requisitos registrados.
          </Typography>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {[...detalle.requisitos]
              .sort((a, b) => a.orden - b.orden)
              .map((r) => (
                <Paper key={r.id} variant="outlined" sx={{ p: 1.5 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {r.orden}. {r.nombre}
                      </Typography>
                      {r.descripcion && (
                        <Typography variant="caption" color="text.secondary">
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

      {/* Tarifas */}
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
          Tarifas ({detalle.tarifas.length})
        </Typography>
        {detalle.tarifas.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Este detalle no tiene tarifas registradas.
          </Typography>
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Vigente desde</TableCell>
                  <TableCell>Vigente hasta</TableCell>
                  <TableCell align="right">Monto</TableCell>
                  <TableCell>Estado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {detalle.tarifas.map((t, i) => (
                  <TableRow key={`${t.vigente_desde}-${i}`}>
                    <TableCell>{t.vigente_desde}</TableCell>
                    <TableCell>{t.vigente_hasta || "Indefinido"}</TableCell>
                    <TableCell align="right">Bs. {t.monto}</TableCell>
                    <TableCell>
                      <EstadoChip estado={t.estado} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
      <Divider />

      {/* Relaciones padre */}
      <SeccionRelaciones
        titulo="Relaciones padre"
        relaciones={detalle.relaciones_padre}
      />

      <Divider />

      {/* Relaciones hijo */}
      <SeccionRelaciones
        titulo="Relaciones hijo"
        relaciones={detalle.relaciones_hijo}
        accion={
          <Button
            size="small"
            variant="contained"
            startIcon={<Add />}
            onClick={() => setDialogoAbierto(true)}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Gestionar hijos
          </Button>
        }
      />

      <DialogoGestionarHijosArancel
        abierto={dialogoAbierto}
        padreId={detalle.id}
        onCerrar={() => setDialogoAbierto(false)}
      />
    </Box>
  );
}

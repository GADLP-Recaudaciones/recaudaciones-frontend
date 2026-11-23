import {
  Box,
  Chip,
  Divider,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import type { ArancelDetalleIdResponse } from "../tipos";

interface Props {
  datos: ArancelDetalleIdResponse;
}

const campoSx = {
  color: "text.secondary",
  fontSize: "0.75rem",
  fontWeight: 600,
  mb: 0.5,
};

const valorSx = {
  fontSize: "0.9rem",
  fontWeight: 500,
  color: "text.primary",
  overflowWrap: "anywhere",
};

function Campo({
  etiqueta,
  valor,
}: {
  etiqueta: string;
  valor: React.ReactNode;
}) {
  return (
    <Box>
      <Typography sx={campoSx}>{etiqueta}</Typography>
      <Typography sx={valorSx}>{valor || "—"}</Typography>
    </Box>
  );
}

function EstadoChip({ estado }: { estado: string }) {
  return (
    <Chip
      label={estado}
      size="small"
      color={estado === "ACTIVO" ? "success" : "default"}
      variant="outlined"
      sx={{ fontWeight: 600, borderRadius: 2 }}
    />
  );
}

export function DetalleArancel({ datos }: Props) {
  const requisitos = [...(datos.requisitos ?? [])].sort(
    (a, b) => a.orden - b.orden,
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* INFORMACIÓN GENERAL */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            gap: 2,
          }}
        >
          <Box>
            <Typography
              sx={{
                color: "primary.main",
                fontSize: "0.75rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: 1,
                mb: 0.5,
              }}
            >
              Administración de aranceles
            </Typography>

            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Arancel {datos.nro_arancel}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {datos.grupo}
            </Typography>
          </Box>

          <EstadoChip estado={datos.estado} />
        </Box>

        <Divider sx={{ my: 2.5 }} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
            },
            gap: 3,
          }}
        >
          <Campo etiqueta="Descripción" valor={datos.descripcion} />

          <Campo etiqueta="Número de arancel" valor={datos.nro_arancel} />

          <Campo etiqueta="Grupo" valor={datos.grupo} />

          <Campo
            etiqueta="Monto variable"
            valor={datos.monto_variable ? "Sí" : "No"}
          />

          <Campo
            etiqueta="Monto"
            valor={datos.monto !== null ? `Bs. ${datos.monto}` : "No definido"}
          />
        </Box>
      </Paper>

      {/* REQUISITOS */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Requisitos del arancel
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Documentación necesaria para este trámite
            </Typography>
          </Box>

          <Chip
            label={`${requisitos.length} requisitos`}
            color="primary"
            variant="outlined"
            size="small"
          />
        </Box>

        {requisitos.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 5,
              textAlign: "center",
              border: "1px dashed",
              borderColor: "divider",
              borderRadius: 3,
            }}
          >
            <Typography color="text.secondary">
              Este arancel no tiene requisitos registrados.
            </Typography>
          </Paper>
        ) : (
          <Paper
            elevation={0}
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 3,
              overflow: "hidden",
            }}
          >
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: "action.hover" }}>
                    <TableCell
                      align="center"
                      sx={{ fontWeight: 700, width: 80 }}
                    >
                      Orden
                    </TableCell>

                    <TableCell sx={{ fontWeight: 700 }}>Código</TableCell>

                    <TableCell sx={{ fontWeight: 700 }}>
                      Descripción del requisito
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {requisitos.map((requisito) => (
                    <TableRow key={requisito.requisito_id} hover>
                      <TableCell align="center">
                        <Chip
                          label={requisito.orden}
                          size="small"
                          color="primary"
                          variant="outlined"
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {requisito.codigo}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {requisito.descripcion}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        )}
      </Box>
    </Box>
  );
}

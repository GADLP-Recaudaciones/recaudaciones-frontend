"use client";

import { ReactNode, useMemo } from "react";
import {
  DataGrid,
  GridColDef,
  GridPaginationModel,
  GridSortModel,
  GridValidRowModel,
} from "@mui/x-data-grid";
import {
  Box,
  Button,
  InputAdornment,
  LinearProgress,
  Paper,
  TextField,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";

import type { PaginationMeta } from "@/types/types";

interface Props<T extends GridValidRowModel & { id: string }> {
  rows: T[];
  columns: GridColDef<T>[];
  loading?: boolean;

  /**
   * Modo de paginación.
   * - "server": requiere meta y onPaginationChange.
   * - "client": MUI pagina los rows localmente.
   */
  paginationMode?: "server" | "client";

  /** Sólo en modo server. */
  meta?: PaginationMeta;
  onPaginationChange?: (model: GridPaginationModel) => void;
  onSortChange?: (model: GridSortModel) => void;

  search?: string;
  onSearchChange?: (value: string) => void;
  hideSearch?: boolean;
  searchPlaceholder?: string;

  onCreate?: () => void;
  createLabel?: string;
  extraToolbar?: ReactNode;

  minHeight?: number;
  hideLinearProgress?: boolean;
  density?: "compact" | "standard" | "comfortable";
  disableRowSelectionOnClick?: boolean;
}

export function DataTable<T extends GridValidRowModel & { id: string }>({
  rows,
  columns,
  loading = false,
  paginationMode = "server",
  meta,
  onPaginationChange,
  onSortChange,
  search = "",
  onSearchChange,
  hideSearch = false,
  searchPlaceholder = "Buscar...",
  onCreate,
  createLabel = "Nuevo",
  extraToolbar,
  minHeight = 400,
  hideLinearProgress = false,
  density = "standard",
  disableRowSelectionOnClick = true,
}: Props<T>) {
  const isServer = paginationMode === "server";

  const serverProps = useMemo(() => {
    if (!isServer || !meta) return {};

    return {
      rowCount: meta.total,
      paginationModel: {
        page: Math.max(0, meta.page - 1),
        pageSize: meta.limit,
      } as GridPaginationModel,
      onPaginationModelChange: onPaginationChange,
      onSortModelChange: onSortChange,
    };
  }, [isServer, meta, onPaginationChange, onSortChange]);

  const hasToolbarContent = !hideSearch || !!extraToolbar || !!onCreate;

  // Buscador
  const searchField = !hideSearch ? (
    <TextField
      fullWidth
      value={search}
      onChange={(e) => onSearchChange?.(e.target.value)}
      placeholder={searchPlaceholder}
      size="small"
      sx={{
        width: "100%",
        minWidth: 0,

        "& .MuiOutlinedInput-root": {
          borderRadius: 2.5,
          backgroundColor: "#fff",
          height: 42,

          "& fieldset": {
            borderColor: "#dbe3eb",
          },

          "&:hover fieldset": {
            borderColor: "#9aabbc",
          },

          "&.Mui-focused fieldset": {
            borderColor: "#1b5d73",
          },
        },
      }}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" sx={{ color: "#64748b" }} />
            </InputAdornment>
          ),
        },
      }}
    />
  ) : null;

  // Botón crear
  const createButton = onCreate ? (
    <Button
      variant="contained"
      startIcon={<AddIcon />}
      onClick={onCreate}
      sx={{
        height: 42,
        px: 2.5,
        borderRadius: 2.5,
        whiteSpace: "nowrap",
        width: "100%",
        minWidth: 130,
        fontWeight: 700,
        boxShadow: "none",
        background: "linear-gradient(135deg, #0f3d4f 0%, #1b5d73 100%)",

        "&:hover": {
          background: "linear-gradient(135deg, #0d3445 0%, #164d61 100%)",
          boxShadow: "0 4px 12px rgba(15,61,79,0.15)",
        },
      }}
    >
      {createLabel}
    </Button>
  ) : null;

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 1.5, sm: 2 },
        borderRadius: 3,
        borderColor: "divider",
        boxShadow: "0 8px 30px rgba(15, 23, 42, 0.04)",
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.98), rgba(248,250,252,0.96))",
        minWidth: 0,
        width: "100%",
        overflow: "hidden",
      }}
    >
      {/* TOOLBAR RESPONSIVE */}
      {hasToolbarContent && (
        <Box
          sx={{
            display: "grid",

            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "minmax(180px, 1fr) minmax(130px, auto)",
              md: "minmax(200px, 1fr) minmax(180px, auto) auto",
            },

            gap: 1.5,
            alignItems: "center",
            width: "100%",
            minWidth: 0,
            mb: 2,

            // Buscador
            "& .toolbar-search": {
              width: "100%",
              minWidth: 0,
            },

            // Filtros y estados
            "& .toolbar-filters": {
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1,
              minWidth: 0,
              width: "100%",
            },

            "& .toolbar-filters > *": {
              minWidth: 0,
              maxWidth: "100%",
              flex: "1 1 130px",
            },

            "& .toolbar-filters .MuiFormControl-root": {
              minWidth: 0,
              width: "100%",
            },

            // Botón Nuevo
            "& .toolbar-create": {
              minWidth: 130,
              width: "100%",
              justifySelf: {
                xs: "stretch",
                sm: "end",
              },
            },

            // Tablet
            "@media (min-width: 600px) and (max-width: 899px)": {
              gridTemplateColumns: "minmax(0, 1fr) minmax(130px, auto)",

              "& .toolbar-search": {
                gridColumn: "1 / 2",
              },

              "& .toolbar-filters": {
                gridColumn: "1 / 2",
              },

              "& .toolbar-create": {
                gridColumn: "2 / 3",
                gridRow: "1 / 3",
              },
            },

            // Móvil
            "@media (max-width: 599px)": {
              gridTemplateColumns: "minmax(0, 1fr)",

              "& .toolbar-search": {
                gridColumn: "1 / -1",
              },

              "& .toolbar-filters": {
                gridColumn: "1 / -1",
              },

              "& .toolbar-create": {
                gridColumn: "1 / -1",
                minWidth: 0,
              },
            },
          }}
        >
          {/* BUSCADOR */}
          {!hideSearch && <Box className="toolbar-search">{searchField}</Box>}

          {/* ESTADOS Y FILTROS */}
          {extraToolbar && (
            <Box className="toolbar-filters">{extraToolbar}</Box>
          )}

          {/* BOTÓN NUEVO */}
          {createButton && <Box className="toolbar-create">{createButton}</Box>}
        </Box>
      )}

      {/* PROGRESS */}
      {!hideLinearProgress && (
        <Box sx={{ height: 4, mb: 1 }}>{loading && <LinearProgress />}</Box>
      )}

      {/* DATA GRID */}
      <DataGrid<T>
        rows={rows}
        columns={columns}
        loading={loading}
        paginationMode={paginationMode}
        sortingMode={paginationMode}
        pageSizeOptions={[10, 20, 50, 100]}
        density={density}
        disableRowSelectionOnClick={disableRowSelectionOnClick}
        autoHeight
        sx={{
          border: "none",
          minHeight,
          borderRadius: 2,
          backgroundColor: "rgba(255,255,255,0.72)",

          "& .MuiDataGrid-columnHeaders": {
            borderRadius: 2,
            backgroundColor: "rgba(238, 242, 246, 0.9)",
            borderBottom: "1px solid",
            borderColor: "divider",
          },

          "& .MuiDataGrid-cell": {
            display: "flex",
            alignItems: "center",
          },

          "& .MuiDataGrid-cell--withRenderer": {
            overflow: "visible",
          },

          "& .MuiDataGrid-row:hover": {
            backgroundColor: "rgba(15, 61, 79, 0.02)",
          },

          "& .MuiDataGrid-footerContainer": {
            borderTop: "1px solid",
            borderColor: "divider",
            backgroundColor: "rgba(248,250,252,0.8)",
          },
        }}
        {...serverProps}
      />
    </Paper>
  );
}

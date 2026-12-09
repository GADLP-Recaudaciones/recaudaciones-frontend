"use client";

import { ReactNode, useMemo } from "react";
import {
  DataGrid,
  GridColDef,
  GridPaginationModel,
  GridSortModel,
  GridValidRowModel,
  GridRowParams,
  GridPinnedColumnFields,
} from "@mui/x-data-grid";
import {
  Box,
  Button,
  InputAdornment,
  IconButton,
  LinearProgress,
  Paper,
  TextField,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";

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
  toolbarActions?: ReactNode;
  onRefresh?: () => void;

  minHeight?: number;
  hideLinearProgress?: boolean;
  density?: "compact" | "standard" | "comfortable";
  disableRowSelectionOnClick?: boolean;
  onRowClick?: (parametros: GridRowParams<T>) => void;

  /**
   * Columnas fijas (pin) del DataGrid. Se pasan como `initialState`
   * para no resetear el scroll del usuario en cada render.
   */
  initialPinnedColumns?: GridPinnedColumnFields;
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
  toolbarActions,
  onRefresh,
  minHeight = 320,
  hideLinearProgress = false,
  density = "standard",
  disableRowSelectionOnClick = true,
  onRowClick,
  initialPinnedColumns,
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

  const initialState = useMemo(
    () =>
      initialPinnedColumns
        ? { pinnedColumns: initialPinnedColumns }
        : undefined,
    [initialPinnedColumns],
  );

  const hasToolbarContent =
    !hideSearch ||
    !!extraToolbar ||
    !!toolbarActions ||
    !!onCreate ||
    !!onRefresh;

  // Buscador
  const searchField = !hideSearch ? (
    <TextField
      fullWidth
      value={search}
      onChange={(e) => onSearchChange?.(e.target.value)}
      placeholder={searchPlaceholder}
      size="small"
      sx={{
        flex: "1 1 360px",
        width: "auto",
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
        borderRadius: 2,
        whiteSpace: "nowrap",
        width: "auto",
        minWidth: 176,
        fontWeight: 700,
        flex: "0 0 auto",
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
        p: { xs: 1, md: 1.5 },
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
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1.5,
            // Sin `minWidth: 0` los hijos flex no pueden encogerse y la barra
            // desborda el ancho de la tarjeta.
            minWidth: 0,
            mb: 2,

            // Buscador
            "& .toolbar-search": {
              flex: "1 1 360px",
              width: "auto",
              minWidth: 0,
            },

            // Filtros y estados
            "& .toolbar-filters": {
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1.25,
              flex: "0 1 auto",
              minWidth: 0,
              width: "auto",
            },

            "& .toolbar-filters > *": {
              minWidth: 150,
              maxWidth: "100%",
              flex: "0 1 200px",
            },

            "& .toolbar-filters .MuiFormControl-root": {
              minWidth: 150,
              width: 200,
              maxWidth: 220,
            },

            "& .toolbar-actions": {
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1,
              flex: "0 1 auto",
              minWidth: 0,
            },

            "& .toolbar-actions > *": {
              flex: "0 0 auto",
              maxWidth: "100%",
            },

            // Botón Nuevo
            "& .toolbar-create": {
              flex: "0 0 auto",
              width: "auto",
              marginLeft: "auto",
            },

            // Móvil
            "@media (max-width: 599px)": {
              alignItems: "stretch",
              "& .toolbar-search": {
                flex: "1 1 100%",
                width: "100%",
              },

              "& .toolbar-filters": {
                flex: "1 1 100%",
                width: "100%",
              },

              "& .toolbar-filters > *": {
                flex: "1 1 100%",
                width: "100%",
                maxWidth: "none",
              },

              "& .toolbar-filters .MuiFormControl-root": {
                width: "100%",
                maxWidth: "none",
              },

              "& .toolbar-actions": {
                flex: "1 1 auto",
                width: "auto",
                justifyContent: "flex-start",
              },

              "& .toolbar-create": {
                width: "100%",
                marginLeft: 0,
              },

              "& .toolbar-create .MuiButton-root": {
                width: "100%",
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

          {toolbarActions && (
            <Box className="toolbar-actions">{toolbarActions}</Box>
          )}

          {onRefresh && (
            <Tooltip title="Limpiar búsqueda y mostrar todos los registros">
              <IconButton
                aria-label="Limpiar búsqueda y actualizar listado"
                onClick={onRefresh}
                sx={{
                  width: 42,
                  height: 42,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  color: "text.secondary",
                  flex: "0 0 auto",
                }}
              >
                <RefreshOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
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
        onRowClick={onRowClick}
        paginationMode={paginationMode}
        sortingMode={paginationMode}
        pageSizeOptions={[10, 20, 50, 100]}
        density={density}
        disableRowSelectionOnClick={disableRowSelectionOnClick}
        autoHeight
        initialState={initialState}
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
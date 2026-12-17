import InboxOutlined from "@mui/icons-material/InboxOutlined";
import type { ReactNode } from "react";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";

interface Props {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
  minHeight?: number | string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon = <InboxOutlined color="primary" sx={{ fontSize: 48 }} />,
  minHeight = 320,
}: Props) {
  return (
    <Paper
      variant="outlined"
      component="section"
      sx={{
        minHeight,
        display: "grid",
        placeItems: "center",
        p: { xs: 2.5, sm: 4 },
        borderRadius: 2,
        bgcolor: "background.paper",
      }}
    >
      <Stack
        spacing={1.25}
        sx={{ alignItems: "center", maxWidth: 520, textAlign: "center" }}
      >
        <Box>{icon}</Box>
        <Typography component="h2" variant="h6" sx={{ fontWeight: 750 }}>
          {title}
        </Typography>
        {description ? (
          <Typography color="text.secondary" sx={{ lineHeight: 1.55 }}>
            {description}
          </Typography>
        ) : null}
        {actionLabel && onAction ? (
          <Button variant="contained" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
      </Stack>
    </Paper>
  );
}

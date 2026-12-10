"use client";

import { Box, Card, CardContent, Typography } from "@mui/material";
import LinkCardActionArea from "@/common/components/LinkCardActionArea";

export interface DashboardCardItem {
  href: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  reiniciarFormulario?: boolean;
}

/** Rejilla compartida para las portadas de los módulos principales. */
export function DashboardCardGrid({ items }: { items: DashboardCardItem[] }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, minmax(0, 1fr))",
          md: "repeat(3, minmax(0, 1fr))",
          lg: "repeat(4, minmax(0, 1fr))",
        },
        gap: 2,
      }}
    >
      {items.map((item) => (
        <Card
          key={item.href}
          variant="outlined"
          sx={{
            minHeight: 164,
            borderRadius: 3,
            transition: "transform 0.15s ease, box-shadow 0.15s ease",
            "&:hover": {
              transform: "translateY(-2px)",
              boxShadow: "0 8px 24px rgba(15, 61, 79, 0.12)",
            },
          }}
        >
          <LinkCardActionArea
            href={item.href}
            reiniciarFormulario={item.reiniciarFormulario}
          >
            <CardContent
              sx={{
                minHeight: 164,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                p: 2,
              }}
            >
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: 2.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  bgcolor: "action.hover",
                  color: "primary.main",
                  mb: 1.25,
                }}
              >
                {item.icon}
              </Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
                {item.title}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ fontSize: 13, lineHeight: 1.5 }}
              >
                {item.description}
              </Typography>
            </CardContent>
          </LinkCardActionArea>
        </Card>
      ))}
    </Box>
  );
}

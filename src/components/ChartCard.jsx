import React from "react";
import { Paper, Box, Typography, Link as MuiLink } from "@mui/material";

export default function ChartCard({
  title,
  subtitle,
  actionText = "View Details",
  children,
}) {
  return (
    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, height: "100%" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
        <Box>
          <Typography fontWeight={700}>{title}</Typography>
          {subtitle ? (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          ) : null}
        </Box>
        <MuiLink
          href="#"
          underline="none"
          sx={{ alignSelf: "center", fontWeight: 600 }}
        >
          {actionText} ▸
        </MuiLink>
      </Box>
      <Box sx={{ mt: 1 }}>{children}</Box>
    </Paper>
  );
}

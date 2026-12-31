import React from "react";
import {
  Box,
  Paper,
  Typography,
  Stack,
  Chip,
  Divider,
} from "@mui/material";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import ShowChartOutlinedIcon from "@mui/icons-material/ShowChartOutlined";

const TEAL = "#00bfa5";
const BLUE = "#2563eb";

const ALERTS = [
  {
    icon: PaidOutlinedIcon,
    iconBg: "rgba(0, 191, 165, 0.12)",
    iconColor: TEAL,
    title: "Dividend distribution incoming",
    description: "SAR 6,000 from MENA Tech Growth Fund",
    time: "Nov 5, 2025",
  },
  {
    icon: DescriptionOutlinedIcon,
    iconBg: "rgba(37, 99, 235, 0.1)",
    iconColor: BLUE,
    title: "New document available",
    description: "Q3 2025 Financial Report ready",
    time: "Today, 2:30 PM",
  },
  {
    icon: ShowChartOutlinedIcon,
    iconBg: "rgba(0, 191, 165, 0.12)",
    iconColor: TEAL,
    title: "Gold price appreciation",
    description: "DMCC Gold Vault +12% this quarter",
    time: "Yesterday",
  },
];

export default function InvestorDashboardAlerts() {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: "1px solid #e5e7eb",
        bgcolor: "#fff",
        boxShadow: "0px 10px 40px rgba(15,23,42,0.06)",
        height: "100%",
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
        <Typography sx={{ fontWeight: 700, fontSize: 16, color: "#111827" }}>
          Alerts
        </Typography>
        <Chip
          label={ALERTS.length}
          size="small"
          sx={{
            height: 22,
            minWidth: 28,
            fontWeight: 700,
            bgcolor: "#e0f2fe",
            color: "#0369a1",
          }}
        />
      </Stack>

      <Stack divider={<Divider flexItem sx={{ borderColor: "#f1f5f9" }} />}>
        {ALERTS.map((a) => {
          const Icon = a.icon;
          return (
            <Stack
              key={a.title}
              direction="row"
              spacing={1.5}
              sx={{ py: 1.75, "&:first-of-type": { pt: 0 } }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  bgcolor: a.iconBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Icon sx={{ fontSize: 22, color: a.iconColor }} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#111827" }}>
                  {a.title}
                </Typography>
                <Typography sx={{ fontSize: 13, color: "#64748b", mt: 0.35 }}>
                  {a.description}
                </Typography>
                <Typography sx={{ fontSize: 12, color: "#94a3b8", mt: 0.5 }}>
                  {a.time}
                </Typography>
              </Box>
            </Stack>
          );
        })}
      </Stack>
    </Paper>
  );
}

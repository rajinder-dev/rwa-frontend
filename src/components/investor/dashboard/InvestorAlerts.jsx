import React from "react";
import { Box, Chip, Paper, Stack, Typography } from "@mui/material";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";
import SarIcon from "../../icons/SarIcon";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

const cardSx = {
  p: 3,
  borderRadius: 1.5,
  boxShadow: (theme) => theme.palette.shadow.statCard,
  border: (theme) => `1px solid ${theme.palette.border.light}`,
  bgcolor: "background.paper",
  height: "100%",
};

const AlertRow = ({ icon, title, sub, time }) => (
  <Stack
    direction="row"
    spacing={1.5}
    alignItems="flex-start"
    sx={{
      p: 2,
      borderRadius: 1.25,
      bgcolor: "background.subtle",
    }}
  >
    <Box
      sx={{
        width: 36,
        height: 36,
        borderRadius: "50%",
        bgcolor: "background.paper",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {React.cloneElement(icon, {
        sx: {
          color: (theme) => theme.palette.accent.teal.chipText,
          fontSize: 18,
        },
      })}
    </Box>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography
        fontSize={14}
        fontWeight={700}
        sx={{ color: "text.primary" }}
      >
        {title}
      </Typography>
      <Typography variant="body2" sx={{ color: "text.muted", mt: 0.25 }}>
        {sub}
      </Typography>
      <Typography variant="caption" sx={{ color: "text.muted", display: "block", mt: 0.5 }}>
        {time}
      </Typography>
    </Box>
  </Stack>
);

const InvestorAlerts = () => {
  const alerts = [
    {
      icon: <SarIcon />,
      title: "Dividend Distribution Incoming",
      sub: "SAR 6,000 from MENA Tech Growth Fund",
      time: "Nov 5, 2025",
    },
    {
      icon: <DescriptionOutlinedIcon />,
      title: "New Document Available",
      sub: "Q3 2025 Financial Report ready",
      time: "Today, 2:30 PM",
    },
    {
      icon: <TrendingUpIcon />,
      title: "Gold Price Appreciation",
      sub: "DMCC Gold Vault +12% this quarter",
      time: "Yesterday",
    },
  ];

  return (
    <Paper elevation={0} sx={cardSx}>
      <Stack direction="row" alignItems="center" spacing={1} mb={2}>
        <NotificationsNoneRoundedIcon
          sx={{ fontSize: 20, color: "text.primary" }}
        />
        <Typography
          variant="subtitle1"
          fontWeight={700}
          sx={{ color: "text.primary" }}
        >
          Alerts
        </Typography>
        <Chip
          label={alerts.length}
          size="small"
          sx={{
            bgcolor: (theme) => theme.palette.statIcon.users.bg,
            color: (theme) => theme.palette.accent.teal.chipText,
            fontWeight: 700,
            height: 20,
            fontSize: 11,
          }}
        />
      </Stack>

      <Stack spacing={1.5}>
        {alerts.map((a, i) => (
          <AlertRow key={i} {...a} />
        ))}
      </Stack>
    </Paper>
  );
};

export default InvestorAlerts;

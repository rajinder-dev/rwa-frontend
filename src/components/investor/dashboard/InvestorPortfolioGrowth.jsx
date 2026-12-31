import React from "react";
import { Box, Paper, Stack, Typography, Button, useTheme } from "@mui/material";
import { LineChart } from "@mui/x-charts/LineChart";

const cardSx = {
  p: 3,
  borderRadius: 1.5,
  boxShadow: (theme) => theme.palette.shadow.statCard,
  border: (theme) => `1px solid ${theme.palette.border.light}`,
  bgcolor: "background.paper",
  height: "100%",
};

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];
const portfolioValues = [780000, 820000, 870000, 920000, 1010000, 1090000, 1170000];

const InvestorPortfolioGrowth = () => {
  const theme = useTheme();
  const lineColor = theme.palette.accent.teal.chipText;

  return (
    <Paper elevation={0} sx={cardSx}>
      <Stack
        direction="row"
        alignItems="flex-start"
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography
            variant="subtitle1"
            fontWeight={700}
            sx={{ color: "text.primary" }}
          >
            Portfolio Growth
          </Typography>
          <Typography variant="body2" sx={{ color: "text.muted", mt: 0.25 }}>
            Your investment performance over time
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          sx={{
            textTransform: "none",
            borderRadius: 1.25,
            borderColor: "border.light",
            color: "text.primary",
            fontWeight: 600,
            px: 2,
          }}
        >
          This Year
        </Button>
      </Stack>

      <Box sx={{ width: "100%", height: 320 }}>
        <LineChart
          xAxis={[{ scaleType: "point", data: months }]}
          yAxis={[
            {
              valueFormatter: (v) => `SAR ${(v / 1000).toFixed(0)}k`,
            },
          ]}
          series={[
            {
              data: portfolioValues,
              color: lineColor,
              area: true,
              showMark: false,
              curve: "monotoneX",
            },
          ]}
          margin={{ top: 10, bottom: 30, left: 60, right: 10 }}
          slotProps={{ legend: { hidden: true } }}
          sx={{
            "& .MuiAreaElement-root": {
              fillOpacity: 0.18,
            },
          }}
        />
      </Box>
    </Paper>
  );
};

export default InvestorPortfolioGrowth;

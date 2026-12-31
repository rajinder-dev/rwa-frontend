import React from "react";
import { Box, Paper, Typography, useTheme } from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";

const cardSx = {
  p: 3,
  borderRadius: 1.5,
  boxShadow: (theme) => theme.palette.shadow.statCard,
  border: (theme) => `1px solid ${theme.palette.border.light}`,
  bgcolor: "background.paper",
};

const InvestorIncomeVsExpenses = () => {
  const theme = useTheme();
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const income = [10500, 11500, 10500, 12500, 12500, 10500, 11000];
  const expenses = [3200, 3800, 3500, 4200, 4000, 3000, 3400];

  return (
    <Paper elevation={0} sx={cardSx}>
      <Typography
        variant="subtitle1"
        fontWeight={700}
        sx={{ color: "text.primary" }}
      >
        Income vs Expenses
      </Typography>
      <Typography variant="body2" sx={{ color: "text.muted", mt: 0.25, mb: 2 }}>
        Weekly breakdown
      </Typography>

      <Box sx={{ width: "100%", height: 300 }}>
        <BarChart
          xAxis={[{ scaleType: "band", data: days }]}
          yAxis={[
            {
              valueFormatter: (v) => `SAR ${(v / 1000).toFixed(1)}k`,
            },
          ]}
          series={[
            {
              data: income,
              label: "Income",
              color: theme.palette.border.medium,
            },
            {
              data: expenses,
              label: "Expenses",
              color: theme.palette.border.light,
            },
          ]}
          margin={{ top: 10, bottom: 30, left: 60, right: 10 }}
          slotProps={{ legend: { hidden: true } }}
        />
      </Box>
    </Paper>
  );
};

export default InvestorIncomeVsExpenses;

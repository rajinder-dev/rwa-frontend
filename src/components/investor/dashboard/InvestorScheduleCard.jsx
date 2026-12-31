import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  Typography,
  IconButton,
} from "@mui/material";
import { ViewList } from "@mui/icons-material";

const scheduleItems = [
  {
    title: "Asset Manager Call",
    description: "Gold Investment",
    time: "9:30 AM",
    icon: "🈱",
  },
  {
    title: "Token Claims",
    description: "Solar Energy Portfolio",
    time: "11:00 AM",
    icon: "🈱",
  },
  {
    title: "Quarterly Report",
    description: "Multi-Asset Portfolio",
    time: "1:00 PM",
    icon: "🈱",
  },
];

const InvestorScheduleCard = () => {
  return (
    <Card sx={{ borderRadius: 2, boxShadow: 2, p: 2 }}>
      <CardHeader title="Schedule" />
      <CardContent>
        {scheduleItems.map((item, index) => (
          <Typography key={index} variant="body2" sx={{ mb: 2 }}>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {item.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {item.description}
            </Typography>
            <IconButton size="small" sx={{ ml: 1 }}>
              {item.icon}
            </IconButton>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {item.time}
            </Typography>
          </Typography>
        ))}
      </CardContent>
      <IconButton size="small" sx={{ ml: -2 }}>
        <ViewList />
      </IconButton>
    </Card>
  );
};
export default InvestorScheduleCard;

export interface DashboardStats {
  totalUsers: number;
  totalVendors: number;
  totalBookings: number;
  totalRevenue: number;
  userGrowth: string;
  vendorGrowth: string;
  bookingGrowth: string;
  revenueGrowth: string;
}

export interface StatItem {
  id: number;
  name: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  change: string;
  changeType: "positive" | "negative";
}

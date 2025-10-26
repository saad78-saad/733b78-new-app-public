import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CopyButton } from '@/components/ui/copy-button';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Calendar, 
  Users, 
  Download,
  RefreshCw,
  PieChart,
  BarChart3,
  Target,
  CreditCard,
  Clock,
  AlertCircle
} from 'lucide-react';
import { revenueAnalyticsService, RevenueAnalytics } from '@/lib/revenue-analytics';

interface RevenueCardProps {
  title: string;
  value: string;
  change?: number;
  icon: React.ReactNode;
  description?: string;
  trend?: 'up' | 'down' | 'neutral';
}

function RevenueCard({ title, value, change, icon, description, trend }: RevenueCardProps) {
  const getTrendColor = () => {
    if (trend === 'up') return 'text-green-600';
    if (trend === 'down') return 'text-red-600';
    return 'text-gray-600';
  };

  const getTrendIcon = () => {
    if (trend === 'up') return <TrendingUp className="h-4 w-4" />;
    if (trend === 'down') return <TrendingDown className="h-4 w-4" />;
    return null;
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
          <div className="text-gray-400">{icon}</div>
        </div>
        <div className="space-y-1">
          <div className="text-2xl font-bold">{value}</div>
          {change !== undefined && (
            <div className={`flex items-center text-xs ${getTrendColor()}`}>
              {getTrendIcon()}
              <span className="ml-1">
                {change > 0 ? '+' : ''}{change.toFixed(1)}% from last month
              </span>
            </div>
          )}
          {description && (
            <p className="text-xs text-gray-500">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface ServiceRevenueChartProps {
  data: { serviceName: string; revenue: number; count: number; percentage: number }[];
}

function ServiceRevenueChart({ data }: ServiceRevenueChartProps) {
  const maxRevenue = Math.max(...data.map(item => item.revenue));

  return (
    <div className="space-y-4">
      {data.slice(0, 5).map((service, index) => (
        <div key={service.serviceName} className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{service.serviceName}</span>
            <div className="flex items-center space-x-2">
              <span className="text-gray-600">{service.count} appointments</span>
              <span className="font-semibold">{service.revenue.toLocaleString()} PKR</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Progress 
              value={(service.revenue / maxRevenue) * 100} 
              className="flex-1 h-2" 
            />
            <span className="text-xs text-gray-500 w-12">
              {service.percentage.toFixed(1)}%
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

interface MonthlyRevenueChartProps {
  data: { month: string; revenue: number; appointments: number }[];
}

function MonthlyRevenueChart({ data }: MonthlyRevenueChartProps) {
  const maxRevenue = Math.max(...data.map(item => item.revenue));

  return (
    <div className="space-y-3">
      {data.slice(-6).map((month, index) => (
        <div key={month.month} className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{month.month}</span>
            <div className="flex items-center space-x-2">
              <span className="text-gray-600">{month.appointments} appointments</span>
              <span className="font-semibold">{month.revenue.toLocaleString()} PKR</span>
            </div>
          </div>
          <Progress 
            value={maxRevenue > 0 ? (month.revenue / maxRevenue) * 100 : 0} 
            className="h-2" 
          />
        </div>
      ))}
    </div>
  );
}

export default function RevenueAnalytics() {
  const [analytics, setAnalytics] = useState<RevenueAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState<{ start: Date; end: Date } | undefined>(undefined);
  const [exportFormat, setExportFormat] = useState<'csv' | 'excel' | 'json'>('csv');

  useEffect(() => {
    loadAnalytics();
  }, [dateRange]);

  const loadAnalytics = () => {
    setIsLoading(true);
    try {
      const data = revenueAnalyticsService.calculateRevenueAnalytics(dateRange);
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading revenue analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    try {
      const data = revenueAnalyticsService.exportRevenueData(exportFormat, dateRange);
      const blob = new Blob([data], { 
        type: exportFormat === 'json' ? 'application/json' : 'text/csv' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `revenue-report-${new Date().toISOString().split('T')[0]}.${exportFormat}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  };

  const generateSampleData = () => {
    revenueAnalyticsService.generateSampleData();
    loadAnalytics();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Loading revenue analytics...</span>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Revenue Data</h3>
        <p className="text-gray-600 mb-4">No appointment data found to generate revenue analytics.</p>
        <Button onClick={generateSampleData}>
          Generate Sample Data
        </Button>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getTrend = (value: number): 'up' | 'down' | 'neutral' => {
    if (value > 5) return 'up';
    if (value < -5) return 'down';
    return 'neutral';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Revenue Analytics</h2>
          <p className="text-gray-600">Track your clinic's financial performance and growth</p>
        </div>
        <div className="flex items-center space-x-2">
          <select 
            value={exportFormat} 
            onChange={(e) => setExportFormat(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="csv">CSV</option>
            <option value="excel">Excel</option>
            <option value="json">JSON</option>
          </select>
          <Button onClick={handleExport} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={loadAnalytics} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <RevenueCard
          title="Total Revenue"
          value={formatCurrency(analytics.totalRevenue)}
          icon={<DollarSign className="h-4 w-4" />}
          description="All-time revenue"
        />
        
        <RevenueCard
          title="Monthly Revenue"
          value={formatCurrency(analytics.monthlyRevenue)}
          change={analytics.growthRate}
          trend={getTrend(analytics.growthRate)}
          icon={<TrendingUp className="h-4 w-4" />}
          description="Current month"
        />
        
        <RevenueCard
          title="Weekly Revenue"
          value={formatCurrency(analytics.weeklyRevenue)}
          icon={<Calendar className="h-4 w-4" />}
          description="Last 7 days"
        />
        
        <RevenueCard
          title="Daily Revenue"
          value={formatCurrency(analytics.dailyRevenue)}
          icon={<Clock className="h-4 w-4" />}
          description="Today"
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <RevenueCard
          title="Average Appointment Value"
          value={formatCurrency(analytics.averageAppointmentValue)}
          icon={<Target className="h-4 w-4" />}
          description="Per appointment"
        />
        
        <RevenueCard
          title="Projected Monthly Revenue"
          value={formatCurrency(analytics.projectedMonthlyRevenue)}
          icon={<TrendingUp className="h-4 w-4" />}
          description="Based on current trend"
        />
        
        <RevenueCard
          title="Payment Status"
          value={`${analytics.paymentStatus.paid.count} Paid`}
          icon={<CreditCard className="h-4 w-4" />}
          description={`${analytics.paymentStatus.pending.count} pending, ${analytics.paymentStatus.cancelled.count} cancelled`}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Service Revenue Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChart className="h-5 w-5 mr-2" />
              Revenue by Service
            </CardTitle>
            <CardDescription>
              Top performing services by revenue
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.revenueByService.length > 0 ? (
              <ServiceRevenueChart data={analytics.revenueByService} />
            ) : (
              <div className="text-center py-8 text-gray-500">
                No service data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Monthly Revenue Trend
            </CardTitle>
            <CardDescription>
              Revenue performance over the last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.revenueByMonth.length > 0 ? (
              <MonthlyRevenueChart data={analytics.revenueByMonth} />
            ) : (
              <div className="text-center py-8 text-gray-500">
                No monthly data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Doctor Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="h-5 w-5 mr-2" />
            Doctor Performance
          </CardTitle>
          <CardDescription>
            Revenue generated by each doctor
          </CardDescription>
        </CardHeader>
        <CardContent>
          {analytics.revenueByDoctor.length > 0 ? (
            <div className="space-y-4">
              {analytics.revenueByDoctor.map((doctor, index) => (
                <div key={doctor.doctorName} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium">{doctor.doctorName}</div>
                      <div className="text-sm text-gray-600">{doctor.count} appointments</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{formatCurrency(doctor.revenue)}</div>
                    <div className="text-sm text-gray-600">{doctor.percentage.toFixed(1)}% of total</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No doctor performance data available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Services */}
      <Card>
        <CardHeader>
          <CardTitle>Top Services by Revenue</CardTitle>
          <CardDescription>
            Your most profitable services
          </CardDescription>
        </CardHeader>
        <CardContent>
          {analytics.topServices.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {analytics.topServices.map((service, index) => (
                <div key={service.name} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={index === 0 ? 'default' : 'secondary'}>
                      #{index + 1}
                    </Badge>
                    <span className="text-sm text-gray-600">
                      {service.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="font-medium mb-1">{service.name}</div>
                  <div className="text-lg font-bold text-green-600">
                    {formatCurrency(service.revenue)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No service data available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Manage your revenue data and settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button onClick={generateSampleData} variant="outline">
              Generate Sample Data
            </Button>
            <Button 
              onClick={() => revenueAnalyticsService.clearAllData()} 
              variant="outline"
              className="text-red-600 hover:text-red-700"
            >
              Clear All Data
            </Button>
            <CopyButton 
              text={JSON.stringify(analytics, null, 2)}
              label="Copy Analytics Data"
              variant="outline"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
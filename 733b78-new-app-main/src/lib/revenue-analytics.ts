// Revenue analytics service for comprehensive financial tracking

export interface AppointmentRecord {
  referenceNumber: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  serviceCurrency: string;
  doctorId: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  status: 'confirmed' | 'completed' | 'cancelled' | 'no-show';
  paymentStatus: 'pending' | 'paid' | 'cancelled';
  notes: string;
  totalAmount: number;
  createdAt?: string;
}

export interface RevenueAnalytics {
  totalRevenue: number;
  monthlyRevenue: number;
  weeklyRevenue: number;
  dailyRevenue: number;
  averageAppointmentValue: number;
  growthRate: number;
  projectedMonthlyRevenue: number;
  
  revenueByService: {
    serviceName: string;
    revenue: number;
    count: number;
    percentage: number;
  }[];
  
  revenueByDoctor: {
    doctorName: string;
    revenue: number;
    count: number;
    percentage: number;
  }[];
  
  revenueByMonth: {
    month: string;
    revenue: number;
    appointments: number;
  }[];
  
  paymentStatus: {
    paid: { count: number; amount: number };
    pending: { count: number; amount: number };
    cancelled: { count: number; amount: number };
  };
  
  topServices: {
    name: string;
    revenue: number;
    percentage: number;
  }[];
}

class RevenueAnalyticsService {
  private readonly APPOINTMENTS_KEY = 'clinic_revenue_appointments';
  private readonly ANALYTICS_KEY = 'clinic_revenue_analytics';

  // Save appointment for revenue tracking
  saveAppointment(appointment: AppointmentRecord): void {
    try {
      const appointments = this.getAppointments();
      const appointmentWithTimestamp = {
        ...appointment,
        createdAt: appointment.createdAt || new Date().toISOString()
      };
      
      appointments.push(appointmentWithTimestamp);
      localStorage.setItem(this.APPOINTMENTS_KEY, JSON.stringify(appointments));
      
      // Recalculate analytics
      this.calculateAndSaveAnalytics();
    } catch (error) {
      console.error('Error saving appointment for revenue tracking:', error);
    }
  }

  // Get all appointments
  getAppointments(): AppointmentRecord[] {
    try {
      const stored = localStorage.getItem(this.APPOINTMENTS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error getting appointments:', error);
      return [];
    }
  }

  // Update appointment status
  updateAppointmentStatus(referenceNumber: string, status: AppointmentRecord['status'], paymentStatus?: AppointmentRecord['paymentStatus']): void {
    try {
      const appointments = this.getAppointments();
      const index = appointments.findIndex(apt => apt.referenceNumber === referenceNumber);
      
      if (index !== -1) {
        appointments[index].status = status;
        if (paymentStatus) {
          appointments[index].paymentStatus = paymentStatus;
        }
        
        localStorage.setItem(this.APPOINTMENTS_KEY, JSON.stringify(appointments));
        this.calculateAndSaveAnalytics();
      }
    } catch (error) {
      console.error('Error updating appointment status:', error);
    }
  }

  // Calculate comprehensive revenue analytics
  calculateRevenueAnalytics(dateRange?: { start: Date; end: Date }): RevenueAnalytics {
    try {
      let appointments = this.getAppointments();
      
      // Filter by date range if provided
      if (dateRange) {
        appointments = appointments.filter(apt => {
          const aptDate = new Date(apt.appointmentDate);
          return aptDate >= dateRange.start && aptDate <= dateRange.end;
        });
      }

      // Calculate total revenue (only from paid appointments)
      const paidAppointments = appointments.filter(apt => apt.paymentStatus === 'paid');
      const totalRevenue = paidAppointments.reduce((sum, apt) => sum + apt.totalAmount, 0);

      // Calculate time-based revenue
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      const monthlyAppointments = paidAppointments.filter(apt => 
        new Date(apt.appointmentDate) >= startOfMonth
      );
      const weeklyAppointments = paidAppointments.filter(apt => 
        new Date(apt.appointmentDate) >= startOfWeek
      );
      const dailyAppointments = paidAppointments.filter(apt => 
        new Date(apt.appointmentDate).toDateString() === startOfDay.toDateString()
      );

      const monthlyRevenue = monthlyAppointments.reduce((sum, apt) => sum + apt.totalAmount, 0);
      const weeklyRevenue = weeklyAppointments.reduce((sum, apt) => sum + apt.totalAmount, 0);
      const dailyRevenue = dailyAppointments.reduce((sum, apt) => sum + apt.totalAmount, 0);

      // Calculate average appointment value
      const averageAppointmentValue = paidAppointments.length > 0 
        ? totalRevenue / paidAppointments.length 
        : 0;

      // Calculate growth rate (month-over-month)
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      const lastMonthAppointments = paidAppointments.filter(apt => {
        const aptDate = new Date(apt.appointmentDate);
        return aptDate >= lastMonth && aptDate <= endOfLastMonth;
      });
      const lastMonthRevenue = lastMonthAppointments.reduce((sum, apt) => sum + apt.totalAmount, 0);
      const growthRate = lastMonthRevenue > 0 
        ? ((monthlyRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 
        : 0;

      // Project monthly revenue based on current daily average
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const daysPassed = now.getDate();
      const projectedMonthlyRevenue = daysPassed > 0 
        ? (monthlyRevenue / daysPassed) * daysInMonth 
        : monthlyRevenue;

      // Revenue by service
      const serviceRevenue = new Map<string, { revenue: number; count: number }>();
      paidAppointments.forEach(apt => {
        const current = serviceRevenue.get(apt.serviceName) || { revenue: 0, count: 0 };
        serviceRevenue.set(apt.serviceName, {
          revenue: current.revenue + apt.totalAmount,
          count: current.count + 1
        });
      });

      const revenueByService = Array.from(serviceRevenue.entries())
        .map(([serviceName, data]) => ({
          serviceName,
          revenue: data.revenue,
          count: data.count,
          percentage: totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0
        }))
        .sort((a, b) => b.revenue - a.revenue);

      // Revenue by doctor
      const doctorRevenue = new Map<string, { revenue: number; count: number }>();
      paidAppointments.forEach(apt => {
        const current = doctorRevenue.get(apt.doctorName) || { revenue: 0, count: 0 };
        doctorRevenue.set(apt.doctorName, {
          revenue: current.revenue + apt.totalAmount,
          count: current.count + 1
        });
      });

      const revenueByDoctor = Array.from(doctorRevenue.entries())
        .map(([doctorName, data]) => ({
          doctorName,
          revenue: data.revenue,
          count: data.count,
          percentage: totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0
        }))
        .sort((a, b) => b.revenue - a.revenue);

      // Revenue by month (last 12 months)
      const monthlyData = new Map<string, { revenue: number; appointments: number }>();
      for (let i = 11; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthKey = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        monthlyData.set(monthKey, { revenue: 0, appointments: 0 });
      }

      paidAppointments.forEach(apt => {
        const aptDate = new Date(apt.appointmentDate);
        const monthKey = aptDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        const current = monthlyData.get(monthKey);
        if (current) {
          current.revenue += apt.totalAmount;
          current.appointments += 1;
        }
      });

      const revenueByMonth = Array.from(monthlyData.entries()).map(([month, data]) => ({
        month,
        revenue: data.revenue,
        appointments: data.appointments
      }));

      // Payment status breakdown
      const paymentStatus = {
        paid: {
          count: appointments.filter(apt => apt.paymentStatus === 'paid').length,
          amount: appointments.filter(apt => apt.paymentStatus === 'paid').reduce((sum, apt) => sum + apt.totalAmount, 0)
        },
        pending: {
          count: appointments.filter(apt => apt.paymentStatus === 'pending').length,
          amount: appointments.filter(apt => apt.paymentStatus === 'pending').reduce((sum, apt) => sum + apt.totalAmount, 0)
        },
        cancelled: {
          count: appointments.filter(apt => apt.paymentStatus === 'cancelled').length,
          amount: appointments.filter(apt => apt.paymentStatus === 'cancelled').reduce((sum, apt) => sum + apt.totalAmount, 0)
        }
      };

      // Top services
      const topServices = revenueByService.slice(0, 5).map(service => ({
        name: service.serviceName,
        revenue: service.revenue,
        percentage: service.percentage
      }));

      return {
        totalRevenue,
        monthlyRevenue,
        weeklyRevenue,
        dailyRevenue,
        averageAppointmentValue,
        growthRate,
        projectedMonthlyRevenue,
        revenueByService,
        revenueByDoctor,
        revenueByMonth,
        paymentStatus,
        topServices
      };
    } catch (error) {
      console.error('Error calculating revenue analytics:', error);
      return this.getEmptyAnalytics();
    }
  }

  // Get empty analytics structure
  private getEmptyAnalytics(): RevenueAnalytics {
    return {
      totalRevenue: 0,
      monthlyRevenue: 0,
      weeklyRevenue: 0,
      dailyRevenue: 0,
      averageAppointmentValue: 0,
      growthRate: 0,
      projectedMonthlyRevenue: 0,
      revenueByService: [],
      revenueByDoctor: [],
      revenueByMonth: [],
      paymentStatus: {
        paid: { count: 0, amount: 0 },
        pending: { count: 0, amount: 0 },
        cancelled: { count: 0, amount: 0 }
      },
      topServices: []
    };
  }

  // Calculate and save analytics to cache
  private calculateAndSaveAnalytics(): void {
    try {
      const analytics = this.calculateRevenueAnalytics();
      localStorage.setItem(this.ANALYTICS_KEY, JSON.stringify({
        ...analytics,
        lastUpdated: new Date().toISOString()
      }));
    } catch (error) {
      console.error('Error saving analytics:', error);
    }
  }

  // Export revenue data
  exportRevenueData(format: 'csv' | 'excel' | 'json', dateRange?: { start: Date; end: Date }): string {
    try {
      let appointments = this.getAppointments();
      
      if (dateRange) {
        appointments = appointments.filter(apt => {
          const aptDate = new Date(apt.appointmentDate);
          return aptDate >= dateRange.start && aptDate <= dateRange.end;
        });
      }

      if (format === 'json') {
        return JSON.stringify({
          exportDate: new Date().toISOString(),
          dateRange,
          appointments,
          analytics: this.calculateRevenueAnalytics(dateRange)
        }, null, 2);
      }

      // CSV/Excel format
      const headers = [
        'Reference Number',
        'Patient Name',
        'Service',
        'Doctor',
        'Date',
        'Time',
        'Amount',
        'Currency',
        'Status',
        'Payment Status',
        'Created At'
      ];

      const rows = appointments.map(apt => [
        apt.referenceNumber,
        apt.patientName,
        apt.serviceName,
        apt.doctorName,
        apt.appointmentDate,
        apt.appointmentTime,
        apt.totalAmount.toString(),
        apt.serviceCurrency,
        apt.status,
        apt.paymentStatus,
        apt.createdAt || ''
      ]);

      if (format === 'csv') {
        const csvContent = [headers, ...rows]
          .map(row => row.map(cell => `"${cell}"`).join(','))
          .join('\n');
        return csvContent;
      }

      // Excel format (tab-separated)
      const excelContent = [headers, ...rows]
        .map(row => row.join('\t'))
        .join('\n');
      return excelContent;
    } catch (error) {
      console.error('Error exporting revenue data:', error);
      return '';
    }
  }

  // Generate sample data for testing
  generateSampleData(): void {
    try {
      const sampleAppointments: AppointmentRecord[] = [
        {
          referenceNumber: 'APT-001',
          patientName: 'John Doe',
          patientEmail: 'john@example.com',
          patientPhone: '+1234567890',
          serviceId: 'general',
          serviceName: 'General Consultation',
          servicePrice: 2000,
          serviceCurrency: 'PKR',
          doctorId: 'dr1',
          doctorName: 'Dr. Smith',
          appointmentDate: '2024-01-15',
          appointmentTime: '10:00',
          status: 'completed',
          paymentStatus: 'paid',
          notes: 'Regular checkup',
          totalAmount: 2000,
          createdAt: '2024-01-15T10:00:00.000Z'
        },
        {
          referenceNumber: 'APT-002',
          patientName: 'Jane Smith',
          patientEmail: 'jane@example.com',
          patientPhone: '+1234567891',
          serviceId: 'cardiology',
          serviceName: 'Cardiology Consultation',
          servicePrice: 4000,
          serviceCurrency: 'PKR',
          doctorId: 'dr2',
          doctorName: 'Dr. Johnson',
          appointmentDate: '2024-01-16',
          appointmentTime: '14:00',
          status: 'completed',
          paymentStatus: 'paid',
          notes: 'Heart checkup',
          totalAmount: 4000,
          createdAt: '2024-01-16T14:00:00.000Z'
        },
        {
          referenceNumber: 'APT-003',
          patientName: 'Ahmed Ali',
          patientEmail: 'ahmed@example.com',
          patientPhone: '+1234567892',
          serviceId: 'pediatrics',
          serviceName: 'Pediatric Consultation',
          servicePrice: 2500,
          serviceCurrency: 'PKR',
          doctorId: 'dr3',
          doctorName: 'Dr. Williams',
          appointmentDate: '2024-01-17',
          appointmentTime: '11:00',
          status: 'confirmed',
          paymentStatus: 'pending',
          notes: 'Child vaccination',
          totalAmount: 2500,
          createdAt: '2024-01-17T11:00:00.000Z'
        }
      ];

      // Clear existing data and add sample data
      localStorage.setItem(this.APPOINTMENTS_KEY, JSON.stringify(sampleAppointments));
      this.calculateAndSaveAnalytics();
      
      console.log('Sample revenue data generated successfully');
    } catch (error) {
      console.error('Error generating sample data:', error);
    }
  }

  // Clear all revenue data
  clearAllData(): void {
    try {
      localStorage.removeItem(this.APPOINTMENTS_KEY);
      localStorage.removeItem(this.ANALYTICS_KEY);
      console.log('All revenue data cleared');
    } catch (error) {
      console.error('Error clearing revenue data:', error);
    }
  }

  // Get cached analytics or calculate fresh
  getCachedAnalytics(): RevenueAnalytics | null {
    try {
      const cached = localStorage.getItem(this.ANALYTICS_KEY);
      if (cached) {
        const data = JSON.parse(cached);
        // Check if cache is less than 1 hour old
        const lastUpdated = new Date(data.lastUpdated);
        const now = new Date();
        const hoursDiff = (now.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60);
        
        if (hoursDiff < 1) {
          return data;
        }
      }
      return null;
    } catch (error) {
      console.error('Error getting cached analytics:', error);
      return null;
    }
  }
}

// Create and export service instance
export const revenueAnalyticsService = new RevenueAnalyticsService();
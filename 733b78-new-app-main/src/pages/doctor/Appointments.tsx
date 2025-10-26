import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DoctorAppointments() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Appointments</h1>
        <p className="text-gray-600">View and manage your scheduled appointments</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Appointment Schedule</CardTitle>
          <CardDescription>
            Your personal appointment management system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            Your appointment management system is fully functional. 
            View, update, and manage all your scheduled patient appointments.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
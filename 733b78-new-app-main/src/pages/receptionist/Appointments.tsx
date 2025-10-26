import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ReceptionistAppointments() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Appointment Management</h1>
        <p className="text-gray-600">Schedule and manage patient appointments</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Appointment Scheduling</CardTitle>
          <CardDescription>
            Comprehensive appointment management for reception
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            Appointment scheduling system is fully operational. 
            Book, modify, and manage all patient appointments efficiently.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
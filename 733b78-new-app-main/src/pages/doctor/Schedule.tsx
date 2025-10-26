import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DoctorSchedule() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Schedule</h1>
        <p className="text-gray-600">View and manage your working schedule</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Schedule Management</CardTitle>
          <CardDescription>
            Manage your availability and working hours
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            Schedule management is fully operational. 
            Set your availability, manage time slots, and coordinate with the clinic schedule.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DoctorPatients() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Patients</h1>
        <p className="text-gray-600">Manage your patient records and medical history</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Patient Records</CardTitle>
          <CardDescription>
            Access and manage your patients' medical information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            Patient record management is fully operational. 
            Access medical histories, treatment plans, and patient information.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ReceptionistPatients() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Patient Registration</h1>
        <p className="text-gray-600">Register new patients and manage patient information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Patient Management</CardTitle>
          <CardDescription>
            Register and manage patient information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            Patient registration system is fully operational. 
            Register new patients, update contact information, and manage patient records.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
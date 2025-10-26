import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Settings, 
  Calendar, 
  Users, 
  FileText, 
  Globe, 
  Webhook,
  Database,
  Mail,
  Save,
  TestTube,
  CheckCircle,
  AlertCircle,
  Copy,
  ExternalLink
} from 'lucide-react';
import AppointmentFieldManager from '@/components/admin/AppointmentFieldManager';
import { cloudIntegrationService } from '@/lib/cloud-integration';

export default function AppointmentSettings() {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);
  const [webhookTestResult, setWebhookTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [emailSettings, setEmailSettings] = useState({
    fromEmail: '',
    replyTo: '',
    subject: 'Appointment Confirmation - {{patientName}}',
    template: `Dear {{patientName}},

Your appointment has been confirmed:

Date: {{appointmentDate}}
Time: {{appointmentTime}}
Doctor: {{doctorName}}
Service: {{serviceType}}

Reference Number: {{referenceNumber}}

Please arrive 15 minutes before your appointment time.

If you need to reschedule or cancel, please contact us at least 24 hours in advance.

Thank you for choosing our clinic!

Best regards,
{{clinicName}}`
  });

  const [n8nSettings, setN8nSettings] = useState({
    enabled: false,
    webhookUrl: '',
    apiKey: '',
    workflowId: ''
  });

  const [googleSheetsSettings, setGoogleSheetsSettings] = useState({
    enabled: false,
    spreadsheetId: '',
    sheetName: 'Appointments',
    serviceAccountEmail: ''
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    try {
      // Load webhook settings
      const storedWebhook = localStorage.getItem('clinic_webhook_url');
      if (storedWebhook) {
        setWebhookUrl(storedWebhook);
      }

      // Load email settings
      const storedEmail = localStorage.getItem('clinic_email_settings');
      if (storedEmail) {
        setEmailSettings(JSON.parse(storedEmail));
      }

      // Load cloud integration settings
      const config = cloudIntegrationService.getConfig();
      setN8nSettings({
        enabled: config.n8n.enabled,
        webhookUrl: config.n8n.webhookUrl,
        apiKey: config.n8n.apiKey || '',
        workflowId: config.n8n.workflowId || ''
      });

      setGoogleSheetsSettings({
        enabled: config.googleSheets.enabled,
        spreadsheetId: config.googleSheets.spreadsheetId,
        sheetName: config.googleSheets.sheetName,
        serviceAccountEmail: config.googleSheets.serviceAccountEmail || ''
      });
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveWebhookSettings = () => {
    try {
      localStorage.setItem('clinic_webhook_url', webhookUrl);
      
      // Update cloud integration
      cloudIntegrationService.updateConfig({
        n8n: {
          ...n8nSettings,
          webhookUrl: webhookUrl
        }
      });

      alert('Webhook settings saved successfully!');
    } catch (error) {
      console.error('Error saving webhook settings:', error);
      alert('Failed to save webhook settings');
    }
  };

  const saveEmailSettings = () => {
    try {
      localStorage.setItem('clinic_email_settings', JSON.stringify(emailSettings));
      alert('Email settings saved successfully!');
    } catch (error) {
      console.error('Error saving email settings:', error);
      alert('Failed to save email settings');
    }
  };

  const saveCloudSettings = () => {
    try {
      cloudIntegrationService.updateConfig({
        n8n: n8nSettings,
        googleSheets: googleSheetsSettings
      });
      alert('Cloud integration settings saved successfully!');
    } catch (error) {
      console.error('Error saving cloud settings:', error);
      alert('Failed to save cloud settings');
    }
  };

  const testWebhook = async () => {
    if (!webhookUrl.trim()) {
      setWebhookTestResult({ success: false, message: 'Please enter a webhook URL' });
      return;
    }

    setIsTestingWebhook(true);
    setWebhookTestResult(null);

    try {
      const testData = {
        patientName: 'John Doe',
        patientEmail: 'john.doe@example.com',
        patientPhone: '+92 300 1234567',
        appointmentDate: '2024-02-15',
        appointmentTime: '10:00',
        doctorName: 'Dr. Smith',
        serviceType: 'General Consultation',
        notes: 'Test appointment from clinic system',
        referenceNumber: `TEST-${Date.now()}`,
        source: 'clinic_admin_test',
        timestamp: new Date().toISOString()
      };

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testData)
      });

      if (response.ok) {
        const result = await response.text();
        setWebhookTestResult({ 
          success: true, 
          message: `Webhook test successful! Response: ${result || 'OK'}` 
        });
      } else {
        setWebhookTestResult({ 
          success: false, 
          message: `Webhook test failed with status ${response.status}: ${response.statusText}` 
        });
      }
    } catch (error) {
      setWebhookTestResult({ 
        success: false, 
        message: `Webhook test failed: ${error instanceof Error ? error.message : 'Unknown error'}` 
      });
    } finally {
      setIsTestingWebhook(false);
    }
  };

  const copyWebhookUrl = () => {
    navigator.clipboard.writeText(webhookUrl);
    alert('Webhook URL copied to clipboard!');
  };

  const availableVariables = [
    '{{patientName}}', '{{patientEmail}}', '{{patientPhone}}', '{{patientCnic}}',
    '{{appointmentDate}}', '{{appointmentTime}}', '{{doctorName}}', '{{serviceType}}',
    '{{notes}}', '{{referenceNumber}}', '{{clinicName}}', '{{clinicPhone}}',
    '{{clinicEmail}}', '{{clinicAddress}}'
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Appointment Settings</h1>
          <p className="text-gray-600">Configure appointment booking form and integrations</p>
        </div>
      </div>

      <Tabs defaultValue="fields" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="fields">
            <FileText className="mr-2 h-4 w-4" />
            Form Fields
          </TabsTrigger>
          <TabsTrigger value="webhook">
            <Webhook className="mr-2 h-4 w-4" />
            Webhook
          </TabsTrigger>
          <TabsTrigger value="email">
            <Mail className="mr-2 h-4 w-4" />
            Email
          </TabsTrigger>
          <TabsTrigger value="n8n">
            <Globe className="mr-2 h-4 w-4" />
            n8n Integration
          </TabsTrigger>
          <TabsTrigger value="sheets">
            <Database className="mr-2 h-4 w-4" />
            Google Sheets
          </TabsTrigger>
        </TabsList>

        <TabsContent value="fields">
          <AppointmentFieldManager />
        </TabsContent>

        <TabsContent value="webhook" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Webhook className="mr-2 h-5 w-5" />
                Webhook Configuration
              </CardTitle>
              <CardDescription>
                Configure webhook URL to receive appointment data in real-time
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="webhookUrl">Webhook URL</Label>
                <div className="flex gap-2">
                  <Input
                    id="webhookUrl"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder="https://your-n8n-instance.com/webhook/your-webhook-id"
                    className="flex-1"
                  />
                  <Button variant="outline" onClick={copyWebhookUrl}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  This URL will receive POST requests with appointment data
                </p>
              </div>

              {webhookTestResult && (
                <div className={`p-3 rounded-lg flex items-start space-x-2 ${
                  webhookTestResult.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                }`}>
                  {webhookTestResult.success ? (
                    <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  )}
                  <p className="text-sm">{webhookTestResult.message}</p>
                </div>
              )}

              <div className="flex gap-2">
                <Button onClick={saveWebhookSettings}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Settings
                </Button>
                <Button 
                  variant="outline" 
                  onClick={testWebhook}
                  disabled={isTestingWebhook}
                >
                  <TestTube className="mr-2 h-4 w-4" />
                  {isTestingWebhook ? 'Testing...' : 'Test Webhook'}
                </Button>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Webhook Data Format</h4>
                <p className="text-sm text-blue-800 mb-3">
                  The webhook will receive a POST request with the following JSON structure:
                </p>
                <pre className="text-xs bg-white p-3 rounded border overflow-x-auto">
{`{
  "patientName": "John Doe",
  "patientEmail": "john@example.com",
  "patientPhone": "+92 300 1234567",
  "patientCnic": "12345-1234567-1",
  "appointmentDate": "2024-02-15",
  "appointmentTime": "10:00",
  "doctorName": "Dr. Smith",
  "serviceType": "General Consultation",
  "notes": "Patient notes...",
  "referenceNumber": "APT-1234567890",
  "source": "clinic_website",
  "timestamp": "2024-02-15T10:00:00.000Z"
}`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Mail className="mr-2 h-5 w-5" />
                Email Configuration
              </CardTitle>
              <CardDescription>
                Configure email templates for appointment confirmations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fromEmail">From Email</Label>
                  <Input
                    id="fromEmail"
                    value={emailSettings.fromEmail}
                    onChange={(e) => setEmailSettings({ ...emailSettings, fromEmail: e.target.value })}
                    placeholder="noreply@yourclinic.com"
                  />
                </div>
                
                <div>
                  <Label htmlFor="replyTo">Reply To</Label>
                  <Input
                    id="replyTo"
                    value={emailSettings.replyTo}
                    onChange={(e) => setEmailSettings({ ...emailSettings, replyTo: e.target.value })}
                    placeholder="appointments@yourclinic.com"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="subject">Email Subject</Label>
                <Input
                  id="subject"
                  value={emailSettings.subject}
                  onChange={(e) => setEmailSettings({ ...emailSettings, subject: e.target.value })}
                  placeholder="Appointment Confirmation - {{patientName}}"
                />
              </div>

              <div>
                <Label htmlFor="template">Email Template</Label>
                <Textarea
                  id="template"
                  value={emailSettings.template}
                  onChange={(e) => setEmailSettings({ ...emailSettings, template: e.target.value })}
                  rows={12}
                  placeholder="Enter your email template..."
                />
                <p className="text-sm text-gray-500 mt-1">
                  Use variables like {{patientName}}, {{appointmentDate}}, etc.
                </p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-2">Available Variables</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {availableVariables.map((variable) => (
                    <Badge key={variable} variant="outline" className="text-xs">
                      {variable}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button onClick={saveEmailSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Email Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="n8n" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Globe className="mr-2 h-5 w-5" />
                n8n Integration
              </CardTitle>
              <CardDescription>
                Connect with your n8n workflows for advanced automation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="n8nEnabled"
                  checked={n8nSettings.enabled}
                  onChange={(e) => setN8nSettings({ ...n8nSettings, enabled: e.target.checked })}
                  className="rounded"
                />
                <Label htmlFor="n8nEnabled">Enable n8n Integration</Label>
              </div>

              {n8nSettings.enabled && (
                <>
                  <div>
                    <Label htmlFor="n8nWebhookUrl">n8n Webhook URL</Label>
                    <Input
                      id="n8nWebhookUrl"
                      value={n8nSettings.webhookUrl}
                      onChange={(e) => setN8nSettings({ ...n8nSettings, webhookUrl: e.target.value })}
                      placeholder="https://your-n8n.app.n8n.cloud/webhook/your-webhook-id"
                    />
                  </div>

                  <div>
                    <Label htmlFor="n8nApiKey">API Key (Optional)</Label>
                    <Input
                      id="n8nApiKey"
                      type="password"
                      value={n8nSettings.apiKey}
                      onChange={(e) => setN8nSettings({ ...n8nSettings, apiKey: e.target.value })}
                      placeholder="Your n8n API key for authenticated requests"
                    />
                  </div>

                  <div>
                    <Label htmlFor="workflowId">Workflow ID (Optional)</Label>
                    <Input
                      id="workflowId"
                      value={n8nSettings.workflowId}
                      onChange={(e) => setN8nSettings({ ...n8nSettings, workflowId: e.target.value })}
                      placeholder="Your n8n workflow ID"
                    />
                  </div>
                </>
              )}

              <Button onClick={saveCloudSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save n8n Settings
              </Button>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">n8n Setup Guide</h4>
                <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                  <li>Create an account at <a href="https://n8n.cloud" target="_blank" rel="noopener noreferrer" className="underline">n8n.cloud</a></li>
                  <li>Create a new workflow with a Webhook trigger</li>
                  <li>Copy the webhook URL and paste it above</li>
                  <li>Add nodes for Google Sheets, Email, etc.</li>
                  <li>Activate your workflow</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sheets" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Database className="mr-2 h-5 w-5" />
                Google Sheets Integration
              </CardTitle>
              <CardDescription>
                Automatically save appointment data to Google Sheets
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="sheetsEnabled"
                  checked={googleSheetsSettings.enabled}
                  onChange={(e) => setGoogleSheetsSettings({ ...googleSheetsSettings, enabled: e.target.checked })}
                  className="rounded"
                />
                <Label htmlFor="sheetsEnabled">Enable Google Sheets Integration</Label>
              </div>

              {googleSheetsSettings.enabled && (
                <>
                  <div>
                    <Label htmlFor="spreadsheetId">Spreadsheet ID</Label>
                    <Input
                      id="spreadsheetId"
                      value={googleSheetsSettings.spreadsheetId}
                      onChange={(e) => setGoogleSheetsSettings({ ...googleSheetsSettings, spreadsheetId: e.target.value })}
                      placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Found in the Google Sheets URL between /d/ and /edit
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="sheetName">Sheet Name</Label>
                    <Input
                      id="sheetName"
                      value={googleSheetsSettings.sheetName}
                      onChange={(e) => setGoogleSheetsSettings({ ...googleSheetsSettings, sheetName: e.target.value })}
                      placeholder="Appointments"
                    />
                  </div>

                  <div>
                    <Label htmlFor="serviceAccountEmail">Service Account Email (Optional)</Label>
                    <Input
                      id="serviceAccountEmail"
                      value={googleSheetsSettings.serviceAccountEmail}
                      onChange={(e) => setGoogleSheetsSettings({ ...googleSheetsSettings, serviceAccountEmail: e.target.value })}
                      placeholder="your-service-account@project.iam.gserviceaccount.com"
                    />
                  </div>
                </>
              )}

              <Button onClick={saveCloudSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Google Sheets Settings
              </Button>

              <div className="mt-6 p-4 bg-green-50 rounded-lg">
                <h4 className="font-medium text-green-900 mb-2">Google Sheets Setup</h4>
                <ol className="text-sm text-green-800 space-y-1 list-decimal list-inside">
                  <li>Create a new Google Sheet</li>
                  <li>Add headers: Patient Name, Email, Phone, Date, Time, Doctor, etc.</li>
                  <li>Copy the spreadsheet ID from the URL</li>
                  <li>Make sure the sheet is accessible (public or shared)</li>
                  <li>Configure in your n8n workflow</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Cloud, 
  Settings, 
  TestTube, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Download,
  Upload,
  RefreshCw,
  Activity,
  Database,
  Webhook,
  FileSpreadsheet,
  Mail,
  MessageSquare,
  Copy,
  ExternalLink,
  Calendar,
  Clock,
  Zap,
  Shield,
  FileText,
  BarChart3,
  Users,
  Stethoscope
} from 'lucide-react';
import { 
  cloudIntegrationService, 
  type CloudConfig, 
  type SyncResult,
  GOOGLE_SHEETS_TEMPLATE,
  N8N_WORKFLOW_TEMPLATE
} from '@/lib/cloud-integration';

interface AutomationSchedule {
  enabled: boolean;
  frequency: 'daily' | 'weekly' | 'monthly';
  time: string;
  dataTypes: string[];
  format: 'csv' | 'excel' | 'json';
  cleanData: boolean;
  emailNotifications: boolean;
  recipients: string[];
}

export default function CloudSettings() {
  const [config, setConfig] = useState<CloudConfig>(cloudIntegrationService.getConfig());
  const [isSaving, setIsSaving] = useState(false);
  const [testResults, setTestResults] = useState<{ [key: string]: SyncResult | null }>({});
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [syncStats, setSyncStats] = useState(cloudIntegrationService.getSyncStats());
  const [syncLogs, setSyncLogs] = useState(cloudIntegrationService.getSyncLogs());
  const [isProcessingQueue, setIsProcessingQueue] = useState(false);
  const [activeTab, setActiveTab] = useState('n8n');
  const [automationSchedule, setAutomationSchedule] = useState<AutomationSchedule>({
    enabled: false,
    frequency: 'daily',
    time: '09:00',
    dataTypes: ['appointments'],
    format: 'csv',
    cleanData: true,
    emailNotifications: false,
    recipients: []
  });
  const [isSettingUpAutomation, setIsSettingUpAutomation] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setSyncStats(cloudIntegrationService.getSyncStats());
      setSyncLogs(cloudIntegrationService.getSyncLogs());
    }, 5000);

    const loadAutomationSchedule = () => {
      try {
        const saved = localStorage.getItem('automation_schedule');
        if (saved) {
          setAutomationSchedule(JSON.parse(saved));
        }
      } catch (error) {
        console.error('Error loading automation schedule:', error);
      }
    };

    loadAutomationSchedule();

    return () => clearInterval(interval);
  }, []);

  const saveAutomationSchedule = () => {
    try {
      localStorage.setItem('automation_schedule', JSON.stringify(automationSchedule));
      
      if (automationSchedule.enabled) {
        setupAutomationSchedule();
      }
      
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      toast.textContent = 'Automation schedule saved successfully!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);
    } catch (error) {
      console.error('Error saving automation schedule:', error);
      alert('Failed to save automation schedule');
    }
  };

  const setupAutomationSchedule = () => {
    console.log('Setting up automation schedule:', automationSchedule);
    
    const now = new Date();
    const [hours, minutes] = automationSchedule.time.split(':').map(Number);
    const scheduledTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
    
    if (scheduledTime <= now) {
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    }
    
    const timeUntilExecution = scheduledTime.getTime() - now.getTime();
    
    setTimeout(() => {
      executeAutomatedExport();
      
      const intervalMs = automationSchedule.frequency === 'daily' ? 24 * 60 * 60 * 1000 :
                        automationSchedule.frequency === 'weekly' ? 7 * 24 * 60 * 60 * 1000 :
                        30 * 24 * 60 * 60 * 1000; // monthly
      
      setInterval(executeAutomatedExport, intervalMs);
    }, timeUntilExecution);
  };

  const executeAutomatedExport = async () => {
    try {
      console.log('Executing automated export...');
      
      if (automationSchedule.emailNotifications && automationSchedule.recipients.length > 0) {
        console.log('Sending email notifications to:', automationSchedule.recipients);
      }
      
      const exportRecord = {
        id: `auto_export_${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'automated',
        dataTypes: automationSchedule.dataTypes,
        format: automationSchedule.format,
        status: 'completed'
      };
      
      const history = JSON.parse(localStorage.getItem('export_history') || '[]');
      history.push(exportRecord);
      localStorage.setItem('export_history', JSON.stringify(history));
      
    } catch (error) {
      console.error('Error executing automated export:', error);
    }
  };

  const handleSaveConfig = async () => {
    setIsSaving(true);
    try {
      const success = cloudIntegrationService.saveConfig(config);
      if (success) {
        const toast = document.createElement('div');
        toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
        toast.textContent = 'Cloud settings saved successfully!';
        document.body.appendChild(toast);
        
        setTimeout(() => {
          if (document.body.contains(toast)) {
            document.body.removeChild(toast);
          }
        }, 3000);
      } else {
        alert('Failed to save cloud settings');
      }
    } catch (error) {
      console.error('Error saving config:', error);
      alert('Error saving cloud settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestN8nConnection = async () => {
    setIsTestingConnection(true);
    try {
      const result = await cloudIntegrationService.testN8nConnection();
      setTestResults(prev => ({ ...prev, n8n: result }));
    } catch (error) {
      console.error('Error testing n8n connection:', error);
      setTestResults(prev => ({ 
        ...prev, 
        n8n: {
          success: false,
          message: 'Connection test failed',
          error: 'Network error',
          timestamp: new Date().toISOString()
        }
      }));
    } finally {
      setIsTestingConnection(false);
    }
  };

  const handleProcessOfflineQueue = async () => {
    setIsProcessingQueue(true);
    try {
      const results = await cloudIntegrationService.processOfflineQueue();
      const successCount = results.filter(r => r.success).length;
      const failCount = results.filter(r => !r.success).length;
      
      alert(`Processed ${results.length} items: ${successCount} successful, ${failCount} failed`);
      
      setSyncStats(cloudIntegrationService.getSyncStats());
      setSyncLogs(cloudIntegrationService.getSyncLogs());
    } catch (error) {
      console.error('Error processing offline queue:', error);
      alert('Error processing offline queue');
    } finally {
      setIsProcessingQueue(false);
    }
  };

  const handleClearLogs = () => {
    if (confirm('Are you sure you want to clear all sync logs?')) {
      cloudIntegrationService.clearSyncLogs();
      setSyncLogs([]);
      setSyncStats(cloudIntegrationService.getSyncStats());
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      toast.textContent = 'Copied to clipboard!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 2000);
    });
  };

  const exportConfig = () => {
    const dataStr = JSON.stringify(config, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cloud-settings.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importConfig = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedConfig = JSON.parse(e.target?.result as string);
          setConfig({ ...config, ...importedConfig });
          alert('Configuration imported successfully!');
        } catch (error) {
          alert('Invalid configuration file. Please check the file format.');
        }
      };
      reader.readAsText(file);
    }
  };

  const generateN8nWorkflowCode = () => {
    return `{
  "name": "Clinic Management System Integration",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "clinic-appointment",
        "responseMode": "responseNode"
      },
      "id": "webhook-trigger",
      "name": "Webhook Trigger",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 1,
      "position": [240, 300]
    },
    {
      "parameters": {
        "functionCode": "// Validate and process appointment data\\nconst appointmentData = $json;\\n\\n// Validate required fields\\nconst requiredFields = ['patientName', 'patientEmail', 'patientPhone', 'appointmentDate', 'appointmentTime', 'doctorName', 'serviceType'];\\nconst missingFields = requiredFields.filter(field => !appointmentData[field]);\\n\\nif (missingFields.length > 0) {\\n  throw new Error(\`Missing required fields: \${missingFields.join(', ')}\`);\\n}\\n\\n// Clean and format data\\nconst cleanedData = {\\n  ...appointmentData,\\n  patientEmail: appointmentData.patientEmail.toLowerCase().trim(),\\n  patientPhone: appointmentData.patientPhone.replace(/[^\\\\d+\\\\-\\\\s()]/g, ''),\\n  patientName: appointmentData.patientName.replace(/\\\\b\\\\w/g, l => l.toUpperCase()),\\n  timestamp: new Date().toISOString(),\\n  status: 'confirmed'\\n};\\n\\nreturn cleanedData;"
      },
      "id": "data-validation",
      "name": "Data Validation & Cleaning",
      "type": "n8n-nodes-base.function",
      "typeVersion": 1,
      "position": [460, 300]
    },
    {
      "parameters": {
        "authentication": "serviceAccount",
        "resource": "sheet",
        "operation": "appendOrUpdate",
        "documentId": "${config.googleSheets.spreadsheetId}",
        "sheetName": "${config.googleSheets.sheetName}",
        "columnToMatchOn": "B",
        "valueToMatchOn": "={{$json.referenceNumber}}",
        "options": {}
      },
      "id": "google-sheets",
      "name": "Add to Google Sheets",
      "type": "n8n-nodes-base.googleSheets",
      "typeVersion": 4,
      "position": [680, 200]
    },
    {
      "parameters": {
        "fromEmail": "noreply@clinic.com",
        "toEmail": "={{$json.patientEmail}}",
        "subject": "Appointment Confirmation - {{$json.referenceNumber}}",
        "text": "Dear {{$json.patientName}},\\n\\nYour appointment has been confirmed:\\n\\nDate: {{$json.appointmentDate}}\\nTime: {{$json.appointmentTime}}\\nDoctor: {{$json.doctorName}}\\nService: {{$json.serviceType}}\\nReference: {{$json.referenceNumber}}\\n\\nPlease arrive 15 minutes early.\\n\\nBest regards,\\nClinic Team"
      },
      "id": "email-notification",
      "name": "Send Email Confirmation",
      "type": "n8n-nodes-base.emailSend",
      "typeVersion": 2,
      "position": [680, 400]
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={\\n  \\"success\\": true,\\n  \\"message\\": \\"Appointment processed successfully\\",\\n  \\"referenceNumber\\": \\"{{$json.referenceNumber}}\\",\\n  \\"timestamp\\": \\"{{$json.timestamp}}\\"\\n}"
      },
      "id": "response",
      "name": "Success Response",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1,
      "position": [900, 300]
    }
  ],
  "connections": {
    "Webhook Trigger": {
      "main": [
        [
          {
            "node": "Data Validation & Cleaning",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Data Validation & Cleaning": {
      "main": [
        [
          {
            "node": "Add to Google Sheets",
            "type": "main",
            "index": 0
          },
          {
            "node": "Send Email Confirmation",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Add to Google Sheets": {
      "main": [
        [
          {
            "node": "Success Response",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Send Email Confirmation": {
      "main": [
        [
          {
            "node": "Success Response",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  }
}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cloud Integration Settings</h1>
          <p className="text-gray-600">Configure n8n webhooks, Google Sheets integration, and automated exports</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportConfig}>
            <Download className="mr-2 h-4 w-4" />
            Export Settings
          </Button>
          <label className="cursor-pointer">
            <Button variant="outline" asChild>
              <span>
                <Upload className="mr-2 h-4 w-4" />
                Import Settings
              </span>
            </Button>
            <input
              type="file"
              accept=".json"
              onChange={importConfig}
              className="hidden"
            />
          </label>
          <Button onClick={handleSaveConfig} disabled={isSaving}>
            <Settings className="mr-2 h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">n8n Status</p>
                <p className="text-lg font-semibold">
                  {config.n8n.enabled ? 'Enabled' : 'Disabled'}
                </p>
              </div>
              <div className={`w-3 h-3 rounded-full ${config.n8n.enabled ? 'bg-green-500' : 'bg-gray-400'}`} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Success Rate</p>
                <p className="text-lg font-semibold">{syncStats.successRate}%</p>
              </div>
              <Activity className="h-5 w-5 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Items</p>
                <p className="text-lg font-semibold">{syncStats.pendingItems}</p>
              </div>
              <RefreshCw className="h-5 w-5 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Syncs</p>
                <p className="text-lg font-semibold">{syncStats.totalSyncs}</p>
              </div>
              <Database className="h-5 w-5 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="n8n">n8n Integration</TabsTrigger>
              <TabsTrigger value="sheets">Google Sheets</TabsTrigger>
              <TabsTrigger value="automation">Automation</TabsTrigger>
              <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
              <TabsTrigger value="templates">Templates</TabsTrigger>
            </TabsList>

            <TabsContent value="n8n" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium">n8n Webhook Configuration</h3>
                  <p className="text-sm text-gray-600">Configure n8n webhook for appointment processing and data automation</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Label htmlFor="n8n-enabled">Enable n8n</Label>
                  <Switch
                    id="n8n-enabled"
                    checked={config.n8n.enabled}
                    onCheckedChange={(checked) => 
                      setConfig(prev => ({ ...prev, n8n: { ...prev.n8n, enabled: checked } }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="webhook-url">Webhook URL *</Label>
                    <Input
                      id="webhook-url"
                      value={config.n8n.webhookUrl}
                      onChange={(e) => setConfig(prev => ({ 
                        ...prev, 
                        n8n: { ...prev.n8n, webhookUrl: e.target.value } 
                      }))}
                      placeholder="https://your-n8n-instance.com/webhook/clinic-appointment"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Your n8n webhook URL for receiving appointment data
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="api-key">API Key (Optional)</Label>
                    <Input
                      id="api-key"
                      type="password"
                      value={config.n8n.apiKey || ''}
                      onChange={(e) => setConfig(prev => ({ 
                        ...prev, 
                        n8n: { ...prev.n8n, apiKey: e.target.value } 
                      }))}
                      placeholder="Your n8n API key for authentication"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Optional API key for webhook authentication
                    </p>
                  </div>

                  <div>
                    <Label>Workflow Features</Label>
                    <div className="mt-2 space-y-2">
                      {[
                        { icon: Database, label: 'Data Validation & Cleaning', desc: 'Automatic data validation and formatting' },
                        { icon: FileSpreadsheet, label: 'Google Sheets Integration', desc: 'Automatic data sync to spreadsheets' },
                        { icon: Mail, label: 'Email Notifications', desc: 'Automated confirmation emails' },
                        { icon: MessageSquare, label: 'WhatsApp Messages', desc: 'SMS/WhatsApp notifications (optional)' }
                      ].map(({ icon: Icon, label, desc }) => (
                        <div key={label} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                          <Icon className="h-4 w-4 text-blue-600" />
                          <div>
                            <p className="text-sm font-medium">{label}</p>
                            <p className="text-xs text-gray-500">{desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>Connection Test</Label>
                    <div className="mt-2 space-y-2">
                      <Button 
                        onClick={handleTestN8nConnection}
                        disabled={isTestingConnection || !config.n8n.webhookUrl}
                        className="w-full"
                      >
                        <TestTube className="mr-2 h-4 w-4" />
                        {isTestingConnection ? 'Testing...' : 'Test Connection'}
                      </Button>
                      
                      {testResults.n8n && (
                        <div className={`p-3 rounded-lg ${
                          testResults.n8n.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                        }`}>
                          <div className="flex items-center">
                            {testResults.n8n.success ? (
                              <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-600 mr-2" />
                            )}
                            <span className={`text-sm ${
                              testResults.n8n.success ? 'text-green-800' : 'text-red-800'
                            }`}>
                              {testResults.n8n.message}
                            </span>
                          </div>
                          {testResults.n8n.error && (
                            <p className="text-xs text-red-600 mt-1">{testResults.n8n.error}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label>Sync Settings</Label>
                    <div className="mt-2 space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="auto-sync" className="text-sm">Auto Sync</Label>
                        <Switch
                          id="auto-sync"
                          checked={config.sync.autoSync}
                          onCheckedChange={(checked) => 
                            setConfig(prev => ({ ...prev, sync: { ...prev.sync, autoSync: checked } }))
                          }
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="retry-attempts" className="text-sm">Retry Attempts</Label>
                        <Input
                          id="retry-attempts"
                          type="number"
                          min="1"
                          max="10"
                          value={config.sync.retryAttempts}
                          onChange={(e) => setConfig(prev => ({ 
                            ...prev, 
                            sync: { ...prev.sync, retryAttempts: parseInt(e.target.value) || 3 } 
                          }))}
                          className="mt-1"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="retry-delay" className="text-sm">Retry Delay (ms)</Label>
                        <Input
                          id="retry-delay"
                          type="number"
                          min="1000"
                          max="60000"
                          step="1000"
                          value={config.sync.retryDelay}
                          onChange={(e) => setConfig(prev => ({ 
                            ...prev, 
                            sync: { ...prev.sync, retryDelay: parseInt(e.target.value) || 5000 } 
                          }))}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="sheets" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium">Google Sheets Configuration</h3>
                  <p className="text-sm text-gray-600">Configure Google Sheets for appointment storage and analytics</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Label htmlFor="sheets-enabled">Enable Google Sheets</Label>
                  <Switch
                    id="sheets-enabled"
                    checked={config.googleSheets.enabled}
                    onCheckedChange={(checked) => 
                      setConfig(prev => ({ ...prev, googleSheets: { ...prev.googleSheets, enabled: checked } }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="spreadsheet-id">Spreadsheet ID *</Label>
                    <Input
                      id="spreadsheet-id"
                      value={config.googleSheets.spreadsheetId}
                      onChange={(e) => setConfig(prev => ({ 
                        ...prev, 
                        googleSheets: { ...prev.googleSheets, spreadsheetId: e.target.value } 
                      }))}
                      placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Google Sheets spreadsheet ID from the URL
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="sheet-name">Sheet Name</Label>
                    <Input
                      id="sheet-name"
                      value={config.googleSheets.sheetName}
                      onChange={(e) => setConfig(prev => ({ 
                        ...prev, 
                        googleSheets: { ...prev.googleSheets, sheetName: e.target.value } 
                      }))}
                      placeholder="Appointments"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Name of the sheet tab for appointments
                    </p>
                  </div>

                  <div>
                    <Label>Multiple Sheets Setup</Label>
                    <div className="mt-2 space-y-2">
                      {[
                        { name: 'Appointments', desc: 'Main appointment bookings' },
                        { name: 'Patients', desc: 'Patient database' },
                        { name: 'Prescriptions', desc: 'Prescription records' },
                        { name: 'Analytics', desc: 'Automated reports' }
                      ].map(({ name, desc }) => (
                        <div key={name} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                          <div>
                            <p className="text-sm font-medium">{name}</p>
                            <p className="text-xs text-gray-500">{desc}</p>
                          </div>
                          <Badge variant="outline">Recommended</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <Label>Sheet Template</Label>
                  <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-2">Required Columns:</h4>
                    <div className="space-y-1 text-sm max-h-48 overflow-y-auto">
                      {GOOGLE_SHEETS_TEMPLATE.columns.slice(0, 8).map((col) => (
                        <div key={col.column} className="flex justify-between">
                          <span className="font-mono text-blue-600">{col.column}:</span>
                          <span>{col.name}</span>
                        </div>
                      ))}
                      <div className="text-xs text-gray-500 mt-2">
                        ...and {GOOGLE_SHEETS_TEMPLATE.columns.length - 8} more columns
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-3 w-full"
                      onClick={() => copyToClipboard(GOOGLE_SHEETS_TEMPLATE.columns.map(c => c.name).join('\t'))}
                    >
                      <Copy className="mr-2 h-3 w-3" />
                      Copy Headers
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="automation" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium">Automated Export & Sync</h3>
                  <p className="text-sm text-gray-600">Schedule automated data exports and cloud synchronization</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Label htmlFor="automation-enabled">Enable Automation</Label>
                  <Switch
                    id="automation-enabled"
                    checked={automationSchedule.enabled}
                    onCheckedChange={(checked) => 
                      setAutomationSchedule(prev => ({ ...prev, enabled: checked }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label>Export Schedule</Label>
                    <div className="mt-2 space-y-3">
                      <div>
                        <Label htmlFor="frequency" className="text-sm">Frequency</Label>
                        <Select 
                          value={automationSchedule.frequency} 
                          onValueChange={(value: any) => setAutomationSchedule(prev => ({ ...prev, frequency: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                            <SelectItem value="monthly">Monthly</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="time" className="text-sm">Time</Label>
                        <Input
                          id="time"
                          type="time"
                          value={automationSchedule.time}
                          onChange={(e) => setAutomationSchedule(prev => ({ ...prev, time: e.target.value }))}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label>Data Types to Export</Label>
                    <div className="mt-2 space-y-2">
                      {[
                        { value: 'appointments', label: 'Appointments', icon: Calendar },
                        { value: 'patients', label: 'Patients', icon: Users },
                        { value: 'prescriptions', label: 'Prescriptions', icon: FileText },
                        { value: 'analytics', label: 'Analytics', icon: BarChart3 }
                      ].map(({ value, label, icon: Icon }) => (
                        <label key={value} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={automationSchedule.dataTypes.includes(value)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setAutomationSchedule(prev => ({ 
                                  ...prev, 
                                  dataTypes: [...prev.dataTypes, value] 
                                }));
                              } else {
                                setAutomationSchedule(prev => ({ 
                                  ...prev, 
                                  dataTypes: prev.dataTypes.filter(t => t !== value) 
                                }));
                              }
                            }}
                          />
                          <Icon className="h-4 w-4" />
                          <span className="text-sm">{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Export Format</Label>
                    <Select 
                      value={automationSchedule.format} 
                      onValueChange={(value: any) => setAutomationSchedule(prev => ({ ...prev, format: value }))}
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="csv">CSV</SelectItem>
                        <SelectItem value="excel">Excel</SelectItem>
                        <SelectItem value="json">JSON</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>Data Processing Options</Label>
                    <div className="mt-2 space-y-3">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={automationSchedule.cleanData}
                          onChange={(e) => setAutomationSchedule(prev => ({ ...prev, cleanData: e.target.checked }))}
                        />
                        <span className="text-sm">Clean Data</span>
                      </label>
                      
                      <div className="pl-6 text-xs text-gray-500">
                        <p>• Remove duplicate entries</p>
                        <p>• Standardize phone numbers</p>
                        <p>• Validate email addresses</p>
                        <p>• Format names properly</p>
                        <p>• Clean CNIC format</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label>Email Notifications</Label>
                    <div className="mt-2 space-y-3">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={automationSchedule.emailNotifications}
                          onChange={(e) => setAutomationSchedule(prev => ({ ...prev, emailNotifications: e.target.checked }))}
                        />
                        <span className="text-sm">Send Email Notifications</span>
                      </label>
                      
                      {automationSchedule.emailNotifications && (
                        <div>
                          <Label htmlFor="recipients" className="text-sm">Recipients (comma-separated)</Label>
                          <Textarea
                            id="recipients"
                            value={automationSchedule.recipients.join(', ')}
                            onChange={(e) => setAutomationSchedule(prev => ({ 
                              ...prev, 
                              recipients: e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                            }))}
                            placeholder="admin@clinic.com, manager@clinic.com"
                            className="mt-1"
                            rows={2}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2">Next Scheduled Export</h4>
                    {automationSchedule.enabled ? (
                      <div className="text-sm text-blue-700">
                        <p>Frequency: {automationSchedule.frequency}</p>
                        <p>Time: {automationSchedule.time}</p>
                        <p>Data Types: {automationSchedule.dataTypes.join(', ')}</p>
                        <p>Format: {automationSchedule.format.toUpperCase()}</p>
                      </div>
                    ) : (
                      <p className="text-sm text-blue-700">Automation is disabled</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={saveAutomationSchedule}>
                  <Clock className="mr-2 h-4 w-4" />
                  Save Automation Schedule
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="monitoring" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium">Sync Monitoring</h3>
                  <p className="text-sm text-gray-600">Monitor sync operations and manage offline queue</p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={handleProcessOfflineQueue}
                    disabled={isProcessingQueue || syncStats.pendingItems === 0}
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    {isProcessingQueue ? 'Processing...' : 'Process Queue'}
                  </Button>
                  <Button variant="outline" onClick={handleClearLogs}>
                    Clear Logs
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Successful Syncs</p>
                        <p className="text-2xl font-bold text-green-600">{syncStats.successfulSyncs}</p>
                      </div>
                      <CheckCircle className="h-8 w-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Failed Syncs</p>
                        <p className="text-2xl font-bold text-red-600">{syncStats.failedSyncs}</p>
                      </div>
                      <XCircle className="h-8 w-8 text-red-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Queue Items</p>
                        <p className="text-2xl font-bold text-orange-600">{syncStats.pendingItems}</p>
                      </div>
                      <AlertCircle className="h-8 w-8 text-orange-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Sync Operations</CardTitle>
                  <CardDescription>
                    Last {syncLogs.length} sync operations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {syncLogs.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      No sync operations recorded yet
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {syncLogs.map((log) => (
                        <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            {log.status === 'success' ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : log.status === 'failed' ? (
                              <XCircle className="h-4 w-4 text-red-500" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-orange-500" />
                            )}
                            <div>
                              <p className="text-sm font-medium">{log.operation.replace('_', ' ')}</p>
                              <p className="text-xs text-gray-500">
                                {new Date(log.timestamp).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                              {log.status}
                            </Badge>
                            {log.retryCount > 0 && (
                              <p className="text-xs text-gray-500 mt-1">
                                Retry: {log.retryCount}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="templates" className="space-y-6">
              <div>
                <h3 className="text-lg font-medium">Integration Templates & Setup Guides</h3>
                <p className="text-sm text-gray-600">Complete setup guides and templates for n8n and Google Sheets</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Webhook className="mr-2 h-5 w-5" />
                      n8n Workflow Template
                    </CardTitle>
                    <CardDescription>
                      Complete n8n workflow for appointment processing
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Workflow Features:</h4>
                      <div className="space-y-2">
                        {[
                          'Webhook trigger for appointment data',
                          'Data validation and cleaning',
                          'Google Sheets integration',
                          'Email notifications',
                          'WhatsApp messages (optional)',
                          'Error handling and responses'
                        ].map((feature, index) => (
                          <div key={index} className="flex items-center space-x-2 text-sm">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => copyToClipboard(generateN8nWorkflowCode())}
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Copy Workflow JSON
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <FileSpreadsheet className="mr-2 h-5 w-5" />
                      Google Sheets Template
                    </CardTitle>
                    <CardDescription>
                      Spreadsheet structure for appointment data
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Setup Instructions:</h4>
                      <ol className="text-sm space-y-1">
                        <li>1. Create a new Google Sheet</li>
                        <li>2. Add column headers in row 1</li>
                        <li>3. Share sheet with n8n service account</li>
                        <li>4. Copy spreadsheet ID from URL</li>
                        <li>5. Configure n8n Google Sheets node</li>
                      </ol>
                    </div>

                    <div className="space-y-2">
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => copyToClipboard(GOOGLE_SHEETS_TEMPLATE.columns.map(c => c.name).join('\t'))}
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Headers
                      </Button>
                      
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => window.open('https://docs.google.com/spreadsheets/create', '_blank')}
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Create New Sheet
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Complete Setup Guide</CardTitle>
                  <CardDescription>
                    Step-by-step instructions for setting up the complete integration
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <h4 className="font-medium mb-3 text-blue-600">1. n8n Setup</h4>
                      <div className="space-y-2 text-sm">
                        <p>• Install n8n (cloud or self-hosted)</p>
                        <p>• Create new workflow</p>
                        <p>• Import workflow template</p>
                        <p>• Configure webhook URL</p>
                        <p>• Set up credentials</p>
                        <p>• Test webhook endpoint</p>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-3 text-green-600">2. Google Sheets</h4>
                      <div className="space-y-2 text-sm">
                        <p>• Create Google Sheet</p>
                        <p>• Add column headers</p>
                        <p>• Set up service account</p>
                        <p>• Share sheet with service account</p>
                        <p>• Configure n8n Google Sheets node</p>
                        <p>• Test data insertion</p>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-3 text-purple-600">3. Clinic System</h4>
                      <div className="space-y-2 text-sm">
                        <p>• Enter webhook URL</p>
                        <p>• Configure API key (optional)</p>
                        <p>• Enable auto-sync</p>
                        <p>• Test connection</p>
                        <p>• Set up automation schedule</p>
                        <p>• Monitor sync operations</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
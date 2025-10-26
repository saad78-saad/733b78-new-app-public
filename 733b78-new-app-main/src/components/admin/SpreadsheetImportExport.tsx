import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Download, 
  Upload, 
  FileSpreadsheet, 
  Database, 
  Cloud, 
  Link,
  FileText,
  Users,
  Calendar,
  Stethoscope,
  Package,
  CheckCircle,
  AlertTriangle,
  Info,
  RefreshCw,
  Globe
} from 'lucide-react';
import { dataBackupManager, type ImportResult } from '@/lib/data-backup-manager';
import { dataSyncManager } from '@/lib/data-sync-manager';

interface SpreadsheetImportProps {
  onImportComplete?: (result: ImportResult) => void;
}

export function SpreadsheetImportExport({ onImportComplete }: SpreadsheetImportProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [googleSheetsUrl, setGoogleSheetsUrl] = useState('');
  const [selectedDataType, setSelectedDataType] = useState<string>('all');
  const [importMode, setImportMode] = useState<'merge' | 'overwrite'>('merge');

  // Data type configurations
  const dataTypes = [
    { id: 'all', label: 'All Data', icon: Database, description: 'Complete system backup' },
    { id: 'staff', label: 'Staff', icon: Users, description: 'Staff members and credentials' },
    { id: 'appointments', label: 'Appointments', icon: Calendar, description: 'Patient appointments' },
    { id: 'patients', label: 'Patients', icon: Stethoscope, description: 'Patient records' },
    { id: 'prescriptions', label: 'Prescriptions', icon: FileText, description: 'Prescription data' },
    { id: 'inventory', label: 'Inventory', icon: Package, description: 'Medical inventory' }
  ];

  // Export functions
  const handleExportToExcel = async (dataType: string) => {
    setIsLoading(true);
    try {
      if (dataType === 'all') {
        await dataBackupManager.exportBackupJSON(true);
      } else {
        await dataBackupManager.exportCSV(dataType);
      }
    } catch (error) {
      console.error('Export failed:', error);
      showNotification('Export failed. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportToGoogleSheets = async (dataType: string) => {
    setIsLoading(true);
    try {
      // Create CSV data
      const data = dataSyncManager.getData(`clinic_${dataType}`) || [];
      if (data.length === 0) {
        showNotification(`No ${dataType} data to export`, 'warning');
        return;
      }

      const csv = convertToCSV(data);
      
      // Create a downloadable CSV file with instructions
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `${dataType}-for-google-sheets-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      URL.revokeObjectURL(url);
      
      // Show instructions
      showGoogleSheetsInstructions();
      
    } catch (error) {
      console.error('Google Sheets export failed:', error);
      showNotification('Google Sheets export failed. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Import functions
  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      let result: ImportResult;

      if (file.name.endsWith('.json')) {
        result = await dataBackupManager.importBackup(file, { 
          overwrite: importMode === 'overwrite',
          selectiveImport: selectedDataType === 'all' ? undefined : [selectedDataType]
        });
      } else if (file.name.endsWith('.csv')) {
        if (selectedDataType === 'all') {
          throw new Error('Please select a specific data type for CSV import');
        }
        result = await dataBackupManager.importCSV(file, selectedDataType);
      } else {
        throw new Error('Unsupported file format. Please use JSON or CSV files.');
      }

      clearInterval(progressInterval);
      setUploadProgress(100);
      
      setImportResult(result);
      if (onImportComplete) {
        onImportComplete(result);
      }

      if (result.success) {
        showNotification('Data imported successfully!', 'success');
      } else {
        showNotification('Import completed with errors. Check the results below.', 'warning');
      }

    } catch (error) {
      console.error('Import failed:', error);
      setImportResult({
        success: false,
        imported: {},
        errors: [(error as Error).message],
        warnings: []
      });
      showNotification('Import failed. Please check the file format and try again.', 'error');
    } finally {
      setIsLoading(false);
      setUploadProgress(0);
      event.target.value = ''; // Reset file input
    }
  };

  const handleGoogleSheetsImport = async () => {
    if (!googleSheetsUrl) {
      showNotification('Please enter a Google Sheets URL', 'warning');
      return;
    }

    setIsLoading(true);
    try {
      // Convert Google Sheets URL to CSV export URL
      const csvUrl = convertGoogleSheetsUrlToCsv(googleSheetsUrl);
      
      // Fetch CSV data
      const response = await fetch(csvUrl);
      if (!response.ok) {
        throw new Error('Failed to fetch data from Google Sheets. Please check the URL and sharing permissions.');
      }
      
      const csvText = await response.text();
      
      // Create a File object from the CSV text
      const blob = new Blob([csvText], { type: 'text/csv' });
      const file = new File([blob], 'google-sheets-import.csv', { type: 'text/csv' });
      
      // Import the CSV data
      if (selectedDataType === 'all') {
        throw new Error('Please select a specific data type for Google Sheets import');
      }
      
      const result = await dataBackupManager.importCSV(file, selectedDataType);
      
      setImportResult(result);
      if (onImportComplete) {
        onImportComplete(result);
      }

      if (result.success) {
        showNotification('Google Sheets data imported successfully!', 'success');
      } else {
        showNotification('Import completed with errors. Check the results below.', 'warning');
      }

    } catch (error) {
      console.error('Google Sheets import failed:', error);
      setImportResult({
        success: false,
        imported: {},
        errors: [(error as Error).message],
        warnings: []
      });
      showNotification('Google Sheets import failed. Please check the URL and try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Utility functions
  const convertToCSV = (data: any[]): string => {
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return '';
        if (typeof value === 'object') return JSON.stringify(value);
        return `"${String(value).replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  };

  const convertGoogleSheetsUrlToCsv = (url: string): string => {
    // Convert various Google Sheets URL formats to CSV export URL
    let sheetId = '';
    let gid = '0';

    // Extract sheet ID from different URL formats
    const patterns = [
      /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/,
      /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)\/edit/,
      /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)\/edit#gid=([0-9]+)/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        sheetId = match[1];
        if (match[2]) gid = match[2];
        break;
      }
    }

    if (!sheetId) {
      throw new Error('Invalid Google Sheets URL format');
    }

    return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
  };

  const showGoogleSheetsInstructions = () => {
    const instructions = `
Google Sheets Integration Instructions:

1. The CSV file has been downloaded to your computer
2. Open Google Sheets (sheets.google.com)
3. Create a new spreadsheet or open an existing one
4. Go to File > Import
5. Upload the downloaded CSV file
6. Choose your import settings and click "Import data"

To import data back:
1. In Google Sheets, go to File > Share > Publish to web
2. Choose "Comma-separated values (.csv)" format
3. Copy the published URL
4. Paste the URL in the "Google Sheets URL" field above
5. Click "Import from Google Sheets"
    `;

    alert(instructions);
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    const colors = {
      success: 'bg-green-500',
      error: 'bg-red-500',
      warning: 'bg-yellow-500',
      info: 'bg-blue-500'
    };

    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 ${colors[type]} text-white px-4 py-2 rounded-lg shadow-lg z-50`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 5000);
  };

  const getDataTypeCounts = () => {
    return {
      staff: (dataSyncManager.getData('clinic_staff') || []).length,
      appointments: (dataSyncManager.getData('clinic_appointments') || []).length,
      prescriptions: (dataSyncManager.getData('clinic_prescriptions') || []).length,
      patients: (dataSyncManager.getData('clinic_patients') || []).length,
      inventory: (dataSyncManager.getData('clinic_inventory') || []).length
    };
  };

  const dataCounts = getDataTypeCounts();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Spreadsheet Import & Export</h2>
        <p className="text-gray-600">Import and export data from Excel, Google Sheets, and CSV files</p>
      </div>

      <Tabs defaultValue="export" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="export">Export Data</TabsTrigger>
          <TabsTrigger value="import">Import Data</TabsTrigger>
          <TabsTrigger value="sheets">Google Sheets</TabsTrigger>
        </TabsList>

        {/* Export Tab */}
        <TabsContent value="export" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Data Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Select Data to Export
                </CardTitle>
                <CardDescription>
                  Choose which data you want to export
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {dataTypes.map(({ id, label, icon: Icon, description }) => {
                  const count = id === 'all' ? Object.values(dataCounts).reduce((a, b) => a + b, 0) : dataCounts[id as keyof typeof dataCounts] || 0;
                  
                  return (
                    <div key={id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                        <Icon className="h-5 w-5 text-blue-600" />
                        <div>
                          <div className="font-medium">{label}</div>
                          <div className="text-sm text-gray-500">{description}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{count} records</Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExportToExcel(id)}
                          disabled={isLoading || count === 0}
                        >
                          <Download className="h-4 w-4 mr-1" />
                          CSV
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Export Options */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5" />
                  Export Formats
                </CardTitle>
                <CardDescription>
                  Choose your preferred export format
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Button
                    onClick={() => handleExportToExcel('all')}
                    disabled={isLoading}
                    className="w-full justify-start"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Complete Backup (JSON)
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => handleExportToGoogleSheets(selectedDataType)}
                    disabled={isLoading || selectedDataType === 'all'}
                    className="w-full justify-start"
                  >
                    <Globe className="mr-2 h-4 w-4" />
                    Export for Google Sheets
                  </Button>
                  
                  <div className="text-xs text-gray-500 mt-2">
                    <p>• JSON format includes all data and settings</p>
                    <p>• CSV format is compatible with Excel and Google Sheets</p>
                    <p>• Google Sheets export includes import instructions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Import Tab */}
        <TabsContent value="import" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* File Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Import from File
                </CardTitle>
                <CardDescription>
                  Upload JSON or CSV files to import data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Data Type</Label>
                  <Select value={selectedDataType} onValueChange={setSelectedDataType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dataTypes.map(({ id, label }) => (
                        <SelectItem key={id} value={id}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Import Mode</Label>
                  <Select value={importMode} onValueChange={(value: 'merge' | 'overwrite') => setImportMode(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="merge">Merge with existing data</SelectItem>
                      <SelectItem value="overwrite">Overwrite existing data</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="file-import">Select File</Label>
                  <Input
                    id="file-import"
                    type="file"
                    accept=".json,.csv,.xlsx,.xls"
                    onChange={handleFileImport}
                    disabled={isLoading}
                  />
                  <div className="text-xs text-gray-500">
                    Supported formats: JSON, CSV, Excel (.xlsx, .xls)
                  </div>
                </div>

                {uploadProgress > 0 && (
                  <div className="space-y-2">
                    <Label>Upload Progress</Label>
                    <Progress value={uploadProgress} className="w-full" />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Import Instructions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  Import Guidelines
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="space-y-2">
                  <h4 className="font-medium">File Formats:</h4>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li><strong>JSON:</strong> Complete system backups with all data</li>
                    <li><strong>CSV:</strong> Individual data types (staff, patients, etc.)</li>
                    <li><strong>Excel:</strong> Spreadsheet files (.xlsx, .xls)</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Import Modes:</h4>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li><strong>Merge:</strong> Add new records, keep existing ones</li>
                    <li><strong>Overwrite:</strong> Replace all existing data</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Data Validation:</h4>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li>Automatic data type validation</li>
                    <li>Duplicate detection and handling</li>
                    <li>Error reporting and correction suggestions</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Google Sheets Tab */}
        <TabsContent value="sheets" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Google Sheets Import */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Import from Google Sheets
                </CardTitle>
                <CardDescription>
                  Import data directly from a published Google Sheets document
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Data Type</Label>
                  <Select value={selectedDataType} onValueChange={setSelectedDataType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dataTypes.filter(type => type.id !== 'all').map(({ id, label }) => (
                        <SelectItem key={id} value={id}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sheets-url">Google Sheets URL</Label>
                  <Input
                    id="sheets-url"
                    type="url"
                    value={googleSheetsUrl}
                    onChange={(e) => setGoogleSheetsUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    disabled={isLoading}
                  />
                  <div className="text-xs text-gray-500">
                    The spreadsheet must be published to the web as CSV
                  </div>
                </div>

                <Button
                  onClick={handleGoogleSheetsImport}
                  disabled={isLoading || !googleSheetsUrl || selectedDataType === 'all'}
                  className="w-full"
                >
                  <Globe className="mr-2 h-4 w-4" />
                  {isLoading ? 'Importing...' : 'Import from Google Sheets'}
                </Button>
              </CardContent>
            </Card>

            {/* Google Sheets Instructions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5" />
                  Setup Instructions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium mb-2">To Import from Google Sheets:</h4>
                    <ol className="list-decimal list-inside space-y-1 text-gray-600">
                      <li>Open your Google Sheets document</li>
                      <li>Go to File → Share → Publish to web</li>
                      <li>Choose "Comma-separated values (.csv)" format</li>
                      <li>Click "Publish" and copy the URL</li>
                      <li>Paste the URL above and click import</li>
                    </ol>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">To Export to Google Sheets:</h4>
                    <ol className="list-decimal list-inside space-y-1 text-gray-600">
                      <li>Use the "Export for Google Sheets" button</li>
                      <li>Download the CSV file</li>
                      <li>Open Google Sheets and create new spreadsheet</li>
                      <li>Go to File → Import and upload the CSV</li>
                      <li>Choose your import settings</li>
                    </ol>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded p-3">
                    <p className="text-blue-800 text-xs">
                      <strong>Note:</strong> Make sure your Google Sheets document has the correct column headers 
                      that match the data type you're importing.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Import Results */}
      {importResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {importResult.success ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-red-600" />
              )}
              Import Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {importResult.success && (
                <div className="text-green-600 text-sm font-medium">
                  Import completed successfully!
                </div>
              )}
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(importResult.imported).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="text-sm capitalize">{key}:</span>
                    <Badge variant="outline">
                      {typeof value === 'number' ? `${value} records` : value ? 'Updated' : 'Skipped'}
                    </Badge>
                  </div>
                ))}
              </div>
              
              {importResult.errors.length > 0 && (
                <div className="mt-4">
                  <div className="text-red-600 text-sm font-medium mb-2">Errors:</div>
                  <div className="space-y-1">
                    {importResult.errors.map((error, index) => (
                      <div key={index} className="text-red-600 text-xs bg-red-50 p-2 rounded">
                        {error}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {importResult.warnings.length > 0 && (
                <div className="mt-4">
                  <div className="text-yellow-600 text-sm font-medium mb-2">Warnings:</div>
                  <div className="space-y-1">
                    {importResult.warnings.map((warning, index) => (
                      <div key={index} className="text-yellow-600 text-xs bg-yellow-50 p-2 rounded">
                        {warning}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
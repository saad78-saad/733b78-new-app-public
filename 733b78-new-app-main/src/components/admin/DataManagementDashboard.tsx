import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Download, 
  Upload, 
  Database, 
  Cloud, 
  Mail, 
  Calendar,
  FileText,
  Users,
  Stethoscope,
  Package,
  Clock,
  HardDrive,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Info,
  Trash2,
  FileSpreadsheet
} from 'lucide-react';
import { dataBackupManager, type ImportResult } from '@/lib/data-backup-manager';
import { dataSyncManager } from '@/lib/data-sync-manager';
import { SpreadsheetImportExport } from '@/components/admin/SpreadsheetImportExport';

export function DataManagementDashboard() {
  const [isLoading, setIsLoading] = useState(false);
  const [storageStats, setStorageStats] = useState<any>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(false);
  const [autoBackupFrequency, setAutoBackupFrequency] = useState<'daily' | 'weekly'>('weekly');

  useEffect(() => {
    loadStorageStats();
    checkAutoBackupStatus();
  }, []);

  const loadStorageStats = () => {
    const stats = dataSyncManager.getStorageStats();
    setStorageStats(stats);
  };

  const checkAutoBackupStatus = () => {
    const frequency = localStorage.getItem('auto_backup_frequency');
    const intervalId = localStorage.getItem('auto_backup_interval');
    
    if (frequency && intervalId) {
      setAutoBackupEnabled(true);
      setAutoBackupFrequency(frequency as 'daily' | 'weekly');
    }
  };

  const handleExportJSON = async () => {
    setIsLoading(true);
    try {
      await dataBackupManager.exportBackupJSON(true);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportCSV = async (dataType: string) => {
    setIsLoading(true);
    try {
      await dataBackupManager.exportCSV(dataType);
    } catch (error) {
      console.error('CSV export failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportJSON = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const result = await dataBackupManager.importBackup(file, { overwrite: false });
      setImportResult(result);
      loadStorageStats(); // Refresh stats after import
    } catch (error) {
      console.error('Import failed:', error);
    } finally {
      setIsLoading(false);
      event.target.value = ''; // Reset file input
    }
  };

  const handleImportCSV = async (event: React.ChangeEvent<HTMLInputElement>, dataType: string) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const result = await dataBackupManager.importCSV(file, dataType);
      setImportResult(result);
      loadStorageStats(); // Refresh stats after import
    } catch (error) {
      console.error('CSV import failed:', error);
    } finally {
      setIsLoading(false);
      event.target.value = ''; // Reset file input
    }
  };

  const handleAutoBackup = (enabled: boolean) => {
    if (enabled) {
      dataBackupManager.scheduleAutoBackup(autoBackupFrequency);
      setAutoBackupEnabled(true);
    } else {
      const intervalId = localStorage.getItem('auto_backup_interval');
      if (intervalId) {
        clearInterval(parseInt(intervalId));
        localStorage.removeItem('auto_backup_interval');
        localStorage.removeItem('auto_backup_frequency');
      }
      setAutoBackupEnabled(false);
    }
  };

  const handleCloudBackup = async (provider: 'googledrive' | 'dropbox' | 'email') => {
    setIsLoading(true);
    try {
      await dataBackupManager.backupToCloud(provider);
    } catch (error) {
      console.error('Cloud backup failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearAllData = () => {
    if (confirm('Are you sure you want to clear ALL data? This action cannot be undone!')) {
      if (confirm('This will delete all clinic data, staff, appointments, and settings. Type "DELETE" to confirm:')) {
        const confirmation = prompt('Type "DELETE" to confirm:');
        if (confirmation === 'DELETE') {
          dataSyncManager.clearAllData();
          loadStorageStats();
          alert('All data has been cleared.');
        }
      }
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getDataTypeIcon = (type: string) => {
    const icons: Record<string, any> = {
      staff: Users,
      appointments: Calendar,
      prescriptions: FileText,
      patients: Stethoscope,
      inventory: Package,
      schedule: Clock
    };
    return icons[type] || Database;
  };

  const getDataTypeCounts = () => {
    return {
      staff: (dataSyncManager.getData('clinic_staff') || []).length,
      appointments: (dataSyncManager.getData('clinic_appointments') || []).length,
      prescriptions: (dataSyncManager.getData('clinic_prescriptions') || []).length,
      patients: (dataSyncManager.getData('clinic_patients') || []).length,
      inventory: (dataSyncManager.getData('clinic_inventory') || []).length,
      schedule: (dataSyncManager.getData('clinic_schedule') || []).length
    };
  };

  const dataCounts = getDataTypeCounts();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Data Management</h2>
        <p className="text-gray-600">Backup, import, export, and manage your clinic data with spreadsheet integration</p>
      </div>

      {/* Storage Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5" />
            Storage Usage
          </CardTitle>
          <CardDescription>Monitor your data storage and usage statistics</CardDescription>
        </CardHeader>
        <CardContent>
          {storageStats && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span>Used Storage:</span>
                <span className="font-medium">{formatBytes(storageStats.used)}</span>
              </div>
              
              <Progress 
                value={(storageStats.used / (storageStats.used + storageStats.available)) * 100} 
                className="w-full"
              />
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                {Object.entries(dataCounts).map(([type, count]) => {
                  const Icon = getDataTypeIcon(type);
                  return (
                    <div key={type} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                      <Icon className="h-4 w-4 text-blue-600" />
                      <span className="text-sm capitalize">{type}:</span>
                      <Badge variant="outline">{count}</Badge>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="spreadsheet" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="spreadsheet">Spreadsheet Integration</TabsTrigger>
          <TabsTrigger value="backup">Backup & Export</TabsTrigger>
          <TabsTrigger value="import">Import & Restore</TabsTrigger>
          <TabsTrigger value="cloud">Cloud Integration</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
        </TabsList>

        <TabsContent value="spreadsheet" className="space-y-6">
          <SpreadsheetImportExport 
            onImportComplete={(result) => {
              setImportResult(result);
              loadStorageStats();
            }}
          />
        </TabsContent>

        <TabsContent value="backup" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Backup */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Complete Backup
                </CardTitle>
                <CardDescription>
                  Export all clinic data including settings, staff, appointments, and backgrounds
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={handleExportJSON} 
                  disabled={isLoading}
                  className="w-full"
                >
                  <Download className="mr-2 h-4 w-4" />
                  {isLoading ? 'Exporting...' : 'Export Complete Backup (JSON)'}
                </Button>
                
                <div className="text-xs text-gray-500">
                  Includes: Settings, Staff, Appointments, Prescriptions, Patients, 
                  Medical Records, Inventory, Schedules, and Responsive Backgrounds
                </div>
              </CardContent>
            </Card>

            {/* Individual Data Exports */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Individual Data Export (CSV)
                </CardTitle>
                <CardDescription>
                  Export specific data types as CSV files for spreadsheet use
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {Object.entries(dataCounts).map(([type, count]) => {
                  const Icon = getDataTypeIcon(type);
                  return (
                    <div key={type} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        <span className="capitalize">{type}</span>
                        <Badge variant="outline" className="text-xs">{count}</Badge>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleExportCSV(type)}
                        disabled={isLoading || count === 0}
                      >
                        <Download className="h-3 w-3" />
                      </Button>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="import" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* JSON Import */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Restore from Backup
                </CardTitle>
                <CardDescription>
                  Import complete backup file (JSON format)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="json-import">Select Backup File</Label>
                  <Input
                    id="json-import"
                    type="file"
                    accept=".json"
                    onChange={handleImportJSON}
                    disabled={isLoading}
                  />
                </div>
                
                <div className="text-xs text-gray-500">
                  Supported format: JSON backup files exported from this system
                </div>
              </CardContent>
            </Card>

            {/* CSV Import */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5" />
                  Import CSV Data
                </CardTitle>
                <CardDescription>
                  Import individual data types from CSV files or spreadsheets
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.keys(dataCounts).map((type) => {
                  const Icon = getDataTypeIcon(type);
                  return (
                    <div key={type} className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      <Label htmlFor={`csv-${type}`} className="flex-1 capitalize">
                        {type}
                      </Label>
                      <Input
                        id={`csv-${type}`}
                        type="file"
                        accept=".csv,.xlsx,.xls"
                        onChange={(e) => handleImportCSV(e, type)}
                        disabled={isLoading}
                        className="w-32"
                      />
                    </div>
                  );
                })}
                
                <div className="text-xs text-gray-500 mt-3">
                  Supported formats: CSV, Excel (.xlsx, .xls)
                </div>
              </CardContent>
            </Card>
          </div>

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
                <div className="space-y-2">
                  {importResult.success && (
                    <div className="text-green-600 text-sm">
                      Import completed successfully!
                    </div>
                  )}
                  
                  {Object.entries(importResult.imported).map(([key, value]) => (
                    <div key={key} className="flex justify-between text-sm">
                      <span className="capitalize">{key}:</span>
                      <span className="font-medium">
                        {typeof value === 'number' ? `${value} records` : value ? 'Updated' : 'Skipped'}
                      </span>
                    </div>
                  ))}
                  
                  {importResult.errors.length > 0 && (
                    <div className="mt-3">
                      <div className="text-red-600 text-sm font-medium">Errors:</div>
                      {importResult.errors.map((error, index) => (
                        <div key={index} className="text-red-600 text-xs">{error}</div>
                      ))}
                    </div>
                  )}
                  
                  {importResult.warnings.length > 0 && (
                    <div className="mt-3">
                      <div className="text-yellow-600 text-sm font-medium">Warnings:</div>
                      {importResult.warnings.map((warning, index) => (
                        <div key={index} className="text-yellow-600 text-xs">{warning}</div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="cloud" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Email Backup */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Email Backup
                </CardTitle>
                <CardDescription>
                  Send backup via email
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => handleCloudBackup('email')}
                  disabled={isLoading}
                  className="w-full"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Email Backup
                </Button>
              </CardContent>
            </Card>

            {/* Google Drive */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cloud className="h-5 w-5" />
                  Google Drive
                </CardTitle>
                <CardDescription>
                  Backup to Google Drive
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => handleCloudBackup('googledrive')}
                  disabled={isLoading}
                  variant="outline"
                  className="w-full"
                >
                  <Cloud className="mr-2 h-4 w-4" />
                  Coming Soon
                </Button>
              </CardContent>
            </Card>

            {/* Dropbox */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cloud className="h-5 w-5" />
                  Dropbox
                </CardTitle>
                <CardDescription>
                  Backup to Dropbox
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => handleCloudBackup('dropbox')}
                  disabled={isLoading}
                  variant="outline"
                  className="w-full"
                >
                  <Cloud className="mr-2 h-4 w-4" />
                  Coming Soon
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Auto Backup */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RefreshCw className="h-5 w-5" />
                  Automatic Backup
                </CardTitle>
                <CardDescription>
                  Schedule regular automatic backups
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Enable Auto Backup</Label>
                  <Button
                    variant={autoBackupEnabled ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleAutoBackup(!autoBackupEnabled)}
                  >
                    {autoBackupEnabled ? 'Enabled' : 'Disabled'}
                  </Button>
                </div>
                
                {autoBackupEnabled && (
                  <div className="space-y-2">
                    <Label>Frequency</Label>
                    <div className="flex gap-2">
                      <Button
                        variant={autoBackupFrequency === 'daily' ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          setAutoBackupFrequency('daily');
                          dataBackupManager.scheduleAutoBackup('daily');
                        }}
                      >
                        Daily
                      </Button>
                      <Button
                        variant={autoBackupFrequency === 'weekly' ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          setAutoBackupFrequency('weekly');
                          dataBackupManager.scheduleAutoBackup('weekly');
                        }}
                      >
                        Weekly
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Data Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trash2 className="h-5 w-5" />
                  Data Management
                </CardTitle>
                <CardDescription>
                  Advanced data management operations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  onClick={loadStorageStats}
                  variant="outline"
                  className="w-full"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh Statistics
                </Button>
                
                <Button
                  onClick={() => dataSyncManager.forceSyncAll()}
                  variant="outline"
                  className="w-full"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Force Sync All Tabs
                </Button>
                
                <Button
                  onClick={handleClearAllData}
                  variant="destructive"
                  className="w-full"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Clear All Data
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5" />
                Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-gray-600">
                <p>• Automatic backups are downloaded to your default download folder</p>
                <p>• Cross-tab synchronization ensures data consistency across browser tabs</p>
                <p>• All data is stored locally in your browser's localStorage</p>
                <p>• Regular backups are recommended to prevent data loss</p>
                <p>• CSV imports will merge with existing data (no duplicates)</p>
                <p>• JSON imports can overwrite existing data if selected</p>
                <p>• Spreadsheet integration supports Excel and Google Sheets</p>
                <p>• Google Sheets can be imported directly via published URLs</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
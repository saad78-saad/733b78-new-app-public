import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CopyButton, CopyableText } from '@/components/ui/copy-button';
import { 
  Database, 
  Download, 
  Upload, 
  RefreshCw, 
  Trash2, 
  AlertTriangle,
  CheckCircle,
  Info,
  Settings,
  Sync,
  HardDrive,
  Globe,
  Monitor
} from 'lucide-react';
import { environmentStorageService, EnvironmentInfo, DataSyncResult } from '@/lib/environment-storage';

interface EnvironmentCardProps {
  env: EnvironmentInfo['env'];
  keyCount: number;
  prefix: string;
  isCurrent: boolean;
  onSync: (targetEnv: EnvironmentInfo['env']) => void;
  onCleanup: (env: EnvironmentInfo['env']) => void;
  onExport: (env: EnvironmentInfo['env']) => void;
}

function EnvironmentCard({ env, keyCount, prefix, isCurrent, onSync, onCleanup, onExport }: EnvironmentCardProps) {
  const getEnvIcon = () => {
    switch (env) {
      case 'development': return <Monitor className="h-5 w-5" />;
      case 'production': return <Globe className="h-5 w-5" />;
      case 'preview': return <HardDrive className="h-5 w-5" />;
      default: return <Database className="h-5 w-5" />;
    }
  };

  const getEnvColor = () => {
    switch (env) {
      case 'development': return 'bg-blue-100 text-blue-800';
      case 'production': return 'bg-green-100 text-green-800';
      case 'preview': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className={isCurrent ? 'ring-2 ring-blue-500' : ''}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${getEnvColor()}`}>
              {getEnvIcon()}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold capitalize">{env}</h3>
                {isCurrent && <Badge variant="default">Current</Badge>}
              </div>
              <p className="text-sm text-gray-600">{keyCount} data items</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-2 mb-4">
          <CopyableText 
            text={prefix}
            label="Storage Prefix"
            className="text-xs"
          />
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Button 
            size="sm" 
            variant="outline" 
            onClick={() => onExport(env)}
            disabled={keyCount === 0}
          >
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
          
          {!isCurrent && (
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => onSync(env)}
              disabled={keyCount === 0}
            >
              <Sync className="h-4 w-4 mr-1" />
              Sync to Current
            </Button>
          )}
          
          <Button 
            size="sm" 
            variant="outline" 
            onClick={() => onCleanup(env)}
            disabled={keyCount === 0}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Clean
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

interface SyncLogProps {
  logs: any[];
}

function SyncLog({ logs }: SyncLogProps) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No sync operations recorded
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {logs.slice(-10).reverse().map((log, index) => (
        <div key={index} className="p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <Badge variant={log.operation === 'sync' ? 'default' : 'secondary'}>
                {log.operation}
              </Badge>
              <span className="text-sm text-gray-600">
                {new Date(log.timestamp).toLocaleString()}
              </span>
            </div>
          </div>
          
          {log.details && (
            <div className="text-sm space-y-1">
              {log.details.fromEnv && log.details.toEnv && (
                <p>
                  <span className="font-medium">From:</span> {log.details.fromEnv} → {log.details.toEnv}
                </p>
              )}
              
              {log.details.syncedKeys && (
                <p>
                  <span className="font-medium">Synced:</span> {log.details.syncedKeys.length} items
                </p>
              )}
              
              {log.details.errors && log.details.errors.length > 0 && (
                <p className="text-red-600">
                  <span className="font-medium">Errors:</span> {log.details.errors.length}
                </p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function EnvironmentManager() {
  const [currentEnv, setCurrentEnv] = useState<EnvironmentInfo['env']>('development');
  const [environments, setEnvironments] = useState<{ env: EnvironmentInfo['env']; keyCount: number; prefix: string }[]>([]);
  const [syncLogs, setSyncLogs] = useState<any[]>([]);
  const [lastSyncResult, setLastSyncResult] = useState<DataSyncResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadEnvironmentData();
  }, []);

  const loadEnvironmentData = () => {
    const current = environmentStorageService.getCurrentEnvironment();
    const envs = environmentStorageService.getAllEnvironments();
    const logs = environmentStorageService.getSyncLogs();
    
    setCurrentEnv(current);
    setEnvironments(envs);
    setSyncLogs(logs);
  };

  const handleSync = async (fromEnv: EnvironmentInfo['env']) => {
    setIsLoading(true);
    try {
      const result = environmentStorageService.syncBetweenEnvironments(fromEnv, currentEnv);
      setLastSyncResult(result);
      loadEnvironmentData();
    } catch (error) {
      setLastSyncResult({
        success: false,
        message: `Sync failed: ${error}`
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCleanup = async (env: EnvironmentInfo['env']) => {
    if (!confirm(`Are you sure you want to delete all data from ${env} environment?`)) {
      return;
    }
    
    setIsLoading(true);
    try {
      const result = environmentStorageService.cleanupEnvironment(env);
      setLastSyncResult(result);
      loadEnvironmentData();
    } catch (error) {
      setLastSyncResult({
        success: false,
        message: `Cleanup failed: ${error}`
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = (env: EnvironmentInfo['env']) => {
    try {
      // Temporarily switch context to export from specific environment
      const originalPrefix = environmentStorageService.getStoragePrefix();
      const data = environmentStorageService.exportEnvironmentData();
      
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${env}-environment-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      setLastSyncResult({
        success: false,
        message: `Export failed: ${error}`
      });
    }
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result as string;
        const result = environmentStorageService.importEnvironmentData(data);
        setLastSyncResult(result);
        loadEnvironmentData();
      } catch (error) {
        setLastSyncResult({
          success: false,
          message: `Import failed: ${error}`
        });
      }
    };
    reader.readAsText(file);
    
    // Reset input
    event.target.value = '';
  };

  const initializeDefaults = () => {
    environmentStorageService.initializeDefaultData();
    loadEnvironmentData();
    setLastSyncResult({
      success: true,
      message: 'Default data initialized successfully'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Environment Manager</h2>
          <p className="text-gray-600">Manage data across development, preview, and production environments</p>
        </div>
        <div className="flex items-center space-x-2">
          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
            id="import-file"
          />
          <label htmlFor="import-file">
            <Button variant="outline" className="cursor-pointer">
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
          </label>
          <Button onClick={loadEnvironmentData} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Current Environment Info */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          You are currently in <strong>{currentEnv}</strong> environment. 
          Data operations will affect the {environmentStorageService.getStoragePrefix()} storage space.
        </AlertDescription>
      </Alert>

      {/* Sync Result */}
      {lastSyncResult && (
        <Alert className={lastSyncResult.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
          {lastSyncResult.success ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-red-600" />
          )}
          <AlertDescription className={lastSyncResult.success ? 'text-green-800' : 'text-red-800'}>
            {lastSyncResult.message}
            {lastSyncResult.syncedKeys && (
              <div className="mt-2 text-sm">
                Synced items: {lastSyncResult.syncedKeys.join(', ')}
              </div>
            )}
            {lastSyncResult.errors && (
              <div className="mt-2 text-sm">
                Errors: {lastSyncResult.errors.join(', ')}
              </div>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Environment Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {environments.map((env) => (
          <EnvironmentCard
            key={env.env}
            env={env.env}
            keyCount={env.keyCount}
            prefix={env.prefix}
            isCurrent={env.env === currentEnv}
            onSync={handleSync}
            onCleanup={handleCleanup}
            onExport={handleExport}
          />
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="h-5 w-5 mr-2" />
            Quick Actions
          </CardTitle>
          <CardDescription>
            Common environment management tasks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button onClick={initializeDefaults} variant="outline">
              Initialize Default Data
            </Button>
            
            <Button 
              onClick={() => handleExport(currentEnv)} 
              variant="outline"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Current Environment
            </Button>
            
            <CopyButton 
              text={environmentStorageService.exportEnvironmentData()}
              label="Copy Environment Data"
              variant="outline"
            />
          </div>
        </CardContent>
      </Card>

      {/* Sync Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Sync History</CardTitle>
          <CardDescription>
            Recent environment synchronization operations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SyncLog logs={syncLogs} />
        </CardContent>
      </Card>

      {/* Environment Details */}
      <Card>
        <CardHeader>
          <CardTitle>Environment Details</CardTitle>
          <CardDescription>
            Technical information about the current environment
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-2">Current Environment</h4>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Type:</span> {currentEnv}</p>
                <p><span className="font-medium">Hostname:</span> {window.location.hostname}</p>
                <p><span className="font-medium">Protocol:</span> {window.location.protocol}</p>
                <p><span className="font-medium">Storage Prefix:</span> {environmentStorageService.getStoragePrefix()}</p>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Storage Information</h4>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Total Environments:</span> {environments.length}</p>
                <p><span className="font-medium">Total Data Items:</span> {environments.reduce((sum, env) => sum + env.keyCount, 0)}</p>
                <p><span className="font-medium">Current Items:</span> {environments.find(e => e.env === currentEnv)?.keyCount || 0}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
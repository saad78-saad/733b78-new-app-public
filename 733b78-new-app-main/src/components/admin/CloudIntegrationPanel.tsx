import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Cloud, 
  Activity, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  RefreshCw,
  Database,
  Wifi,
  WifiOff,
  TrendingUp,
  Clock
} from 'lucide-react';
import { cloudIntegrationService } from '@/lib/cloud-integration';

export function CloudIntegrationPanel() {
  const [config, setConfig] = useState(cloudIntegrationService.getConfig());
  const [syncStats, setSyncStats] = useState(cloudIntegrationService.getSyncStats());
  const [syncLogs, setSyncLogs] = useState(cloudIntegrationService.getSyncLogs().slice(0, 5));
  const [offlineQueue, setOfflineQueue] = useState(cloudIntegrationService.getOfflineQueue());
  const [isProcessingQueue, setIsProcessingQueue] = useState(false);

  useEffect(() => {
    // Refresh data every 10 seconds
    const interval = setInterval(() => {
      setConfig(cloudIntegrationService.getConfig());
      setSyncStats(cloudIntegrationService.getSyncStats());
      setSyncLogs(cloudIntegrationService.getSyncLogs().slice(0, 5));
      setOfflineQueue(cloudIntegrationService.getOfflineQueue());
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleProcessQueue = async () => {
    setIsProcessingQueue(true);
    try {
      const results = await cloudIntegrationService.processOfflineQueue();
      const successCount = results.filter(r => r.success).length;
      const failCount = results.filter(r => !r.success).length;
      
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      toast.textContent = `Processed ${results.length} items: ${successCount} successful, ${failCount} failed`;
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);

      // Refresh data
      setSyncStats(cloudIntegrationService.getSyncStats());
      setSyncLogs(cloudIntegrationService.getSyncLogs().slice(0, 5));
      setOfflineQueue(cloudIntegrationService.getOfflineQueue());
    } catch (error) {
      console.error('Error processing queue:', error);
      alert('Error processing offline queue');
    } finally {
      setIsProcessingQueue(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600';
      case 'failed': return 'text-red-600';
      case 'pending': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'pending': return <AlertCircle className="h-4 w-4 text-orange-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Cloud Integration Status</h2>
          <p className="text-gray-600">Monitor n8n and Google Sheets integration</p>
        </div>
        <div className="flex items-center space-x-2">
          {config.n8n.enabled ? (
            <Badge variant="default" className="bg-green-500">
              <Wifi className="mr-1 h-3 w-3" />
              Online
            </Badge>
          ) : (
            <Badge variant="destructive">
              <WifiOff className="mr-1 h-3 w-3" />
              Offline
            </Badge>
          )}
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Success Rate</p>
                <p className="text-2xl font-bold text-green-600">{syncStats.successRate}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Syncs</p>
                <p className="text-2xl font-bold text-blue-600">{syncStats.totalSyncs}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Items</p>
                <p className="text-2xl font-bold text-orange-600">{syncStats.pendingItems}</p>
              </div>
              <RefreshCw className="h-8 w-8 text-orange-500" />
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center">
                <Activity className="mr-2 h-5 w-5" />
                Recent Activity
              </CardTitle>
              <Badge variant="outline">
                Last {syncLogs.length} operations
              </Badge>
            </div>
            <CardDescription>
              Recent sync operations and their status
            </CardDescription>
          </CardHeader>
          <CardContent>
            {syncLogs.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Database className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p>No sync operations yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {syncLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(log.status)}
                      <div>
                        <p className="text-sm font-medium">
                          {log.operation.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(log.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge 
                        variant={log.status === 'success' ? 'default' : 'destructive'}
                        className="text-xs"
                      >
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

        {/* Offline Queue */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center">
                <RefreshCw className="mr-2 h-5 w-5" />
                Offline Queue
              </CardTitle>
              <div className="flex items-center space-x-2">
                <Badge variant="outline">
                  {offlineQueue.length} items
                </Badge>
                {offlineQueue.length > 0 && (
                  <Button 
                    size="sm" 
                    onClick={handleProcessQueue}
                    disabled={isProcessingQueue}
                  >
                    {isProcessingQueue ? 'Processing...' : 'Process Queue'}
                  </Button>
                )}
              </div>
            </div>
            <CardDescription>
              Items waiting to be synced to the cloud
            </CardDescription>
          </CardHeader>
          <CardContent>
            {offlineQueue.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-300" />
                <p>All items synced</p>
                <p className="text-xs">No pending items in queue</p>
              </div>
            ) : (
              <div className="space-y-3">
                {offlineQueue.slice(0, 5).map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <AlertCircle className="h-4 w-4 text-orange-500" />
                      <div>
                        <p className="text-sm font-medium">
                          Appointment: {item.data.patientName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(item.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="text-xs">
                        Retry: {item.retryCount}
                      </Badge>
                    </div>
                  </div>
                ))}
                {offlineQueue.length > 5 && (
                  <p className="text-xs text-gray-500 text-center">
                    ...and {offlineQueue.length - 5} more items
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Configuration Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Cloud className="mr-2 h-5 w-5" />
            Integration Configuration
          </CardTitle>
          <CardDescription>
            Current cloud integration settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3">n8n Integration</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Status:</span>
                  <Badge variant={config.n8n.enabled ? 'default' : 'secondary'}>
                    {config.n8n.enabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Webhook URL:</span>
                  <span className="text-sm font-mono">
                    {config.n8n.webhookUrl ? '✓ Configured' : '✗ Not set'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">API Key:</span>
                  <span className="text-sm font-mono">
                    {config.n8n.apiKey ? '✓ Set' : '✗ Not set'}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Google Sheets</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Status:</span>
                  <Badge variant={config.googleSheets.enabled ? 'default' : 'secondary'}>
                    {config.googleSheets.enabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Spreadsheet ID:</span>
                  <span className="text-sm font-mono">
                    {config.googleSheets.spreadsheetId ? '✓ Configured' : '✗ Not set'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Sheet Name:</span>
                  <span className="text-sm font-mono">
                    {config.googleSheets.sheetName || 'Appointments'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t">
            <h4 className="font-medium mb-3">Sync Settings</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Auto Sync:</span>
                <Badge variant={config.sync.autoSync ? 'default' : 'secondary'}>
                  {config.sync.autoSync ? 'Enabled' : 'Disabled'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Retry Attempts:</span>
                <span className="text-sm font-medium">{config.sync.retryAttempts}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Retry Delay:</span>
                <span className="text-sm font-medium">{config.sync.retryDelay / 1000}s</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
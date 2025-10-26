import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Trash2, AlertTriangle, Info } from 'lucide-react';
import { clinicDataService } from '@/lib/clinic-data';

export function StorageInfo() {
  const [storageInfo, setStorageInfo] = useState({ used: 0, available: 0, percentage: 0 });

  useEffect(() => {
    updateStorageInfo();
  }, []);

  const updateStorageInfo = () => {
    setStorageInfo(clinicDataService.getStorageInfo());
  };

  const handleClearOldData = () => {
    if (confirm('This will remove old appointments (6+ months) and attendance records (1+ year). Continue?')) {
      clinicDataService.clearOldData();
      updateStorageInfo();
      alert('Old data cleared successfully!');
    }
  };

  const handleClearAllData = () => {
    if (confirm('⚠️ WARNING: This will clear ALL clinic data including settings, services, and appointments. This cannot be undone. Are you sure?')) {
      if (confirm('This is your final warning. All data will be permanently deleted. Continue?')) {
        try {
          // Clear all clinic data
          const keysToRemove = [];
          for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('clinic_')) {
              keysToRemove.push(key);
            }
          }
          
          keysToRemove.forEach(key => localStorage.removeItem(key));
          
          alert('All clinic data cleared! The page will reload.');
          window.location.reload();
        } catch (error) {
          alert('Failed to clear data. Please try again.');
        }
      }
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStorageColor = () => {
    if (storageInfo.percentage > 90) return 'bg-red-500';
    if (storageInfo.percentage > 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStorageIcon = () => {
    if (storageInfo.percentage > 90) return <AlertTriangle className="h-4 w-4 text-red-500" />;
    if (storageInfo.percentage > 75) return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    return <Info className="h-4 w-4 text-green-500" />;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getStorageIcon()}
          Storage Usage
        </CardTitle>
        <CardDescription>
          Monitor and manage your browser storage usage
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Used: {formatBytes(storageInfo.used)}</span>
            <span>Available: {formatBytes(storageInfo.available)}</span>
          </div>
          <Progress value={storageInfo.percentage} className="h-2" />
          <p className="text-xs text-gray-600">
            {storageInfo.percentage}% of 5MB limit used
          </p>
        </div>

        {storageInfo.percentage > 75 && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <AlertTriangle className="h-4 w-4 inline mr-1" />
              Storage is getting full. Consider clearing old data or using smaller images.
            </p>
          </div>
        )}

        {storageInfo.percentage > 90 && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">
              <AlertTriangle className="h-4 w-4 inline mr-1" />
              Storage is almost full! Clear data immediately to avoid save errors.
            </p>
          </div>
        )}

        <div className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearOldData}
            className="w-full"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear Old Data
          </Button>
          
          <Button
            variant="destructive"
            size="sm"
            onClick={handleClearAllData}
            className="w-full"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All Data (Dangerous)
          </Button>
        </div>

        <div className="text-xs text-gray-500 space-y-1">
          <p><strong>Tips to save space:</strong></p>
          <ul className="list-disc list-inside space-y-1">
            <li>Use images smaller than 500KB</li>
            <li>Compress images before uploading</li>
            <li>Use gradients instead of large background images</li>
            <li>Clear old appointments and attendance regularly</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
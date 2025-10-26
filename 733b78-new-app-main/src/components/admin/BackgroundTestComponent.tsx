import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Image, Video, Upload } from 'lucide-react';

export function BackgroundTestComponent() {
  const [uploadStatus, setUploadStatus] = useState<{ [key: string]: string }>({});

  const handleFileUpload = (type: 'image' | 'video', file: File) => {
    console.log(`🔥 TEST: ${type} file selected:`, file.name);
    setUploadStatus(prev => ({ ...prev, [type]: `Selected: ${file.name}` }));
    
    // Test file reading
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      console.log(`✅ TEST: ${type} file read successfully, length:`, result.length);
      setUploadStatus(prev => ({ ...prev, [type]: `Loaded: ${file.name} (${result.length} chars)` }));
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = (type: 'image' | 'video') => {
    console.log(`🎯 TEST: ${type} button clicked`);
    const fileInput = document.getElementById(`test-${type}-upload`) as HTMLInputElement;
    if (fileInput) {
      console.log(`📁 TEST: Triggering ${type} file input`);
      fileInput.click();
    } else {
      console.error(`❌ TEST: ${type} file input not found`);
    }
  };

  return (
    <Card className="max-w-md mx-auto mt-8">
      <CardHeader>
        <CardTitle>Background Upload Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Image Upload Test */}
        <div className="space-y-2">
          <div className="relative">
            <input
              id="test-image-upload"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleFileUpload('image', file);
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              style={{ pointerEvents: 'auto' }}
            />
            <Button 
              variant="outline" 
              className="w-full flex items-center gap-2"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                triggerFileInput('image');
              }}
              style={{ pointerEvents: 'auto' }}
            >
              <Image className="h-4 w-4" />
              Test Image Upload
            </Button>
          </div>
          {uploadStatus.image && (
            <div className="text-sm text-green-600">{uploadStatus.image}</div>
          )}
        </div>

        {/* Video Upload Test */}
        <div className="space-y-2">
          <div className="relative">
            <input
              id="test-video-upload"
              type="file"
              accept="video/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleFileUpload('video', file);
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              style={{ pointerEvents: 'auto' }}
            />
            <Button 
              variant="outline" 
              className="w-full flex items-center gap-2"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                triggerFileInput('video');
              }}
              style={{ pointerEvents: 'auto' }}
            >
              <Video className="h-4 w-4" />
              Test Video Upload
            </Button>
          </div>
          {uploadStatus.video && (
            <div className="text-sm text-green-600">{uploadStatus.video}</div>
          )}
        </div>

        {/* Direct File Input Test */}
        <div className="space-y-2">
          <label className="block">
            <span className="text-sm font-medium">Direct File Input:</span>
            <input
              type="file"
              accept="image/*,video/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  console.log('🔥 DIRECT: File selected:', file.name, file.type);
                  const type = file.type.startsWith('image/') ? 'image' : 'video';
                  handleFileUpload(type as 'image' | 'video', file);
                }
              }}
              className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </label>
        </div>
      </CardContent>
    </Card>
  );
}
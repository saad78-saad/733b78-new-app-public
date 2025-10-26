import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Settings,
  Palette,
  Layout,
  Eye,
  Save,
  RotateCcw,
  Download,
  Upload,
  Monitor,
  Tablet,
  Smartphone
} from 'lucide-react';
import BookingSectionCustomizer from '@/components/admin/BookingSectionCustomizer';

export default function BookingCustomization() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Booking Section Customization</h1>
          <p className="text-gray-600">Customize the appointment booking section design and functionality</p>
        </div>
      </div>

      <BookingSectionCustomizer />
    </div>
  );
}
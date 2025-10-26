import { useState } from 'react';
import { TemplateManager } from '@/components/prescriptions/TemplateManager';

export default function AdminTemplates() {
  return (
    <div className="space-y-6">
      <TemplateManager userRole="admin" />
    </div>
  );
}
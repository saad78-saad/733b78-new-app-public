import { useState } from 'react';
import { TemplateManager } from '@/components/prescriptions/TemplateManager';

export default function DoctorTemplates() {
  return (
    <div className="space-y-6">
      <TemplateManager userRole="doctor" />
    </div>
  );
}
// Prescription templates service for managing medical prescription templates

export interface PrescriptionTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  style: 'international' | 'pakistani';
  medications: {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
  }[];
  commonDiagnoses: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  usageCount: number;
}

class PrescriptionTemplateService {
  private readonly TEMPLATES_KEY = 'clinic_prescription_templates';

  // Default templates
  private defaultTemplates: PrescriptionTemplate[] = [
    {
      id: 'common-cold-pk',
      name: 'Common Cold - Pakistani',
      description: 'Standard treatment for common cold with Pakistani medications',
      category: 'General Medicine',
      style: 'pakistani',
      medications: [
        {
          name: 'Panadol (Paracetamol)',
          dosage: '500mg',
          frequency: 'صبح شام (Morning Evening)',
          duration: '5 دن (5 days)'
        },
        {
          name: 'Avil (Pheniramine)',
          dosage: '25mg',
          frequency: 'دن میں دو بار (Twice daily)',
          duration: '3 دن (3 days)'
        }
      ],
      commonDiagnoses: ['Common Cold - زکام', 'Upper Respiratory Infection', 'Viral Fever'],
      notes: 'Take with warm water. Rest recommended - گرم پانی کے ساتھ لیں۔ آرام کی سفارش',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true,
      usageCount: 0
    },
    {
      id: 'hypertension-pk',
      name: 'Hypertension Management - Pakistani',
      description: 'Blood pressure management with Pakistani medications',
      category: 'Cardiology',
      style: 'pakistani',
      medications: [
        {
          name: 'Concor (Bisoprolol)',
          dosage: '5mg',
          frequency: 'صبح نہار منہ (Morning empty stomach)',
          duration: 'مسلسل (Ongoing)'
        },
        {
          name: 'Lipitor (Atorvastatin)',
          dosage: '20mg',
          frequency: 'صرف رات کو (Only at night)',
          duration: 'ڈاکٹر کی ہدایت کے مطابق (As directed)'
        }
      ],
      commonDiagnoses: ['Hypertension - ہائی بلڈ پریشر', 'High Blood Pressure', 'Cardiovascular Disease'],
      notes: 'Monitor blood pressure regularly - بلڈ پریشر کی باقاعدگی سے جانچ',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true,
      usageCount: 0
    },
    {
      id: 'diabetes-pk',
      name: 'Diabetes Management - Pakistani',
      description: 'Diabetes control with Pakistani medications',
      category: 'Endocrinology',
      style: 'pakistani',
      medications: [
        {
          name: 'Metformin',
          dosage: '500mg',
          frequency: 'کھانے کے بعد (After meals)',
          duration: 'مسلسل (Ongoing)'
        }
      ],
      commonDiagnoses: ['Type 2 Diabetes - ذیابیطس', 'Diabetes Mellitus', 'High Blood Sugar'],
      notes: 'Regular exercise and diet control essential - باقاعدہ ورزش اور غذا کنٹرول ضروری',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true,
      usageCount: 0
    },
    {
      id: 'gastritis-pk',
      name: 'Gastritis Treatment - Pakistani',
      description: 'Stomach acidity and gastritis treatment',
      category: 'Gastroenterology',
      style: 'pakistani',
      medications: [
        {
          name: 'Risek (Omeprazole)',
          dosage: '20mg',
          frequency: 'صبح نہار منہ (Morning empty stomach)',
          duration: '15 دن (15 days)'
        },
        {
          name: 'Motilium (Domperidone)',
          dosage: '10mg',
          frequency: 'کھانے سے پہلے (Before meals)',
          duration: '7 دن (7 days)'
        }
      ],
      commonDiagnoses: ['Gastritis - گیسٹرائٹس', 'Acidity - تیزابیت', 'Stomach Ulcer'],
      notes: 'Avoid spicy food - تیز مسالہ سے بچیں',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true,
      usageCount: 0
    },
    {
      id: 'common-cold-intl',
      name: 'Common Cold - International',
      description: 'Standard treatment for common cold with international medications',
      category: 'General Medicine',
      style: 'international',
      medications: [
        {
          name: 'Acetaminophen',
          dosage: '500mg',
          frequency: 'Every 6 hours',
          duration: '5 days'
        },
        {
          name: 'Cetirizine',
          dosage: '10mg',
          frequency: 'Once daily',
          duration: '3 days'
        }
      ],
      commonDiagnoses: ['Common Cold', 'Upper Respiratory Infection', 'Viral Syndrome'],
      notes: 'Increase fluid intake and rest',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true,
      usageCount: 0
    }
  ];

  // Get all templates
  getAllTemplates(): PrescriptionTemplate[] {
    try {
      const stored = localStorage.getItem(this.TEMPLATES_KEY);
      if (stored) {
        const templates = JSON.parse(stored);
        return templates.filter((t: PrescriptionTemplate) => t.isActive);
      }
      
      // Initialize with default templates
      this.saveTemplates(this.defaultTemplates);
      return this.defaultTemplates;
    } catch (error) {
      console.error('Error loading templates:', error);
      return this.defaultTemplates;
    }
  }

  // Get template by ID
  getTemplateById(id: string): PrescriptionTemplate | null {
    const templates = this.getAllTemplates();
    return templates.find(t => t.id === id) || null;
  }

  // Get templates by category
  getTemplatesByCategory(category: string): PrescriptionTemplate[] {
    const templates = this.getAllTemplates();
    return templates.filter(t => t.category === category);
  }

  // Get templates by style
  getTemplatesByStyle(style: 'international' | 'pakistani'): PrescriptionTemplate[] {
    const templates = this.getAllTemplates();
    return templates.filter(t => t.style === style);
  }

  // Save templates to localStorage
  private saveTemplates(templates: PrescriptionTemplate[]): void {
    try {
      localStorage.setItem(this.TEMPLATES_KEY, JSON.stringify(templates));
    } catch (error) {
      console.error('Error saving templates:', error);
    }
  }

  // Add new template
  addTemplate(template: Omit<PrescriptionTemplate, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'>): PrescriptionTemplate {
    const templates = this.getAllTemplates();
    const newTemplate: PrescriptionTemplate = {
      ...template,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageCount: 0
    };
    
    templates.push(newTemplate);
    this.saveTemplates(templates);
    return newTemplate;
  }

  // Update template
  updateTemplate(id: string, updates: Partial<PrescriptionTemplate>): boolean {
    try {
      const templates = this.getAllTemplates();
      const index = templates.findIndex(t => t.id === id);
      
      if (index !== -1) {
        templates[index] = {
          ...templates[index],
          ...updates,
          updatedAt: new Date().toISOString()
        };
        this.saveTemplates(templates);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error updating template:', error);
      return false;
    }
  }

  // Delete template (soft delete)
  deleteTemplate(id: string): boolean {
    try {
      const templates = this.getAllTemplates();
      const index = templates.findIndex(t => t.id === id);
      
      if (index !== -1) {
        templates[index].isActive = false;
        templates[index].updatedAt = new Date().toISOString();
        this.saveTemplates(templates);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error deleting template:', error);
      return false;
    }
  }

  // Increment usage count
  incrementUsage(id: string): void {
    try {
      const templates = this.getAllTemplates();
      const index = templates.findIndex(t => t.id === id);
      
      if (index !== -1) {
        templates[index].usageCount += 1;
        templates[index].updatedAt = new Date().toISOString();
        this.saveTemplates(templates);
      }
    } catch (error) {
      console.error('Error incrementing usage:', error);
    }
  }

  // Get categories
  getCategories(): string[] {
    const templates = this.getAllTemplates();
    const categories = [...new Set(templates.map(t => t.category))];
    return categories.sort();
  }

  // Search templates
  searchTemplates(query: string): PrescriptionTemplate[] {
    const templates = this.getAllTemplates();
    const searchTerm = query.toLowerCase();
    
    return templates.filter(template =>
      template.name.toLowerCase().includes(searchTerm) ||
      template.description.toLowerCase().includes(searchTerm) ||
      template.category.toLowerCase().includes(searchTerm) ||
      template.commonDiagnoses.some(diagnosis => 
        diagnosis.toLowerCase().includes(searchTerm)
      ) ||
      template.medications.some(med =>
        med.name.toLowerCase().includes(searchTerm)
      )
    );
  }

  // Get popular templates
  getPopularTemplates(limit: number = 5): PrescriptionTemplate[] {
    const templates = this.getAllTemplates();
    return templates
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, limit);
  }

  // Export templates
  exportTemplates(): string {
    const templates = this.getAllTemplates();
    return JSON.stringify({
      templates,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    }, null, 2);
  }

  // Import templates
  importTemplates(jsonData: string): { success: boolean; imported: number; errors: string[] } {
    try {
      const data = JSON.parse(jsonData);
      const errors: string[] = [];
      let imported = 0;

      if (!data.templates || !Array.isArray(data.templates)) {
        return { success: false, imported: 0, errors: ['Invalid template data format'] };
      }

      const existingTemplates = this.getAllTemplates();

      data.templates.forEach((template: any, index: number) => {
        try {
          // Validate template structure
          if (!template.name || !template.category || !template.medications) {
            errors.push(`Template ${index + 1}: Missing required fields`);
            return;
          }

          // Check if template already exists
          const exists = existingTemplates.find(t => t.name === template.name);
          if (exists) {
            errors.push(`Template "${template.name}" already exists`);
            return;
          }

          // Add template
          this.addTemplate({
            name: template.name,
            description: template.description || '',
            category: template.category,
            style: template.style || 'international',
            medications: template.medications || [],
            commonDiagnoses: template.commonDiagnoses || [],
            notes: template.notes || '',
            isActive: template.isActive !== false
          });

          imported++;
        } catch (error) {
          errors.push(`Template ${index + 1}: ${error}`);
        }
      });

      return {
        success: imported > 0,
        imported,
        errors
      };
    } catch (error) {
      return {
        success: false,
        imported: 0,
        errors: [`Import failed: ${error}`]
      };
    }
  }

  // Reset to default templates
  resetToDefaults(): void {
    try {
      this.saveTemplates(this.defaultTemplates);
    } catch (error) {
      console.error('Error resetting templates:', error);
    }
  }
}

// Create and export service instance
export const templateService = new PrescriptionTemplateService();

// Helper functions
export function getTemplateById(id: string): PrescriptionTemplate | null {
  return templateService.getTemplateById(id);
}

export function getCategories(): string[] {
  return templateService.getCategories();
}

export function searchTemplates(query: string): PrescriptionTemplate[] {
  return templateService.searchTemplates(query);
}

export function getPopularTemplates(limit?: number): PrescriptionTemplate[] {
  return templateService.getPopularTemplates(limit);
}
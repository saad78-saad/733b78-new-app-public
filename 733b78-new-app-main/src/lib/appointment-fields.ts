// Appointment field management types and service
export interface AppointmentField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'email' | 'phone' | 'date' | 'time' | 'select' | 'textarea' | 'number' | 'checkbox';
  required: boolean;
  placeholder?: string;
  options?: string[]; // For select fields
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    min?: number;
    max?: number;
  };
  order: number;
  visible: boolean;
  defaultValue?: string;
  helpText?: string;
}

export interface AppointmentFieldConfiguration {
  id: string;
  name: string;
  description: string;
  fields: AppointmentField[];
  createdAt: string;
  updatedAt: string;
  isDefault: boolean;
}

class AppointmentFieldService {
  private readonly FIELDS_KEY = 'clinic_appointment_fields';
  private readonly CONFIGURATIONS_KEY = 'clinic_appointment_configurations';

  // Default field configuration
  private defaultFields: AppointmentField[] = [
    {
      id: 'patientName',
      name: 'patientName',
      label: 'Patient Name',
      type: 'text',
      required: true,
      placeholder: 'Enter patient full name',
      validation: {
        minLength: 2,
        maxLength: 100
      },
      order: 1,
      visible: true,
      helpText: 'Enter the patient\'s full name as it appears on ID'
    },
    {
      id: 'patientEmail',
      name: 'patientEmail',
      label: 'Email Address',
      type: 'email',
      required: true,
      placeholder: 'patient@example.com',
      validation: {
        pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$'
      },
      order: 2,
      visible: true,
      helpText: 'We\'ll send appointment confirmation to this email'
    },
    {
      id: 'patientPhone',
      name: 'patientPhone',
      label: 'Phone Number',
      type: 'phone',
      required: true,
      placeholder: '+92 300 1234567',
      validation: {
        pattern: '^(\\+92|0)?[0-9]{10,11}$'
      },
      order: 3,
      visible: true,
      helpText: 'Include country code for international numbers'
    },
    {
      id: 'patientCnic',
      name: 'patientCnic',
      label: 'CNIC Number',
      type: 'text',
      required: false,
      placeholder: '12345-1234567-1',
      validation: {
        pattern: '^[0-9]{5}-[0-9]{7}-[0-9]$'
      },
      order: 4,
      visible: true,
      helpText: 'Pakistani CNIC format: 12345-1234567-1'
    },
    {
      id: 'appointmentDate',
      name: 'appointmentDate',
      label: 'Preferred Date',
      type: 'date',
      required: true,
      order: 5,
      visible: true,
      helpText: 'Select your preferred appointment date'
    },
    {
      id: 'appointmentTime',
      name: 'appointmentTime',
      label: 'Preferred Time',
      type: 'time',
      required: true,
      order: 6,
      visible: true,
      helpText: 'Select your preferred appointment time'
    },
    {
      id: 'doctorName',
      name: 'doctorName',
      label: 'Doctor Preference',
      type: 'select',
      required: true,
      options: ['Dr. Smith', 'Dr. Johnson', 'Dr. Williams', 'Any Available'],
      order: 7,
      visible: true,
      helpText: 'Select your preferred doctor or choose any available'
    },
    {
      id: 'serviceType',
      name: 'serviceType',
      label: 'Service Type',
      type: 'select',
      required: false,
      options: ['General Consultation', 'Follow-up', 'Emergency', 'Specialist Consultation'],
      order: 8,
      visible: true,
      helpText: 'Select the type of service you need'
    },
    {
      id: 'patientAge',
      name: 'patientAge',
      label: 'Age',
      type: 'number',
      required: false,
      placeholder: '25',
      validation: {
        min: 0,
        max: 120
      },
      order: 9,
      visible: false,
      helpText: 'Patient age in years'
    },
    {
      id: 'patientGender',
      name: 'patientGender',
      label: 'Gender',
      type: 'select',
      required: false,
      options: ['Male', 'Female', 'Other', 'Prefer not to say'],
      order: 10,
      visible: false,
      helpText: 'Select patient gender'
    },
    {
      id: 'emergencyContact',
      name: 'emergencyContact',
      label: 'Emergency Contact',
      type: 'phone',
      required: false,
      placeholder: '+92 300 1234567',
      order: 11,
      visible: false,
      helpText: 'Emergency contact phone number'
    },
    {
      id: 'notes',
      name: 'notes',
      label: 'Additional Notes',
      type: 'textarea',
      required: false,
      placeholder: 'Any additional information or special requirements...',
      validation: {
        maxLength: 500
      },
      order: 12,
      visible: true,
      helpText: 'Any additional information about your appointment'
    }
  ];

  // Get current field configuration
  getFields(): AppointmentField[] {
    try {
      const stored = localStorage.getItem(this.FIELDS_KEY);
      if (stored) {
        const fields = JSON.parse(stored);
        // Ensure fields have all required properties
        return fields.map((field: any) => ({
          ...field,
          visible: field.visible !== undefined ? field.visible : true,
          order: field.order || 0
        }));
      }
      return this.defaultFields;
    } catch (error) {
      console.error('Error loading appointment fields:', error);
      return this.defaultFields;
    }
  }

  // Save field configuration
  saveFields(fields: AppointmentField[]): boolean {
    try {
      localStorage.setItem(this.FIELDS_KEY, JSON.stringify(fields));
      
      // Dispatch event for real-time updates
      window.dispatchEvent(new CustomEvent('appointmentFieldsUpdated', {
        detail: { fields }
      }));
      
      return true;
    } catch (error) {
      console.error('Error saving appointment fields:', error);
      return false;
    }
  }

  // Get visible fields only (for form rendering)
  getVisibleFields(): AppointmentField[] {
    return this.getFields()
      .filter(field => field.visible)
      .sort((a, b) => a.order - b.order);
  }

  // Add new field
  addField(field: Omit<AppointmentField, 'id' | 'order'>): AppointmentField {
    const fields = this.getFields();
    const maxOrder = Math.max(...fields.map(f => f.order), 0);
    
    const newField: AppointmentField = {
      ...field,
      id: `field_${Date.now()}`,
      order: maxOrder + 1
    };

    fields.push(newField);
    this.saveFields(fields);
    return newField;
  }

  // Update field
  updateField(id: string, updates: Partial<AppointmentField>): boolean {
    const fields = this.getFields();
    const index = fields.findIndex(f => f.id === id);
    
    if (index !== -1) {
      fields[index] = { ...fields[index], ...updates };
      return this.saveFields(fields);
    }
    
    return false;
  }

  // Delete field
  deleteField(id: string): boolean {
    const fields = this.getFields().filter(f => f.id !== id);
    return this.saveFields(fields);
  }

  // Reorder fields
  reorderFields(fieldIds: string[]): boolean {
    const fields = this.getFields();
    const reorderedFields = fieldIds.map((id, index) => {
      const field = fields.find(f => f.id === id);
      return field ? { ...field, order: index + 1 } : null;
    }).filter(Boolean) as AppointmentField[];

    // Add any fields not in the reorder list
    const remainingFields = fields.filter(f => !fieldIds.includes(f.id));
    const maxOrder = Math.max(...reorderedFields.map(f => f.order), 0);
    remainingFields.forEach((field, index) => {
      field.order = maxOrder + index + 1;
    });

    const allFields = [...reorderedFields, ...remainingFields];
    return this.saveFields(allFields);
  }

  // Reset to default fields
  resetToDefault(): boolean {
    return this.saveFields([...this.defaultFields]);
  }

  // Validate field data
  validateFieldData(fieldId: string, value: any): { isValid: boolean; error?: string } {
    const field = this.getFields().find(f => f.id === fieldId);
    if (!field) {
      return { isValid: false, error: 'Field not found' };
    }

    // Required field validation
    if (field.required && (!value || value.toString().trim() === '')) {
      return { isValid: false, error: `${field.label} is required` };
    }

    // Skip validation if field is empty and not required
    if (!value || value.toString().trim() === '') {
      return { isValid: true };
    }

    const stringValue = value.toString();

    // Type-specific validation
    switch (field.type) {
      case 'email':
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(stringValue)) {
          return { isValid: false, error: 'Please enter a valid email address' };
        }
        break;

      case 'phone':
        if (field.validation?.pattern) {
          const phonePattern = new RegExp(field.validation.pattern);
          if (!phonePattern.test(stringValue)) {
            return { isValid: false, error: 'Please enter a valid phone number' };
          }
        }
        break;

      case 'number':
        const numValue = Number(value);
        if (isNaN(numValue)) {
          return { isValid: false, error: 'Please enter a valid number' };
        }
        if (field.validation?.min !== undefined && numValue < field.validation.min) {
          return { isValid: false, error: `Value must be at least ${field.validation.min}` };
        }
        if (field.validation?.max !== undefined && numValue > field.validation.max) {
          return { isValid: false, error: `Value must be at most ${field.validation.max}` };
        }
        break;
    }

    // General validation rules
    if (field.validation) {
      if (field.validation.minLength && stringValue.length < field.validation.minLength) {
        return { isValid: false, error: `Minimum length is ${field.validation.minLength} characters` };
      }
      
      if (field.validation.maxLength && stringValue.length > field.validation.maxLength) {
        return { isValid: false, error: `Maximum length is ${field.validation.maxLength} characters` };
      }
      
      if (field.validation.pattern) {
        const pattern = new RegExp(field.validation.pattern);
        if (!pattern.test(stringValue)) {
          return { isValid: false, error: `Please enter a valid ${field.label.toLowerCase()}` };
        }
      }
    }

    return { isValid: true };
  }

  // Validate all form data
  validateFormData(formData: Record<string, any>): { isValid: boolean; errors: Record<string, string> } {
    const fields = this.getVisibleFields();
    const errors: Record<string, string> = {};

    fields.forEach(field => {
      const validation = this.validateFieldData(field.id, formData[field.name]);
      if (!validation.isValid && validation.error) {
        errors[field.name] = validation.error;
      }
    });

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  // Export configuration
  exportConfiguration(): string {
    const fields = this.getFields();
    const config: AppointmentFieldConfiguration = {
      id: `config_${Date.now()}`,
      name: 'Appointment Fields Configuration',
      description: 'Exported appointment form fields configuration',
      fields,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDefault: false
    };

    return JSON.stringify(config, null, 2);
  }

  // Import configuration
  importConfiguration(configJson: string): boolean {
    try {
      const config: AppointmentFieldConfiguration = JSON.parse(configJson);
      
      if (!config.fields || !Array.isArray(config.fields)) {
        throw new Error('Invalid configuration format');
      }

      // Validate field structure
      const validFields = config.fields.every(field => 
        field.id && field.name && field.label && field.type
      );

      if (!validFields) {
        throw new Error('Invalid field structure in configuration');
      }

      return this.saveFields(config.fields);
    } catch (error) {
      console.error('Error importing configuration:', error);
      return false;
    }
  }

  // Get field templates
  getFieldTemplates(): Partial<AppointmentField>[] {
    return [
      {
        name: 'customText',
        label: 'Custom Text Field',
        type: 'text',
        required: false,
        placeholder: 'Enter text...'
      },
      {
        name: 'customEmail',
        label: 'Email Field',
        type: 'email',
        required: false,
        placeholder: 'email@example.com'
      },
      {
        name: 'customPhone',
        label: 'Phone Field',
        type: 'phone',
        required: false,
        placeholder: '+92 300 1234567'
      },
      {
        name: 'customDate',
        label: 'Date Field',
        type: 'date',
        required: false
      },
      {
        name: 'customTime',
        label: 'Time Field',
        type: 'time',
        required: false
      },
      {
        name: 'customSelect',
        label: 'Dropdown Field',
        type: 'select',
        required: false,
        options: ['Option 1', 'Option 2', 'Option 3']
      },
      {
        name: 'customNumber',
        label: 'Number Field',
        type: 'number',
        required: false,
        placeholder: '0'
      },
      {
        name: 'customTextarea',
        label: 'Text Area',
        type: 'textarea',
        required: false,
        placeholder: 'Enter detailed information...'
      },
      {
        name: 'customCheckbox',
        label: 'Checkbox Field',
        type: 'checkbox',
        required: false
      }
    ];
  }
}

export const appointmentFieldService = new AppointmentFieldService();
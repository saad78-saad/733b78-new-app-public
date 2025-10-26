import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  X, 
  GripVertical, 
  Eye, 
  EyeOff,
  Download,
  Upload,
  RotateCcw,
  Settings,
  Copy,
  Check
} from 'lucide-react';
import { appointmentFieldService, AppointmentField } from '@/lib/appointment-fields';

interface FieldEditorProps {
  field: AppointmentField | null;
  onSave: (field: AppointmentField) => void;
  onCancel: () => void;
  isNew?: boolean;
}

function FieldEditor({ field, onSave, onCancel, isNew = false }: FieldEditorProps) {
  const [editingField, setEditingField] = useState<Partial<AppointmentField>>(
    field || {
      name: '',
      label: '',
      type: 'text',
      required: false,
      visible: true,
      placeholder: '',
      helpText: '',
      options: [],
      validation: {}
    }
  );

  const fieldTypes = [
    { value: 'text', label: 'Text' },
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Phone' },
    { value: 'date', label: 'Date' },
    { value: 'time', label: 'Time' },
    { value: 'select', label: 'Dropdown' },
    { value: 'textarea', label: 'Text Area' },
    { value: 'number', label: 'Number' },
    { value: 'checkbox', label: 'Checkbox' }
  ];

  const handleSave = () => {
    if (!editingField.name || !editingField.label || !editingField.type) {
      alert('Please fill in all required fields');
      return;
    }

    const fieldToSave: AppointmentField = {
      id: field?.id || `field_${Date.now()}`,
      name: editingField.name!,
      label: editingField.label!,
      type: editingField.type!,
      required: editingField.required || false,
      visible: editingField.visible !== undefined ? editingField.visible : true,
      order: field?.order || 0,
      placeholder: editingField.placeholder,
      helpText: editingField.helpText,
      options: editingField.options,
      validation: editingField.validation,
      defaultValue: editingField.defaultValue
    };

    onSave(fieldToSave);
  };

  const addOption = () => {
    const options = editingField.options || [];
    setEditingField({
      ...editingField,
      options: [...options, '']
    });
  };

  const updateOption = (index: number, value: string) => {
    const options = [...(editingField.options || [])];
    options[index] = value;
    setEditingField({
      ...editingField,
      options
    });
  };

  const removeOption = (index: number) => {
    const options = [...(editingField.options || [])];
    options.splice(index, 1);
    setEditingField({
      ...editingField,
      options
    });
  };

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Edit3 className="mr-2 h-5 w-5" />
          {isNew ? 'Add New Field' : 'Edit Field'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="fieldName">Field Name *</Label>
            <Input
              id="fieldName"
              value={editingField.name || ''}
              onChange={(e) => setEditingField({ ...editingField, name: e.target.value })}
              placeholder="e.g., patientName"
            />
          </div>
          
          <div>
            <Label htmlFor="fieldLabel">Field Label *</Label>
            <Input
              id="fieldLabel"
              value={editingField.label || ''}
              onChange={(e) => setEditingField({ ...editingField, label: e.target.value })}
              placeholder="e.g., Patient Name"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="fieldType">Field Type *</Label>
            <Select
              value={editingField.type || 'text'}
              onValueChange={(value: any) => setEditingField({ ...editingField, type: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {fieldTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="placeholder">Placeholder</Label>
            <Input
              id="placeholder"
              value={editingField.placeholder || ''}
              onChange={(e) => setEditingField({ ...editingField, placeholder: e.target.value })}
              placeholder="Enter placeholder text..."
            />
          </div>
        </div>

        <div>
          <Label htmlFor="helpText">Help Text</Label>
          <Input
            id="helpText"
            value={editingField.helpText || ''}
            onChange={(e) => setEditingField({ ...editingField, helpText: e.target.value })}
            placeholder="Additional help text for users..."
          />
        </div>

        {editingField.type === 'select' && (
          <div>
            <Label>Options</Label>
            <div className="space-y-2">
              {(editingField.options || []).map((option, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeOption(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" onClick={addOption}>
                <Plus className="mr-2 h-4 w-4" />
                Add Option
              </Button>
            </div>
          </div>
        )}

        {(editingField.type === 'text' || editingField.type === 'textarea') && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="minLength">Min Length</Label>
              <Input
                id="minLength"
                type="number"
                value={editingField.validation?.minLength || ''}
                onChange={(e) => setEditingField({
                  ...editingField,
                  validation: {
                    ...editingField.validation,
                    minLength: e.target.value ? parseInt(e.target.value) : undefined
                  }
                })}
              />
            </div>
            
            <div>
              <Label htmlFor="maxLength">Max Length</Label>
              <Input
                id="maxLength"
                type="number"
                value={editingField.validation?.maxLength || ''}
                onChange={(e) => setEditingField({
                  ...editingField,
                  validation: {
                    ...editingField.validation,
                    maxLength: e.target.value ? parseInt(e.target.value) : undefined
                  }
                })}
              />
            </div>
          </div>
        )}

        {editingField.type === 'number' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="minValue">Min Value</Label>
              <Input
                id="minValue"
                type="number"
                value={editingField.validation?.min || ''}
                onChange={(e) => setEditingField({
                  ...editingField,
                  validation: {
                    ...editingField.validation,
                    min: e.target.value ? parseInt(e.target.value) : undefined
                  }
                })}
              />
            </div>
            
            <div>
              <Label htmlFor="maxValue">Max Value</Label>
              <Input
                id="maxValue"
                type="number"
                value={editingField.validation?.max || ''}
                onChange={(e) => setEditingField({
                  ...editingField,
                  validation: {
                    ...editingField.validation,
                    max: e.target.value ? parseInt(e.target.value) : undefined
                  }
                })}
              />
            </div>
          </div>
        )}

        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <Switch
              id="required"
              checked={editingField.required || false}
              onCheckedChange={(checked) => setEditingField({ ...editingField, required: checked })}
            />
            <Label htmlFor="required">Required Field</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="visible"
              checked={editingField.visible !== undefined ? editingField.visible : true}
              onCheckedChange={(checked) => setEditingField({ ...editingField, visible: checked })}
            />
            <Label htmlFor="visible">Visible</Label>
          </div>
        </div>

        <div className="flex gap-2 pt-4">
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Save Field
          </Button>
          <Button variant="outline" onClick={onCancel}>
            <X className="mr-2 h-4 w-4" />
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AppointmentFieldManager() {
  const [fields, setFields] = useState<AppointmentField[]>([]);
  const [editingField, setEditingField] = useState<AppointmentField | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [draggedField, setDraggedField] = useState<string | null>(null);
  const [exportData, setExportData] = useState<string>('');
  const [importData, setImportData] = useState<string>('');
  const [showImportDialog, setShowImportDialog] = useState(false);

  useEffect(() => {
    loadFields();
    
    // Listen for field updates
    const handleFieldsUpdate = () => {
      loadFields();
    };

    window.addEventListener('appointmentFieldsUpdated', handleFieldsUpdate);
    return () => window.removeEventListener('appointmentFieldsUpdated', handleFieldsUpdate);
  }, []);

  const loadFields = () => {
    const loadedFields = appointmentFieldService.getFields();
    setFields(loadedFields);
  };

  const handleSaveField = (field: AppointmentField) => {
    if (isAddingNew) {
      appointmentFieldService.addField(field);
    } else {
      appointmentFieldService.updateField(field.id, field);
    }
    
    setEditingField(null);
    setIsAddingNew(false);
    loadFields();
  };

  const handleDeleteField = (id: string) => {
    if (confirm('Are you sure you want to delete this field?')) {
      appointmentFieldService.deleteField(id);
      loadFields();
    }
  };

  const handleToggleVisibility = (id: string, visible: boolean) => {
    appointmentFieldService.updateField(id, { visible });
    loadFields();
  };

  const handleDragStart = (e: React.DragEvent, fieldId: string) => {
    setDraggedField(fieldId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetFieldId: string) => {
    e.preventDefault();
    
    if (!draggedField || draggedField === targetFieldId) return;

    const draggedIndex = fields.findIndex(f => f.id === draggedField);
    const targetIndex = fields.findIndex(f => f.id === targetFieldId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const newFields = [...fields];
    const [draggedFieldObj] = newFields.splice(draggedIndex, 1);
    newFields.splice(targetIndex, 0, draggedFieldObj);

    // Update order
    const fieldIds = newFields.map(f => f.id);
    appointmentFieldService.reorderFields(fieldIds);
    
    setDraggedField(null);
    loadFields();
  };

  const handleExport = () => {
    const exportJson = appointmentFieldService.exportConfiguration();
    setExportData(exportJson);
    
    // Download file
    const blob = new Blob([exportJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appointment-fields-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (!importData.trim()) {
      alert('Please paste the configuration JSON');
      return;
    }

    const success = appointmentFieldService.importConfiguration(importData);
    if (success) {
      alert('Configuration imported successfully!');
      setImportData('');
      setShowImportDialog(false);
      loadFields();
    } else {
      alert('Failed to import configuration. Please check the JSON format.');
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset to default fields? This will remove all custom fields.')) {
      appointmentFieldService.resetToDefault();
      loadFields();
    }
  };

  const addFieldFromTemplate = (template: Partial<AppointmentField>) => {
    const newField: AppointmentField = {
      id: `field_${Date.now()}`,
      name: template.name || 'customField',
      label: template.label || 'Custom Field',
      type: template.type || 'text',
      required: template.required || false,
      visible: true,
      order: Math.max(...fields.map(f => f.order), 0) + 1,
      placeholder: template.placeholder,
      options: template.options,
      validation: template.validation
    };

    appointmentFieldService.addField(newField);
    loadFields();
  };

  const templates = appointmentFieldService.getFieldTemplates();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Appointment Field Manager</h1>
          <p className="text-gray-600">Customize the appointment booking form fields</p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button variant="outline" onClick={() => setShowImportDialog(true)}>
            <Upload className="mr-2 h-4 w-4" />
            Import
          </Button>
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>
          <Button onClick={() => setIsAddingNew(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Field
          </Button>
        </div>
      </div>

      {showImportDialog && (
        <Card>
          <CardHeader>
            <CardTitle>Import Configuration</CardTitle>
            <CardDescription>
              Paste the exported JSON configuration to import fields
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={importData}
              onChange={(e) => setImportData(e.target.value)}
              placeholder="Paste the exported JSON configuration here..."
              rows={10}
            />
            <div className="flex gap-2">
              <Button onClick={handleImport}>
                <Upload className="mr-2 h-4 w-4" />
                Import
              </Button>
              <Button variant="outline" onClick={() => setShowImportDialog(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="fields" className="space-y-4">
        <TabsList>
          <TabsTrigger value="fields">Manage Fields</TabsTrigger>
          <TabsTrigger value="templates">Field Templates</TabsTrigger>
          <TabsTrigger value="preview">Form Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="fields" className="space-y-4">
          {(isAddingNew || editingField) && (
            <FieldEditor
              field={editingField}
              onSave={handleSaveField}
              onCancel={() => {
                setEditingField(null);
                setIsAddingNew(false);
              }}
              isNew={isAddingNew}
            />
          )}

          <Card>
            <CardHeader>
              <CardTitle>Current Fields</CardTitle>
              <CardDescription>
                Drag and drop to reorder fields. Use the visibility toggle to show/hide fields.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {fields
                  .sort((a, b) => a.order - b.order)
                  .map((field) => (
                    <div
                      key={field.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, field.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, field.id)}
                      className={`flex items-center justify-between p-4 border rounded-lg cursor-move hover:bg-gray-50 ${
                        !field.visible ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <GripVertical className="h-5 w-5 text-gray-400" />
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{field.label}</span>
                            {field.required && (
                              <Badge variant="destructive" className="text-xs">Required</Badge>
                            )}
                            <Badge variant="outline" className="text-xs">
                              {field.type}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-500">
                            {field.name} • Order: {field.order}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleVisibility(field.id, !field.visible)}
                        >
                          {field.visible ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <EyeOff className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingField(field)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteField(field.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Field Templates</CardTitle>
              <CardDescription>
                Quick add common field types to your appointment form
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map((template, index) => (
                  <div
                    key={index}
                    className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                    onClick={() => addFieldFromTemplate(template)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{template.label}</h3>
                      <Badge variant="outline">{template.type}</Badge>
                    </div>
                    <p className="text-sm text-gray-500 mb-3">
                      {template.placeholder || `Add a ${template.type} field`}
                    </p>
                    <Button size="sm" className="w-full">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Field
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Form Preview</CardTitle>
              <CardDescription>
                Preview how the appointment form will look to users
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="max-w-2xl mx-auto">
                <form className="space-y-4">
                  {appointmentFieldService.getVisibleFields().map((field) => (
                    <div key={field.id}>
                      <Label htmlFor={`preview-${field.id}`}>
                        {field.label}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                      </Label>
                      
                      {field.type === 'text' && (
                        <Input
                          id={`preview-${field.id}`}
                          placeholder={field.placeholder}
                          disabled
                        />
                      )}
                      
                      {field.type === 'email' && (
                        <Input
                          id={`preview-${field.id}`}
                          type="email"
                          placeholder={field.placeholder}
                          disabled
                        />
                      )}
                      
                      {field.type === 'phone' && (
                        <Input
                          id={`preview-${field.id}`}
                          type="tel"
                          placeholder={field.placeholder}
                          disabled
                        />
                      )}
                      
                      {field.type === 'date' && (
                        <Input
                          id={`preview-${field.id}`}
                          type="date"
                          disabled
                        />
                      )}
                      
                      {field.type === 'time' && (
                        <Input
                          id={`preview-${field.id}`}
                          type="time"
                          disabled
                        />
                      )}
                      
                      {field.type === 'number' && (
                        <Input
                          id={`preview-${field.id}`}
                          type="number"
                          placeholder={field.placeholder}
                          disabled
                        />
                      )}
                      
                      {field.type === 'select' && (
                        <Select disabled>
                          <SelectTrigger>
                            <SelectValue placeholder="Select an option..." />
                          </SelectTrigger>
                          <SelectContent>
                            {field.options?.map((option, index) => (
                              <SelectItem key={index} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      
                      {field.type === 'textarea' && (
                        <Textarea
                          id={`preview-${field.id}`}
                          placeholder={field.placeholder}
                          disabled
                        />
                      )}
                      
                      {field.type === 'checkbox' && (
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={`preview-${field.id}`}
                            disabled
                            className="rounded"
                          />
                          <Label htmlFor={`preview-${field.id}`}>
                            {field.label}
                          </Label>
                        </div>
                      )}
                      
                      {field.helpText && (
                        <p className="text-sm text-gray-500 mt-1">{field.helpText}</p>
                      )}
                    </div>
                  ))}
                  
                  <Button type="button" className="w-full" disabled>
                    Book Appointment (Preview)
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
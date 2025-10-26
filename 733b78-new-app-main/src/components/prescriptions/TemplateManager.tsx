import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Copy, 
  Eye, 
  Search, 
  Filter,
  Layout,
  TrendingUp,
  Users,
  Calendar,
  BarChart3
} from 'lucide-react';
import { PrescriptionTemplate, templateService, getCategories } from '@/lib/prescription-templates';
import { TemplatePreview } from './TemplatePreview';
import { authService } from '@/lib/auth';

interface TemplateManagerProps {
  userRole: 'admin' | 'doctor';
  onSelectTemplate?: (template: PrescriptionTemplate) => void;
}

export function TemplateManager({ userRole, onSelectTemplate }: TemplateManagerProps) {
  const [templates, setTemplates] = useState<PrescriptionTemplate[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStyle, setSelectedStyle] = useState<'all' | 'pakistani' | 'international'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<PrescriptionTemplate | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<PrescriptionTemplate | null>(null);
  const [templateStats, setTemplateStats] = useState<any>(null);
  const user = authService.getCurrentUser();

  useEffect(() => {
    loadTemplates();
    loadStats();
  }, []);

  const loadTemplates = () => {
    const allTemplates = templateService.getAllTemplates();
    
    // Filter templates based on user role
    if (userRole === 'doctor') {
      // Doctors see all built-in templates + their own custom templates
      const filteredTemplates = allTemplates.filter(t => 
        !t.isCustom || t.createdBy === user?.id
      );
      setTemplates(filteredTemplates);
    } else {
      // Admin sees all templates
      setTemplates(allTemplates);
    }
  };

  const loadStats = () => {
    const stats = templateService.getTemplateStats();
    setTemplateStats(stats);
  };

  const handleCreateTemplate = () => {
    setEditingTemplate(null);
    setShowForm(true);
  };

  const handleEditTemplate = (template: PrescriptionTemplate) => {
    // Only allow editing custom templates or if user is admin
    if (template.isCustom || userRole === 'admin') {
      setEditingTemplate(template);
      setShowForm(true);
    }
  };

  const handleDeleteTemplate = (template: PrescriptionTemplate) => {
    if (template.isCustom && confirm(`Are you sure you want to delete "${template.name}"?`)) {
      templateService.deleteTemplate(template.id);
      loadTemplates();
      loadStats();
    }
  };

  const handleDuplicateTemplate = (template: PrescriptionTemplate) => {
    const duplicated = templateService.duplicateTemplate(
      template.id, 
      `${template.name} (Copy)`,
    );
    if (duplicated) {
      loadTemplates();
      loadStats();
    }
  };

  const handlePreviewTemplate = (template: PrescriptionTemplate) => {
    setPreviewTemplate(template);
  };

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesStyle = selectedStyle === 'all' || template.style === selectedStyle;
    
    return matchesSearch && matchesCategory && matchesStyle;
  });

  if (showForm) {
    return (
      <TemplateForm
        template={editingTemplate}
        onSave={(templateData) => {
          if (editingTemplate) {
            templateService.updateTemplate(editingTemplate.id, {
              ...templateData,
              createdBy: user?.id
            });
          } else {
            templateService.createTemplate({
              ...templateData,
              createdBy: user?.id
            });
          }
          setShowForm(false);
          setEditingTemplate(null);
          loadTemplates();
          loadStats();
        }}
        onCancel={() => {
          setShowForm(false);
          setEditingTemplate(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {userRole === 'admin' ? 'Template Management' : 'My Templates'}
          </h1>
          <p className="text-gray-600">
            {userRole === 'admin' 
              ? 'Manage all prescription templates in the system'
              : 'Manage your custom prescription templates'
            }
          </p>
        </div>
        <Button onClick={handleCreateTemplate}>
          <Plus className="mr-2 h-4 w-4" />
          Create Template
        </Button>
      </div>

      {/* Statistics */}
      {templateStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Templates</CardTitle>
              <Layout className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{templateStats.total}</div>
              <p className="text-xs text-muted-foreground">
                {templateStats.custom} custom, {templateStats.builtin} built-in
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pakistani Style</CardTitle>
              <Badge variant="default" className="text-xs">🇵🇰</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{templateStats.styles.pakistani}</div>
              <p className="text-xs text-muted-foreground">Local medical format</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">International</CardTitle>
              <Badge variant="secondary" className="text-xs">🌍</Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{templateStats.styles.international}</div>
              <p className="text-xs text-muted-foreground">Global medical format</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Categories</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{templateStats.categories.length}</div>
              <p className="text-xs text-muted-foreground">Medical specialties</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Templates</CardTitle>
          <CardDescription>Search and filter templates by category and style</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-wrap">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {getCategories().map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedStyle} onValueChange={(value: any) => setSelectedStyle(value)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by style" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Styles</SelectItem>
                <SelectItem value="pakistani">Pakistani Style</SelectItem>
                <SelectItem value="international">International Style</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Templates Table */}
      <Card>
        <CardHeader>
          <CardTitle>Templates</CardTitle>
          <CardDescription>
            {filteredTemplates.length} template{filteredTemplates.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Style</TableHead>
                  <TableHead>Medications</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTemplates.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      No templates found matching your criteria
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTemplates.map((template) => (
                    <TableRow key={template.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{template.name}</p>
                          <p className="text-sm text-gray-600 truncate max-w-xs">
                            {template.description}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{template.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={template.style === 'pakistani' ? 'default' : 'secondary'}>
                          {template.style === 'pakistani' ? '🇵🇰' : '🌍'} {template.style}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{template.medications.length} items</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={template.isCustom ? 'outline' : 'secondary'}>
                          {template.isCustom ? 'Custom' : 'Built-in'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{template.usageCount || 0} times</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePreviewTemplate(template)}
                            title="Preview template"
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          
                          {onSelectTemplate && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => onSelectTemplate(template)}
                              title="Use template"
                            >
                              <Layout className="h-3 w-3" />
                            </Button>
                          )}

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDuplicateTemplate(template)}
                            title="Duplicate template"
                          >
                            <Copy className="h-3 w-3" />
                          </Button>

                          {(template.isCustom || userRole === 'admin') && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditTemplate(template)}
                              title="Edit template"
                            >
                              <Edit3 className="h-3 w-3" />
                            </Button>
                          )}

                          {template.isCustom && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteTemplate(template)}
                              title="Delete template"
                            >
                              <Trash2 className="h-3 w-3 text-red-500" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Template Preview Modal */}
      {previewTemplate && (
        <TemplatePreview
          template={previewTemplate}
          isOpen={!!previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          onUseTemplate={onSelectTemplate ? () => {
            onSelectTemplate(previewTemplate);
            setPreviewTemplate(null);
          } : undefined}
        />
      )}
    </div>
  );
}

// Template Form Component
interface TemplateFormProps {
  template?: PrescriptionTemplate | null;
  onSave: (template: Omit<PrescriptionTemplate, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'>) => void;
  onCancel: () => void;
}

function TemplateForm({ template, onSave, onCancel }: TemplateFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    style: 'pakistani' as 'pakistani' | 'international',
    description: '',
    language: 'english' as 'english' | 'urdu',
    notes: ''
  });

  const [medications, setMedications] = useState([
    { name: '', genericName: '', dosage: '', frequency: '', duration: '', instructions: '' }
  ]);

  const [commonDiagnoses, setCommonDiagnoses] = useState(['']);

  useEffect(() => {
    if (template) {
      setFormData({
        name: template.name,
        category: template.category,
        style: template.style,
        description: template.description,
        language: template.language || 'english',
        notes: template.notes || ''
      });
      setMedications(template.medications.map(med => ({
        ...med,
        genericName: med.genericName || '',
        instructions: med.instructions || ''
      })));
      setCommonDiagnoses(template.commonDiagnoses.length > 0 ? template.commonDiagnoses : ['']);
    }
  }, [template]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const validMedications = medications.filter(med => med.name.trim());
    const validDiagnoses = commonDiagnoses.filter(diag => diag.trim());

    if (!formData.name.trim() || !formData.category.trim() || validMedications.length === 0) {
      alert('Please fill in all required fields and add at least one medication.');
      return;
    }

    onSave({
      ...formData,
      medications: validMedications,
      commonDiagnoses: validDiagnoses,
      isCustom: true
    });
  };

  const addMedication = () => {
    setMedications([...medications, { 
      name: '', genericName: '', dosage: '', frequency: '', duration: '', instructions: '' 
    }]);
  };

  const removeMedication = (index: number) => {
    if (medications.length > 1) {
      setMedications(medications.filter((_, i) => i !== index));
    }
  };

  const updateMedication = (index: number, field: string, value: string) => {
    const updated = medications.map((med, i) => 
      i === index ? { ...med, [field]: value } : med
    );
    setMedications(updated);
  };

  const addDiagnosis = () => {
    setCommonDiagnoses([...commonDiagnoses, '']);
  };

  const removeDiagnosis = (index: number) => {
    if (commonDiagnoses.length > 1) {
      setCommonDiagnoses(commonDiagnoses.filter((_, i) => i !== index));
    }
  };

  const updateDiagnosis = (index: number, value: string) => {
    const updated = commonDiagnoses.map((diag, i) => 
      i === index ? value : diag
    );
    setCommonDiagnoses(updated);
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>
          {template ? 'Edit Template' : 'Create New Template'}
        </CardTitle>
        <CardDescription>
          {template ? 'Update template information' : 'Create a custom prescription template'}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Template Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter template name"
                required
              />
            </div>

            <div>
              <Label htmlFor="category">Category *</Label>
              <Select 
                value={formData.category} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {getCategories().map(category => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="style">Style *</Label>
              <Select 
                value={formData.style} 
                onValueChange={(value: any) => setFormData(prev => ({ ...prev, style: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pakistani">🇵🇰 Pakistani Style</SelectItem>
                  <SelectItem value="international">🌍 International Style</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="language">Language</Label>
              <Select 
                value={formData.language} 
                onValueChange={(value: any) => setFormData(prev => ({ ...prev, language: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="english">English</SelectItem>
                  <SelectItem value="urdu">Urdu</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe when to use this template"
              required
            />
          </div>

          {/* Medications */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Label>Medications *</Label>
              <Button type="button" onClick={addMedication} size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Add Medication
              </Button>
            </div>
            
            <div className="space-y-4">
              {medications.map((medication, index) => (
                <Card key={index} className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium">Medication {index + 1}</h4>
                    {medications.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeMedication(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div>
                      <Label>Medicine Name *</Label>
                      <Input
                        value={medication.name}
                        onChange={(e) => updateMedication(index, 'name', e.target.value)}
                        placeholder="e.g., Panadol"
                        required
                      />
                    </div>

                    <div>
                      <Label>Generic Name</Label>
                      <Input
                        value={medication.genericName}
                        onChange={(e) => updateMedication(index, 'genericName', e.target.value)}
                        placeholder="e.g., Paracetamol"
                      />
                    </div>

                    <div>
                      <Label>Dosage *</Label>
                      <Input
                        value={medication.dosage}
                        onChange={(e) => updateMedication(index, 'dosage', e.target.value)}
                        placeholder="e.g., 500mg"
                        required
                      />
                    </div>

                    <div>
                      <Label>Frequency *</Label>
                      <Input
                        value={medication.frequency}
                        onChange={(e) => updateMedication(index, 'frequency', e.target.value)}
                        placeholder="e.g., 3 times daily"
                        required
                      />
                    </div>

                    <div>
                      <Label>Duration *</Label>
                      <Input
                        value={medication.duration}
                        onChange={(e) => updateMedication(index, 'duration', e.target.value)}
                        placeholder="e.g., 5 days"
                        required
                      />
                    </div>

                    <div>
                      <Label>Instructions</Label>
                      <Input
                        value={medication.instructions}
                        onChange={(e) => updateMedication(index, 'instructions', e.target.value)}
                        placeholder="e.g., After meals"
                      />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Common Diagnoses */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Label>Common Diagnoses</Label>
              <Button type="button" onClick={addDiagnosis} size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Add Diagnosis
              </Button>
            </div>
            
            <div className="space-y-2">
              {commonDiagnoses.map((diagnosis, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    value={diagnosis}
                    onChange={(e) => updateDiagnosis(index, e.target.value)}
                    placeholder="Enter common diagnosis"
                    className="flex-1"
                  />
                  {commonDiagnoses.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeDiagnosis(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Any additional instructions or warnings"
              rows={3}
            />
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">
              {template ? 'Update Template' : 'Create Template'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
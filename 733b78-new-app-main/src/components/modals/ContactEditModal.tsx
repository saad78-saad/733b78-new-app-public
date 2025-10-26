import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Edit3 } from 'lucide-react';
import { type ContactField } from '@/lib/clinic-data';

interface ContactEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  contactFields: ContactField[];
  onSave: (fields: ContactField[]) => void;
}

export function ContactEditModal({ isOpen, onClose, contactFields, onSave }: ContactEditModalProps) {
  const [fields, setFields] = useState<ContactField[]>(contactFields);
  const [editingField, setEditingField] = useState<ContactField | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newField, setNewField] = useState({
    label: '',
    value: '',
    type: 'text' as 'text' | 'email' | 'phone' | 'address'
  });

  const handleAddField = () => {
    if (!newField.label.trim() || !newField.value.trim()) {
      alert('Please fill in all fields');
      return;
    }

    const field: ContactField = {
      id: Date.now().toString(),
      label: newField.label,
      value: newField.value,
      type: newField.type
    };

    setFields(prev => [...prev, field]);
    setNewField({ label: '', value: '', type: 'text' });
    setShowAddForm(false);
  };

  const handleUpdateField = (id: string, updates: Partial<ContactField>) => {
    setFields(prev => prev.map(field => 
      field.id === id ? { ...field, ...updates } : field
    ));
    setEditingField(null);
  };

  const handleDeleteField = (id: string) => {
    if (confirm('Are you sure you want to delete this contact field?')) {
      setFields(prev => prev.filter(field => field.id !== id));
    }
  };

  const handleSave = () => {
    onSave(fields);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Contact Information</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Existing Fields */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Contact Fields</h3>
              <Button
                onClick={() => setShowAddForm(true)}
                size="sm"
                className="flex items-center"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Field
              </Button>
            </div>

            {fields.map((field) => (
              <div key={field.id} className="border rounded-lg p-4">
                {editingField?.id === field.id ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <Label>Label</Label>
                        <Input
                          value={editingField.label}
                          onChange={(e) => setEditingField(prev => prev ? { ...prev, label: e.target.value } : null)}
                          placeholder="Field label"
                        />
                      </div>
                      <div>
                        <Label>Type</Label>
                        <Select 
                          value={editingField.type} 
                          onValueChange={(value: 'text' | 'email' | 'phone' | 'address') => 
                            setEditingField(prev => prev ? { ...prev, type: value } : null)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="text">Text</SelectItem>
                            <SelectItem value="email">Email</SelectItem>
                            <SelectItem value="phone">Phone</SelectItem>
                            <SelectItem value="address">Address</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label>Value</Label>
                      <Input
                        value={editingField.value}
                        onChange={(e) => setEditingField(prev => prev ? { ...prev, value: e.target.value } : null)}
                        placeholder="Field value"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleUpdateField(field.id, editingField)}
                      >
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingField(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{field.label}</p>
                      <p className="text-sm text-gray-600">{field.value}</p>
                      <p className="text-xs text-gray-500 capitalize">{field.type}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingField(field)}
                      >
                        <Edit3 className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteField(field.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Add New Field Form */}
          {showAddForm && (
            <div className="border rounded-lg p-4 bg-gray-50">
              <h4 className="font-medium mb-3">Add New Contact Field</h4>
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label>Label</Label>
                    <Input
                      value={newField.label}
                      onChange={(e) => setNewField(prev => ({ ...prev, label: e.target.value }))}
                      placeholder="e.g., Phone, Email, Address"
                    />
                  </div>
                  <div>
                    <Label>Type</Label>
                    <Select 
                      value={newField.type} 
                      onValueChange={(value: 'text' | 'email' | 'phone' | 'address') => 
                        setNewField(prev => ({ ...prev, type: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Text</SelectItem>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="phone">Phone</SelectItem>
                        <SelectItem value="address">Address</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label>Value</Label>
                  <Input
                    value={newField.value}
                    onChange={(e) => setNewField(prev => ({ ...prev, value: e.target.value }))}
                    placeholder="Enter the contact information"
                  />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleAddField}>
                    Add Field
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setShowAddForm(false);
                      setNewField({ label: '', value: '', type: 'text' });
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
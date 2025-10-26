import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  EyeOff,
  Calendar,
  Clock,
  Target,
  Image as ImageIcon,
  Video,
  Type,
  Settings,
  X,
  Save
} from 'lucide-react';

interface PopupContent {
  type: 'text' | 'image' | 'video' | 'html';
  value: string;
  style?: {
    fontSize?: string;
    color?: string;
    textAlign?: 'left' | 'center' | 'right';
    fontWeight?: 'normal' | 'bold';
  };
}

interface PopupConfig {
  id: string;
  title: string;
  content: PopupContent[];
  position: 'center' | 'top' | 'bottom' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  size: 'small' | 'medium' | 'large' | 'fullscreen';
  trigger: 'immediate' | 'delay' | 'scroll' | 'exit' | 'click';
  triggerValue?: string; // delay time, scroll percentage, element selector
  schedule?: {
    startDate?: string;
    endDate?: string;
    startTime?: string;
    endTime?: string;
    days?: string[]; // ['monday', 'tuesday', etc.]
  };
  display: {
    showOnce?: boolean;
    showOncePerSession?: boolean;
    showOncePerDay?: boolean;
    maxDisplays?: number;
  };
  style: {
    backgroundColor?: string;
    borderColor?: string;
    borderRadius?: string;
    padding?: string;
    overlay?: boolean;
    overlayColor?: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PopupManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PopupManager({ isOpen, onClose }: PopupManagerProps) {
  const [popups, setPopups] = useState<PopupConfig[]>([]);
  const [editingPopup, setEditingPopup] = useState<PopupConfig | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [previewPopup, setPreviewPopup] = useState<PopupConfig | null>(null);

  const [formData, setFormData] = useState<Partial<PopupConfig>>({
    title: '',
    content: [{ type: 'text', value: '', style: {} }],
    position: 'center',
    size: 'medium',
    trigger: 'immediate',
    schedule: {},
    display: {
      showOnce: false,
      showOncePerSession: false,
      showOncePerDay: false
    },
    style: {
      backgroundColor: '#ffffff',
      borderColor: '#e5e7eb',
      borderRadius: '8px',
      padding: '24px',
      overlay: true,
      overlayColor: 'rgba(0, 0, 0, 0.5)'
    },
    isActive: true
  });

  useEffect(() => {
    if (isOpen) {
      loadPopups();
    }
  }, [isOpen]);

  const loadPopups = () => {
    const savedPopups = localStorage.getItem('clinic_popups');
    if (savedPopups) {
      setPopups(JSON.parse(savedPopups));
    }
  };

  const savePopups = (newPopups: PopupConfig[]) => {
    setPopups(newPopups);
    localStorage.setItem('clinic_popups', JSON.stringify(newPopups));
    
    // Dispatch event for immediate UI update
    window.dispatchEvent(new CustomEvent('popupsUpdated'));
  };

  const handleSavePopup = () => {
    const popupData: PopupConfig = {
      id: editingPopup?.id || Date.now().toString(),
      title: formData.title || 'Untitled Popup',
      content: formData.content || [{ type: 'text', value: '', style: {} }],
      position: formData.position || 'center',
      size: formData.size || 'medium',
      trigger: formData.trigger || 'immediate',
      triggerValue: formData.triggerValue,
      schedule: formData.schedule || {},
      display: formData.display || {},
      style: formData.style || {},
      isActive: formData.isActive !== false,
      createdAt: editingPopup?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    let newPopups;
    if (editingPopup) {
      newPopups = popups.map(p => p.id === editingPopup.id ? popupData : p);
    } else {
      newPopups = [...popups, popupData];
    }

    savePopups(newPopups);
    resetForm();
  };

  const handleEditPopup = (popup: PopupConfig) => {
    setEditingPopup(popup);
    setFormData(popup);
    setShowForm(true);
  };

  const handleDeletePopup = (popupId: string) => {
    if (confirm('Are you sure you want to delete this popup?')) {
      const newPopups = popups.filter(p => p.id !== popupId);
      savePopups(newPopups);
    }
  };

  const handleToggleActive = (popupId: string) => {
    const newPopups = popups.map(p => 
      p.id === popupId ? { ...p, isActive: !p.isActive, updatedAt: new Date().toISOString() } : p
    );
    savePopups(newPopups);
  };

  const resetForm = () => {
    setEditingPopup(null);
    setShowForm(false);
    setFormData({
      title: '',
      content: [{ type: 'text', value: '', style: {} }],
      position: 'center',
      size: 'medium',
      trigger: 'immediate',
      schedule: {},
      display: {
        showOnce: false,
        showOncePerSession: false,
        showOncePerDay: false
      },
      style: {
        backgroundColor: '#ffffff',
        borderColor: '#e5e7eb',
        borderRadius: '8px',
        padding: '24px',
        overlay: true,
        overlayColor: 'rgba(0, 0, 0, 0.5)'
      },
      isActive: true
    });
  };

  const addContentBlock = () => {
    setFormData(prev => ({
      ...prev,
      content: [...(prev.content || []), { type: 'text', value: '', style: {} }]
    }));
  };

  const updateContentBlock = (index: number, updates: Partial<PopupContent>) => {
    setFormData(prev => ({
      ...prev,
      content: prev.content?.map((block, i) => 
        i === index ? { ...block, ...updates } : block
      ) || []
    }));
  };

  const removeContentBlock = (index: number) => {
    setFormData(prev => ({
      ...prev,
      content: prev.content?.filter((_, i) => i !== index) || []
    }));
  };

  const handleFileUpload = async (file: File, index: number) => {
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        const type = file.type.startsWith('video/') ? 'video' : 'image';
        updateContentBlock(index, { type, value: result });
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload file. Please try again.');
    }
  };

  const getPopupSizeClass = (size: string) => {
    switch (size) {
      case 'small': return 'max-w-sm';
      case 'medium': return 'max-w-md';
      case 'large': return 'max-w-2xl';
      case 'fullscreen': return 'max-w-full h-full';
      default: return 'max-w-md';
    }
  };

  const getPopupPositionClass = (position: string) => {
    switch (position) {
      case 'center': return 'items-center justify-center';
      case 'top': return 'items-start justify-center pt-8';
      case 'bottom': return 'items-end justify-center pb-8';
      case 'top-left': return 'items-start justify-start p-8';
      case 'top-right': return 'items-start justify-end p-8';
      case 'bottom-left': return 'items-end justify-start p-8';
      case 'bottom-right': return 'items-end justify-end p-8';
      default: return 'items-center justify-center';
    }
  };

  const renderContentPreview = (content: PopupContent[]) => {
    return content.map((block, index) => {
      switch (block.type) {
        case 'text':
          return (
            <div
              key={index}
              style={block.style}
              className="mb-2"
            >
              {block.value}
            </div>
          );
        case 'image':
          return (
            <img
              key={index}
              src={block.value}
              alt="Popup content"
              className="max-w-full h-auto mb-2 rounded"
            />
          );
        case 'video':
          return (
            <video
              key={index}
              src={block.value}
              controls
              className="max-w-full h-auto mb-2 rounded"
            />
          );
        case 'html':
          return (
            <div
              key={index}
              dangerouslySetInnerHTML={{ __html: block.value }}
              className="mb-2"
            />
          );
        default:
          return null;
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Popup Manager</CardTitle>
            <div className="flex items-center gap-2">
              {!showForm && (
                <Button onClick={() => setShowForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Popup
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {showForm ? (
            /* Popup Form */
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  {editingPopup ? 'Edit Popup' : 'Create New Popup'}
                </h3>
                <Button variant="outline" onClick={resetForm}>
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              </div>

              <Tabs defaultValue="content" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="content">Content</TabsTrigger>
                  <TabsTrigger value="display">Display</TabsTrigger>
                  <TabsTrigger value="trigger">Trigger</TabsTrigger>
                  <TabsTrigger value="schedule">Schedule</TabsTrigger>
                </TabsList>

                <TabsContent value="content" className="space-y-4">
                  <div>
                    <Label>Popup Title</Label>
                    <Input
                      value={formData.title || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Enter popup title"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label>Content Blocks</Label>
                      <Button size="sm" onClick={addContentBlock}>
                        <Plus className="h-4 w-4 mr-1" />
                        Add Block
                      </Button>
                    </div>
                    
                    <div className="space-y-4">
                      {formData.content?.map((block, index) => (
                        <Card key={index} className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <select
                              value={block.type}
                              onChange={(e) => updateContentBlock(index, { type: e.target.value as any })}
                              className="border rounded px-3 py-1"
                            >
                              <option value="text">Text</option>
                              <option value="image">Image</option>
                              <option value="video">Video</option>
                              <option value="html">HTML</option>
                            </select>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => removeContentBlock(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>

                          {block.type === 'text' && (
                            <div className="space-y-3">
                              <Textarea
                                value={block.value}
                                onChange={(e) => updateContentBlock(index, { value: e.target.value })}
                                placeholder="Enter text content"
                                rows={3}
                              />
                              <div className="grid grid-cols-3 gap-2">
                                <Input
                                  type="color"
                                  value={block.style?.color || '#000000'}
                                  onChange={(e) => updateContentBlock(index, { 
                                    style: { ...block.style, color: e.target.value }
                                  })}
                                  title="Text Color"
                                />
                                <select
                                  value={block.style?.fontSize || '16px'}
                                  onChange={(e) => updateContentBlock(index, { 
                                    style: { ...block.style, fontSize: e.target.value }
                                  })}
                                  className="border rounded px-2 py-1"
                                >
                                  <option value="12px">12px</option>
                                  <option value="14px">14px</option>
                                  <option value="16px">16px</option>
                                  <option value="18px">18px</option>
                                  <option value="20px">20px</option>
                                  <option value="24px">24px</option>
                                  <option value="32px">32px</option>
                                </select>
                                <select
                                  value={block.style?.textAlign || 'left'}
                                  onChange={(e) => updateContentBlock(index, { 
                                    style: { ...block.style, textAlign: e.target.value as any }
                                  })}
                                  className="border rounded px-2 py-1"
                                >
                                  <option value="left">Left</option>
                                  <option value="center">Center</option>
                                  <option value="right">Right</option>
                                </select>
                              </div>
                            </div>
                          )}

                          {(block.type === 'image' || block.type === 'video') && (
                            <div>
                              <input
                                type="file"
                                accept={block.type === 'image' ? 'image/*' : 'video/*'}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleFileUpload(file, index);
                                }}
                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                              />
                              {block.value && (
                                <div className="mt-2">
                                  {block.type === 'image' ? (
                                    <img src={block.value} alt="Preview" className="max-w-full h-32 object-cover rounded" />
                                  ) : (
                                    <video src={block.value} className="max-w-full h-32 object-cover rounded" controls />
                                  )}
                                </div>
                              )}
                            </div>
                          )}

                          {block.type === 'html' && (
                            <Textarea
                              value={block.value}
                              onChange={(e) => updateContentBlock(index, { value: e.target.value })}
                              placeholder="Enter HTML content"
                              rows={4}
                            />
                          )}
                        </Card>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="display" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Position</Label>
                      <select
                        value={formData.position}
                        onChange={(e) => setFormData(prev => ({ ...prev, position: e.target.value as any }))}
                        className="w-full border rounded px-3 py-2 mt-1"
                      >
                        <option value="center">Center</option>
                        <option value="top">Top</option>
                        <option value="bottom">Bottom</option>
                        <option value="top-left">Top Left</option>
                        <option value="top-right">Top Right</option>
                        <option value="bottom-left">Bottom Left</option>
                        <option value="bottom-right">Bottom Right</option>
                      </select>
                    </div>
                    <div>
                      <Label>Size</Label>
                      <select
                        value={formData.size}
                        onChange={(e) => setFormData(prev => ({ ...prev, size: e.target.value as any }))}
                        className="w-full border rounded px-3 py-2 mt-1"
                      >
                        <option value="small">Small</option>
                        <option value="medium">Medium</option>
                        <option value="large">Large</option>
                        <option value="fullscreen">Fullscreen</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Background Color</Label>
                      <Input
                        type="color"
                        value={formData.style?.backgroundColor || '#ffffff'}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          style: { ...prev.style, backgroundColor: e.target.value }
                        }))}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Border Color</Label>
                      <Input
                        type="color"
                        value={formData.style?.borderColor || '#e5e7eb'}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          style: { ...prev.style, borderColor: e.target.value }
                        }))}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.style?.overlay}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          style: { ...prev.style, overlay: e.target.checked }
                        }))}
                      />
                      <span>Show overlay background</span>
                    </label>
                    
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.display?.showOnce}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          display: { ...prev.display, showOnce: e.target.checked }
                        }))}
                      />
                      <span>Show only once per user</span>
                    </label>
                    
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.display?.showOncePerSession}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          display: { ...prev.display, showOncePerSession: e.target.checked }
                        }))}
                      />
                      <span>Show once per session</span>
                    </label>
                    
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.display?.showOncePerDay}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          display: { ...prev.display, showOncePerDay: e.target.checked }
                        }))}
                      />
                      <span>Show once per day</span>
                    </label>
                  </div>
                </TabsContent>

                <TabsContent value="trigger" className="space-y-4">
                  <div>
                    <Label>Trigger Type</Label>
                    <select
                      value={formData.trigger}
                      onChange={(e) => setFormData(prev => ({ ...prev, trigger: e.target.value as any }))}
                      className="w-full border rounded px-3 py-2 mt-1"
                    >
                      <option value="immediate">Immediate</option>
                      <option value="delay">After Delay</option>
                      <option value="scroll">On Scroll</option>
                      <option value="exit">Exit Intent</option>
                      <option value="click">On Click</option>
                    </select>
                  </div>

                  {formData.trigger === 'delay' && (
                    <div>
                      <Label>Delay (seconds)</Label>
                      <Input
                        type="number"
                        value={formData.triggerValue || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, triggerValue: e.target.value }))}
                        placeholder="5"
                        className="mt-1"
                      />
                    </div>
                  )}

                  {formData.trigger === 'scroll' && (
                    <div>
                      <Label>Scroll Percentage (%)</Label>
                      <Input
                        type="number"
                        value={formData.triggerValue || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, triggerValue: e.target.value }))}
                        placeholder="50"
                        min="0"
                        max="100"
                        className="mt-1"
                      />
                    </div>
                  )}

                  {formData.trigger === 'click' && (
                    <div>
                      <Label>Element Selector</Label>
                      <Input
                        value={formData.triggerValue || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, triggerValue: e.target.value }))}
                        placeholder="#button-id or .button-class"
                        className="mt-1"
                      />
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="schedule" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Start Date</Label>
                      <Input
                        type="date"
                        value={formData.schedule?.startDate || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          schedule: { ...prev.schedule, startDate: e.target.value }
                        }))}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>End Date</Label>
                      <Input
                        type="date"
                        value={formData.schedule?.endDate || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          schedule: { ...prev.schedule, endDate: e.target.value }
                        }))}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Start Time</Label>
                      <Input
                        type="time"
                        value={formData.schedule?.startTime || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          schedule: { ...prev.schedule, startTime: e.target.value }
                        }))}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>End Time</Label>
                      <Input
                        type="time"
                        value={formData.schedule?.endTime || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          schedule: { ...prev.schedule, endTime: e.target.value }
                        }))}
                        className="mt-1"
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex justify-between items-center pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setPreviewPopup(formData as PopupConfig)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                  <Button onClick={handleSavePopup}>
                    <Save className="h-4 w-4 mr-2" />
                    Save Popup
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            /* Popup List */
            <div className="space-y-4">
              {popups.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No popups created</h3>
                  <p className="text-sm mb-4">Create your first popup to engage with visitors</p>
                  <Button onClick={() => setShowForm(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Popup
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {popups.map((popup) => (
                    <Card key={popup.id} className="group">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg truncate">{popup.title}</CardTitle>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleToggleActive(popup.id)}
                              className="p-1"
                            >
                              {popup.isActive ? (
                                <Eye className="h-4 w-4 text-green-600" />
                              ) : (
                                <EyeOff className="h-4 w-4 text-gray-400" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditPopup(popup)}
                              className="p-1"
                            >
                              <Edit3 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeletePopup(popup.id)}
                              className="p-1"
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Target className="h-4 w-4" />
                            <span className="capitalize">{popup.trigger}</span>
                            {popup.triggerValue && (
                              <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                                {popup.triggerValue}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <Settings className="h-4 w-4" />
                            <span className="capitalize">{popup.position} • {popup.size}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {popup.schedule?.startDate ? 
                                `${popup.schedule.startDate} - ${popup.schedule.endDate || 'ongoing'}` : 
                                'Always active'
                              }
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Type className="h-4 w-4" />
                            <span>{popup.content.length} content block{popup.content.length !== 1 ? 's' : ''}</span>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPreviewPopup(popup)}
                          className="w-full mt-3"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Preview
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preview Modal */}
      {previewPopup && (
        <div 
          className={`fixed inset-0 z-[60] flex ${getPopupPositionClass(previewPopup.position)}`}
          style={{ 
            backgroundColor: previewPopup.style.overlay ? previewPopup.style.overlayColor : 'transparent' 
          }}
        >
          <div 
            className={`${getPopupSizeClass(previewPopup.size)} mx-4 rounded-lg border shadow-lg`}
            style={{
              backgroundColor: previewPopup.style.backgroundColor,
              borderColor: previewPopup.style.borderColor,
              borderRadius: previewPopup.style.borderRadius,
              padding: previewPopup.style.padding
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{previewPopup.title}</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPreviewPopup(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div>
              {renderContentPreview(previewPopup.content)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
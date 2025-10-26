import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Package, 
  AlertTriangle, 
  TrendingDown, 
  TrendingUp,
  Search,
  Plus,
  Edit3,
  Trash2,
  Download,
  Upload,
  Pill,
  Syringe,
  Stethoscope,
  Bandage,
  Activity,
  Calendar,
  DollarSign
} from 'lucide-react';

interface InventoryItem {
  id: string;
  name: string;
  category: 'medication' | 'equipment' | 'supplies' | 'consumables';
  description?: string;
  currentStock: number;
  minimumStock: number;
  maximumStock: number;
  unit: string;
  costPerUnit: number;
  supplier?: string;
  expiryDate?: string;
  batchNumber?: string;
  location?: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'expired';
  lastUpdated: string;
  createdAt: string;
}

interface StockTransaction {
  id: string;
  itemId: string;
  itemName: string;
  type: 'purchase' | 'usage' | 'adjustment' | 'expired' | 'returned';
  quantity: number;
  previousStock: number;
  newStock: number;
  cost?: number;
  reason?: string;
  performedBy: string;
  date: string;
}

export function InventoryManagement() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [formData, setFormData] = useState({
    name: '',
    category: 'medication' as 'medication' | 'equipment' | 'supplies' | 'consumables',
    description: '',
    currentStock: 0,
    minimumStock: 0,
    maximumStock: 0,
    unit: '',
    costPerUnit: 0,
    supplier: '',
    expiryDate: '',
    batchNumber: '',
    location: ''
  });

  const [transactionData, setTransactionData] = useState({
    itemId: '',
    type: 'purchase' as 'purchase' | 'usage' | 'adjustment' | 'expired' | 'returned',
    quantity: 0,
    cost: 0,
    reason: '',
    performedBy: ''
  });

  useEffect(() => {
    loadInventory();
    loadTransactions();
  }, []);

  const loadInventory = () => {
    try {
      const stored = localStorage.getItem('clinic_inventory');
      const items: InventoryItem[] = stored ? JSON.parse(stored) : [];
      
      // Update status based on stock levels and expiry
      const updatedItems = items.map(item => {
        let status: InventoryItem['status'] = 'in-stock';
        
        if (item.expiryDate && new Date(item.expiryDate) < new Date()) {
          status = 'expired';
        } else if (item.currentStock === 0) {
          status = 'out-of-stock';
        } else if (item.currentStock <= item.minimumStock) {
          status = 'low-stock';
        }
        
        return { ...item, status };
      });
      
      setInventory(updatedItems);
      
      // Save updated statuses
      if (JSON.stringify(items) !== JSON.stringify(updatedItems)) {
        localStorage.setItem('clinic_inventory', JSON.stringify(updatedItems));
      }
    } catch (error) {
      console.error('Error loading inventory:', error);
      setInventory([]);
    }
  };

  const loadTransactions = () => {
    try {
      const stored = localStorage.getItem('clinic_inventory_transactions');
      const allTransactions: StockTransaction[] = stored ? JSON.parse(stored) : [];
      setTransactions(allTransactions);
    } catch (error) {
      console.error('Error loading transactions:', error);
      setTransactions([]);
    }
  };

  const saveInventory = (items: InventoryItem[]) => {
    try {
      localStorage.setItem('clinic_inventory', JSON.stringify(items));
      setInventory(items);
      
      // Dispatch event for real-time updates
      window.dispatchEvent(new CustomEvent('inventoryUpdated'));
    } catch (error) {
      console.error('Error saving inventory:', error);
    }
  };

  const saveTransactions = (newTransactions: StockTransaction[]) => {
    try {
      localStorage.setItem('clinic_inventory_transactions', JSON.stringify(newTransactions));
      setTransactions(newTransactions);
    } catch (error) {
      console.error('Error saving transactions:', error);
    }
  };

  const addOrUpdateItem = () => {
    if (!formData.name || !formData.unit || formData.costPerUnit < 0) {
      alert('Please fill in all required fields with valid values');
      return;
    }

    const now = new Date().toISOString();
    
    if (editingItem) {
      // Update existing item
      const updatedItems = inventory.map(item => {
        if (item.id === editingItem.id) {
          return {
            ...item,
            ...formData,
            lastUpdated: now
          };
        }
        return item;
      });
      
      saveInventory(updatedItems);
      showNotification('Item updated successfully', 'success');
    } else {
      // Add new item
      const newItem: InventoryItem = {
        id: Date.now().toString(),
        ...formData,
        status: 'in-stock',
        lastUpdated: now,
        createdAt: now
      };
      
      saveInventory([...inventory, newItem]);
      showNotification('Item added successfully', 'success');
    }
    
    resetForm();
  };

  const deleteItem = (itemId: string) => {
    const item = inventory.find(i => i.id === itemId);
    if (confirm(`Are you sure you want to delete "${item?.name}"? This action cannot be undone.`)) {
      const updatedItems = inventory.filter(item => item.id !== itemId);
      saveInventory(updatedItems);
      
      // Also remove related transactions
      const updatedTransactions = transactions.filter(t => t.itemId !== itemId);
      saveTransactions(updatedTransactions);
      
      showNotification('Item deleted successfully', 'success');
    }
  };

  const addTransaction = () => {
    if (!transactionData.itemId || transactionData.quantity === 0) {
      alert('Please select an item and enter a valid quantity');
      return;
    }

    const item = inventory.find(i => i.id === transactionData.itemId);
    if (!item) return;

    const previousStock = item.currentStock;
    let newStock = previousStock;

    // Calculate new stock based on transaction type
    switch (transactionData.type) {
      case 'purchase':
      case 'returned':
        newStock = previousStock + Math.abs(transactionData.quantity);
        break;
      case 'usage':
      case 'expired':
        newStock = Math.max(0, previousStock - Math.abs(transactionData.quantity));
        break;
      case 'adjustment':
        newStock = transactionData.quantity;
        break;
    }

    // Create transaction record
    const transaction: StockTransaction = {
      id: Date.now().toString(),
      itemId: transactionData.itemId,
      itemName: item.name,
      type: transactionData.type,
      quantity: transactionData.quantity,
      previousStock,
      newStock,
      cost: transactionData.cost || undefined,
      reason: transactionData.reason || undefined,
      performedBy: transactionData.performedBy,
      date: new Date().toISOString()
    };

    // Update item stock
    const updatedItems = inventory.map(i => {
      if (i.id === transactionData.itemId) {
        return {
          ...i,
          currentStock: newStock,
          lastUpdated: new Date().toISOString()
        };
      }
      return i;
    });

    saveInventory(updatedItems);
    saveTransactions([...transactions, transaction]);
    
    resetTransactionForm();
    showNotification('Transaction recorded successfully', 'success');
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'medication',
      description: '',
      currentStock: 0,
      minimumStock: 0,
      maximumStock: 0,
      unit: '',
      costPerUnit: 0,
      supplier: '',
      expiryDate: '',
      batchNumber: '',
      location: ''
    });
    setEditingItem(null);
    setShowForm(false);
  };

  const resetTransactionForm = () => {
    setTransactionData({
      itemId: '',
      type: 'purchase',
      quantity: 0,
      cost: 0,
      reason: '',
      performedBy: ''
    });
    setShowTransactionForm(false);
  };

  const showNotification = (message: string, type: 'success' | 'info' | 'warning' | 'error') => {
    const colors = {
      success: 'bg-green-500',
      info: 'bg-blue-500',
      warning: 'bg-yellow-500',
      error: 'bg-red-500'
    };
    
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 ${colors[type]} text-white px-4 py-2 rounded-lg shadow-lg z-50`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 3000);
  };

  const exportInventory = () => {
    const exportData = {
      inventory: inventory.map(item => ({
        name: item.name,
        category: item.category,
        currentStock: item.currentStock,
        minimumStock: item.minimumStock,
        unit: item.unit,
        costPerUnit: item.costPerUnit,
        status: item.status,
        supplier: item.supplier,
        expiryDate: item.expiryDate,
        location: item.location
      })),
      summary: {
        totalItems: inventory.length,
        lowStockItems: inventory.filter(i => i.status === 'low-stock').length,
        outOfStockItems: inventory.filter(i => i.status === 'out-of-stock').length,
        expiredItems: inventory.filter(i => i.status === 'expired').length,
        totalValue: inventory.reduce((sum, item) => sum + (item.currentStock * item.costPerUnit), 0)
      },
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (item.supplier && item.supplier.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'medication': return <Pill className="h-4 w-4" />;
      case 'equipment': return <Stethoscope className="h-4 w-4" />;
      case 'supplies': return <Package className="h-4 w-4" />;
      case 'consumables': return <Bandage className="h-4 w-4" />;
      default: return <Package className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in-stock': return 'bg-green-100 text-green-800';
      case 'low-stock': return 'bg-yellow-100 text-yellow-800';
      case 'out-of-stock': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'in-stock': return <Activity className="h-4 w-4 text-green-600" />;
      case 'low-stock': return <TrendingDown className="h-4 w-4 text-yellow-600" />;
      case 'out-of-stock': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'expired': return <AlertTriangle className="h-4 w-4 text-gray-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  // Statistics
  const totalItems = inventory.length;
  const lowStockItems = inventory.filter(i => i.status === 'low-stock').length;
  const outOfStockItems = inventory.filter(i => i.status === 'out-of-stock').length;
  const expiredItems = inventory.filter(i => i.status === 'expired').length;
  const totalValue = inventory.reduce((sum, item) => sum + (item.currentStock * item.costPerUnit), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Inventory Management</h2>
          <p className="text-gray-600">Track medical supplies, equipment, and medications</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportInventory}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button onClick={() => setShowTransactionForm(true)}>
            <TrendingUp className="mr-2 h-4 w-4" />
            Record Transaction
          </Button>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Item
          </Button>
        </div>
      </div>

      {/* Statistics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{totalItems}</div>
            <p className="text-xs text-muted-foreground">In inventory</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <TrendingDown className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{lowStockItems}</div>
            <p className="text-xs text-muted-foreground">Need reorder</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{outOfStockItems}</div>
            <p className="text-xs text-muted-foreground">Urgent reorder</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expired</CardTitle>
            <Calendar className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">{expiredItems}</div>
            <p className="text-xs text-muted-foreground">Need disposal</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">${totalValue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Inventory worth</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name, description, or supplier..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border rounded px-3 py-2"
              >
                <option value="all">All Categories</option>
                <option value="medication">Medication</option>
                <option value="equipment">Equipment</option>
                <option value="supplies">Supplies</option>
                <option value="consumables">Consumables</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border rounded px-3 py-2"
              >
                <option value="all">All Status</option>
                <option value="in-stock">In Stock</option>
                <option value="low-stock">Low Stock</option>
                <option value="out-of-stock">Out of Stock</option>
                <option value="expired">Expired</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inventory List */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory Items</CardTitle>
          <CardDescription>
            Manage your clinic's inventory and stock levels
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredInventory.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {inventory.length === 0 ? 'No inventory items found.' : 'No items match your search criteria.'}
              </div>
            ) : (
              filteredInventory.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-sm transition-shadow">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      {getCategoryIcon(item.category)}
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-gray-600">
                          {item.description && <span>{item.description} • </span>}
                          {item.supplier && <span>Supplier: {item.supplier}</span>}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(item.status)}>
                        {getStatusIcon(item.status)}
                        <span className="ml-1 capitalize">{item.status.replace('-', ' ')}</span>
                      </Badge>
                      
                      <Badge variant="outline" className="capitalize">
                        {item.category}
                      </Badge>
                    </div>
                    
                    <div className="text-sm text-gray-600">
                      <div className="flex items-center gap-4">
                        <span>Stock: <strong>{item.currentStock} {item.unit}</strong></span>
                        <span>Min: {item.minimumStock}</span>
                        <span>Cost: ${item.costPerUnit}/{item.unit}</span>
                        {item.expiryDate && (
                          <span>Expires: {new Date(item.expiryDate).toLocaleDateString()}</span>
                        )}
                      </div>
                      {item.location && (
                        <div className="text-xs text-gray-500 mt-1">
                          Location: {item.location}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingItem(item);
                        setFormData({
                          name: item.name,
                          category: item.category,
                          description: item.description || '',
                          currentStock: item.currentStock,
                          minimumStock: item.minimumStock,
                          maximumStock: item.maximumStock,
                          unit: item.unit,
                          costPerUnit: item.costPerUnit,
                          supplier: item.supplier || '',
                          expiryDate: item.expiryDate || '',
                          batchNumber: item.batchNumber || '',
                          location: item.location || ''
                        });
                        setShowForm(true);
                      }}
                    >
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteItem(item.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Item Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>{editingItem ? 'Edit Item' : 'Add New Item'}</CardTitle>
              <CardDescription>
                {editingItem ? 'Update item information' : 'Add a new item to inventory'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Item Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter item name"
                  />
                </div>

                <div>
                  <Label>Category</Label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
                    className="w-full border rounded px-3 py-2"
                  >
                    <option value="medication">Medication</option>
                    <option value="equipment">Equipment</option>
                    <option value="supplies">Supplies</option>
                    <option value="consumables">Consumables</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter item description"
                    rows={2}
                  />
                </div>

                <div>
                  <Label>Current Stock *</Label>
                  <Input
                    type="number"
                    value={formData.currentStock}
                    onChange={(e) => setFormData(prev => ({ ...prev, currentStock: parseInt(e.target.value) || 0 }))}
                    min="0"
                  />
                </div>

                <div>
                  <Label>Unit *</Label>
                  <Input
                    value={formData.unit}
                    onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                    placeholder="e.g., pieces, bottles, boxes"
                  />
                </div>

                <div>
                  <Label>Minimum Stock</Label>
                  <Input
                    type="number"
                    value={formData.minimumStock}
                    onChange={(e) => setFormData(prev => ({ ...prev, minimumStock: parseInt(e.target.value) || 0 }))}
                    min="0"
                  />
                </div>

                <div>
                  <Label>Maximum Stock</Label>
                  <Input
                    type="number"
                    value={formData.maximumStock}
                    onChange={(e) => setFormData(prev => ({ ...prev, maximumStock: parseInt(e.target.value) || 0 }))}
                    min="0"
                  />
                </div>

                <div>
                  <Label>Cost per Unit *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.costPerUnit}
                    onChange={(e) => setFormData(prev => ({ ...prev, costPerUnit: parseFloat(e.target.value) || 0 }))}
                    min="0"
                  />
                </div>

                <div>
                  <Label>Supplier</Label>
                  <Input
                    value={formData.supplier}
                    onChange={(e) => setFormData(prev => ({ ...prev, supplier: e.target.value }))}
                    placeholder="Enter supplier name"
                  />
                </div>

                <div>
                  <Label>Expiry Date</Label>
                  <Input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, expiryDate: e.target.value }))}
                  />
                </div>

                <div>
                  <Label>Batch Number</Label>
                  <Input
                    value={formData.batchNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, batchNumber: e.target.value }))}
                    placeholder="Enter batch number"
                  />
                </div>

                <div>
                  <Label>Location</Label>
                  <Input
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="e.g., Storage Room A, Shelf 3"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button onClick={addOrUpdateItem}>
                  {editingItem ? 'Update Item' : 'Add Item'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Transaction Form Modal */}
      {showTransactionForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Record Transaction</CardTitle>
              <CardDescription>Update inventory stock levels</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Item *</Label>
                <select
                  value={transactionData.itemId}
                  onChange={(e) => setTransactionData(prev => ({ ...prev, itemId: e.target.value }))}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="">Select an item...</option>
                  {inventory.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.name} (Current: {item.currentStock} {item.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label>Transaction Type</Label>
                <select
                  value={transactionData.type}
                  onChange={(e) => setTransactionData(prev => ({ ...prev, type: e.target.value as any }))}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="purchase">Purchase (Add Stock)</option>
                  <option value="usage">Usage (Remove Stock)</option>
                  <option value="adjustment">Stock Adjustment</option>
                  <option value="expired">Mark as Expired</option>
                  <option value="returned">Returned Items</option>
                </select>
              </div>

              <div>
                <Label>Quantity *</Label>
                <Input
                  type="number"
                  value={transactionData.quantity}
                  onChange={(e) => setTransactionData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                  placeholder={transactionData.type === 'adjustment' ? 'New stock level' : 'Quantity'}
                />
              </div>

              {(transactionData.type === 'purchase' || transactionData.type === 'returned') && (
                <div>
                  <Label>Cost</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={transactionData.cost}
                    onChange={(e) => setTransactionData(prev => ({ ...prev, cost: parseFloat(e.target.value) || 0 }))}
                    placeholder="Total cost"
                  />
                </div>
              )}

              <div>
                <Label>Performed By *</Label>
                <Input
                  value={transactionData.performedBy}
                  onChange={(e) => setTransactionData(prev => ({ ...prev, performedBy: e.target.value }))}
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <Label>Reason/Notes</Label>
                <Textarea
                  value={transactionData.reason}
                  onChange={(e) => setTransactionData(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder="Enter reason or additional notes"
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={resetTransactionForm}>
                  Cancel
                </Button>
                <Button onClick={addTransaction}>
                  Record Transaction
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
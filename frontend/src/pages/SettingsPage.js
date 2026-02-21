import React, { useState, useEffect } from 'react';
//import { getCategories, createCategory, deleteCategory, getSuppliers, createSupplier, deleteSupplier } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';
import { Plus, Trash2, FolderOpen, Users } from 'lucide-react';

const SettingsPage = () => {
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Category form
  const [categoryDialog, setCategoryDialog] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDesc, setCategoryDesc] = useState('');
  
  // Supplier form
  const [supplierDialog, setSupplierDialog] = useState(false);
  const [supplierForm, setSupplierForm] = useState({
    name: '',
    contact: '',
    email: '',
    phone: ''
  });
  
  // Delete confirmations
  const [deleteCategoryId, setDeleteCategoryId] = useState(null);
  const [deleteSupplierId, setDeleteSupplierId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [categoriesData, suppliersData] = await Promise.all([
        getCategories(),
        getSuppliers()
      ]);
      setCategories(categoriesData);
      setSuppliers(suppliersData);
    } catch (error) {
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async () => {
    if (!categoryName.trim()) {
      toast.error('Nome é obrigatório');
      return;
    }
    
    try {
      const newCategory = await createCategory({
        name: categoryName,
        description: categoryDesc
      });
      setCategories([...categories, newCategory]);
      toast.success('Categoria criada com sucesso!');
      setCategoryName('');
      setCategoryDesc('');
      setCategoryDialog(false);
    } catch (error) {
      toast.error('Erro ao criar categoria');
    }
  };

  const handleDeleteCategory = async () => {
    try {
      await deleteCategory(deleteCategoryId);
      setCategories(categories.filter(c => c.id !== deleteCategoryId));
      toast.success('Categoria excluída com sucesso!');
      setDeleteCategoryId(null);
    } catch (error) {
      toast.error('Erro ao excluir categoria');
    }
  };

  const handleCreateSupplier = async () => {
    if (!supplierForm.name.trim()) {
      toast.error('Nome é obrigatório');
      return;
    }
    
    try {
      const newSupplier = await createSupplier(supplierForm);
      setSuppliers([...suppliers, newSupplier]);
      toast.success('Fornecedor criado com sucesso!');
      setSupplierForm({ name: '', contact: '', email: '', phone: '' });
      setSupplierDialog(false);
    } catch (error) {
      toast.error('Erro ao criar fornecedor');
    }
  };

  const handleDeleteSupplier = async () => {
    try {
      await deleteSupplier(deleteSupplierId);
      setSuppliers(suppliers.filter(s => s.id !== deleteSupplierId));
      toast.success('Fornecedor excluído com sucesso!');
      setDeleteSupplierId(null);
    } catch (error) {
      toast.error('Erro ao excluir fornecedor');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="settings-page">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Configurações</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Gerencie categorias e fornecedores</p>
      </div>

      <Tabs defaultValue="categories" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger data-testid="categories-tab" value="categories">Categorias</TabsTrigger>
          <TabsTrigger data-testid="suppliers-tab" value="suppliers">Fornecedores</TabsTrigger>
        </TabsList>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-4">
          <Card className="bento-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FolderOpen className="h-5 w-5" />
                    Categorias
                  </CardTitle>
                  <CardDescription className="mt-2">Organize seus ativos por categorias</CardDescription>
                </div>
                <Dialog open={categoryDialog} onOpenChange={setCategoryDialog}>
                  <DialogTrigger asChild>
                    <Button data-testid="add-category-button" className="gap-2">
                      <Plus className="h-4 w-4" />
                      Nova Categoria
                    </Button>
                  </DialogTrigger>
                  <DialogContent data-testid="category-dialog">
                    <DialogHeader>
                      <DialogTitle>Nova Categoria</DialogTitle>
                      <DialogDescription>Adicione uma nova categoria para organizar seus ativos</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <Label htmlFor="cat-name">Nome *</Label>
                        <Input
                          data-testid="category-name-input"
                          id="cat-name"
                          value={categoryName}
                          onChange={(e) => setCategoryName(e.target.value)}
                          placeholder="Ex: Eletrônicos"
                        />
                      </div>
                      <div>
                        <Label htmlFor="cat-desc">Descrição</Label>
                        <Textarea
                          data-testid="category-description-input"
                          id="cat-desc"
                          value={categoryDesc}
                          onChange={(e) => setCategoryDesc(e.target.value)}
                          placeholder="Descrição da categoria"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button data-testid="save-category-button" onClick={handleCreateCategory}>Criar Categoria</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {categories.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  Nenhuma categoria cadastrada
                </div>
              ) : (
                <div className="space-y-3">
                  {categories.map((category) => (
                    <div 
                      key={category.id}
                      data-testid={`category-item-${category.id}`}
                      className="flex items-start justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-md bg-slate-50 dark:bg-slate-900"
                    >
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-slate-50">{category.name}</h3>
                        {category.description && (
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{category.description}</p>
                        )}
                      </div>
                      <Button 
                        data-testid={`delete-category-button-${category.id}`}
                        variant="ghost" 
                        size="sm"
                        onClick={() => setDeleteCategoryId(category.id)}
                      >
                        <Trash2 className="h-4 w-4 text-rose-600" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Suppliers Tab */}
        <TabsContent value="suppliers" className="space-y-4">
          <Card className="bento-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Fornecedores
                  </CardTitle>
                  <CardDescription className="mt-2">Gerencie seus fornecedores</CardDescription>
                </div>
                <Dialog open={supplierDialog} onOpenChange={setSupplierDialog}>
                  <DialogTrigger asChild>
                    <Button data-testid="add-supplier-button" className="gap-2">
                      <Plus className="h-4 w-4" />
                      Novo Fornecedor
                    </Button>
                  </DialogTrigger>
                  <DialogContent data-testid="supplier-dialog">
                    <DialogHeader>
                      <DialogTitle>Novo Fornecedor</DialogTitle>
                      <DialogDescription>Adicione um novo fornecedor</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <Label htmlFor="sup-name">Nome *</Label>
                        <Input
                          data-testid="supplier-name-input"
                          id="sup-name"
                          value={supplierForm.name}
                          onChange={(e) => setSupplierForm({...supplierForm, name: e.target.value})}
                          placeholder="Ex: Tech Distribuidora"
                        />
                      </div>
                      <div>
                        <Label htmlFor="sup-contact">Contato</Label>
                        <Input
                          data-testid="supplier-contact-input"
                          id="sup-contact"
                          value={supplierForm.contact}
                          onChange={(e) => setSupplierForm({...supplierForm, contact: e.target.value})}
                          placeholder="Nome do contato"
                        />
                      </div>
                      <div>
                        <Label htmlFor="sup-email">Email</Label>
                        <Input
                          data-testid="supplier-email-input"
                          id="sup-email"
                          type="email"
                          value={supplierForm.email}
                          onChange={(e) => setSupplierForm({...supplierForm, email: e.target.value})}
                          placeholder="contato@fornecedor.com"
                        />
                      </div>
                      <div>
                        <Label htmlFor="sup-phone">Telefone</Label>
                        <Input
                          data-testid="supplier-phone-input"
                          id="sup-phone"
                          value={supplierForm.phone}
                          onChange={(e) => setSupplierForm({...supplierForm, phone: e.target.value})}
                          placeholder="(11) 99999-9999"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button data-testid="save-supplier-button" onClick={handleCreateSupplier}>Criar Fornecedor</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {suppliers.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  Nenhum fornecedor cadastrado
                </div>
              ) : (
                <div className="space-y-3">
                  {suppliers.map((supplier) => (
                    <div 
                      key={supplier.id}
                      data-testid={`supplier-item-${supplier.id}`}
                      className="flex items-start justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-md bg-slate-50 dark:bg-slate-900"
                    >
                      <div>
                        <h3 className="font-semibold text-slate-900 dark:text-slate-50">{supplier.name}</h3>
                        <div className="text-sm text-slate-600 dark:text-slate-400 mt-2 space-y-1">
                          {supplier.contact && <p>Contato: {supplier.contact}</p>}
                          {supplier.email && <p>Email: {supplier.email}</p>}
                          {supplier.phone && <p>Telefone: {supplier.phone}</p>}
                        </div>
                      </div>
                      <Button 
                        data-testid={`delete-supplier-button-${supplier.id}`}
                        variant="ghost" 
                        size="sm"
                        onClick={() => setDeleteSupplierId(supplier.id)}
                      >
                        <Trash2 className="h-4 w-4 text-rose-600" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Delete Category Dialog */}
      <AlertDialog open={!!deleteCategoryId} onOpenChange={() => setDeleteCategoryId(null)}>
        <AlertDialogContent data-testid="delete-category-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta categoria? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="cancel-delete-category-button">Cancelar</AlertDialogCancel>
            <AlertDialogAction data-testid="confirm-delete-category-button" onClick={handleDeleteCategory} className="bg-rose-600 hover:bg-rose-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Supplier Dialog */}
      <AlertDialog open={!!deleteSupplierId} onOpenChange={() => setDeleteSupplierId(null)}>
        <AlertDialogContent data-testid="delete-supplier-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este fornecedor? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="cancel-delete-supplier-button">Cancelar</AlertDialogCancel>
            <AlertDialogAction data-testid="confirm-delete-supplier-button" onClick={handleDeleteSupplier} className="bg-rose-600 hover:bg-rose-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SettingsPage;
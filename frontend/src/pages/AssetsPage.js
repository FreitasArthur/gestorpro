import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAssets, deleteAsset, getCategories, getSuppliers } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { Plus, Search, Eye, Edit2, Trash2, Package, MapPin, Calendar } from 'lucide-react';

const AssetsPage = () => {
  const [assets, setAssets] = useState([]);
  const [filteredAssets, setFilteredAssets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterAssets();
  }, [searchTerm, categoryFilter, supplierFilter, dateFrom, dateTo, assets]);

  const loadData = async () => {
    try {
      const filters = {};
      if (supplierFilter !== 'all') filters.supplier_id = supplierFilter;
      if (dateFrom) filters.date_from = dateFrom;
      if (dateTo) filters.date_to = dateTo;
      
      const [assetsData, categoriesData, suppliersData] = await Promise.all([
        getAssets(filters),
        getCategories(),
        getSuppliers()
      ]);
      setAssets(assetsData);
      setCategories(categoriesData);
      setSuppliers(suppliersData);
    } catch (error) {
      toast.error('Erro ao carregar ativos');
    } finally {
      setLoading(false);
    }
  };

  const filterAssets = () => {
    let filtered = assets;

    if (searchTerm) {
      filtered = filtered.filter(asset =>
        asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(asset => asset.category_id === categoryFilter);
    }

    setFilteredAssets(filtered);
  };

  const handleDelete = async () => {
    try {
      await deleteAsset(deleteId);
      toast.success('Ativo excluído com sucesso');
      setAssets(assets.filter(a => a.id !== deleteId));
      setDeleteId(null);
    } catch (error) {
      toast.error('Erro ao excluir ativo');
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="assets-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Ativos</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Gerencie seu inventário</p>
        </div>
        <Button 
          data-testid="add-asset-button"
          onClick={() => navigate('/assets/new')} 
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Novo Ativo
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                data-testid="search-input"
                placeholder="Buscar ativos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger data-testid="category-filter">
                <SelectValue placeholder="Todas categorias" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas categorias</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={supplierFilter} onValueChange={setSupplierFilter}>
              <SelectTrigger data-testid="supplier-filter">
                <SelectValue placeholder="Todos fornecedores" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos fornecedores</SelectItem>
                {suppliers.map((sup) => (
                  <SelectItem key={sup.id} value={sup.id}>{sup.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <div className="flex gap-2">
              <Input
                data-testid="date-from-filter"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                placeholder="Data início"
                className="flex-1"
              />
              <Input
                data-testid="date-to-filter"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                placeholder="Data fim"
                className="flex-1"
              />
            </div>
            
            {(supplierFilter !== 'all' || dateFrom || dateTo) && (
              <Button 
                variant="outline" 
                onClick={() => {
                  setSupplierFilter('all');
                  setDateFrom('');
                  setDateTo('');
                  loadData();
                }}
                className="lg:col-span-1"
              >
                Limpar Filtros
              </Button>
            )}
          </div>
          
          {(supplierFilter !== 'all' || dateFrom || dateTo) && (
            <div className="mt-4">
              <Button onClick={loadData} className="w-full md:w-auto">
                Aplicar Filtros
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assets Grid */}
      {filteredAssets.length === 0 ? (
        <Card>
          <CardContent className="py-16">
            <div className="text-center">
              <Package className="mx-auto h-12 w-12 text-slate-400 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">Nenhum ativo encontrado</h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">Comece adicionando seu primeiro ativo</p>
              <Button onClick={() => navigate('/assets/new')}>
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Ativo
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAssets.map((asset) => (
            <Card key={asset.id} data-testid={`asset-card-${asset.id}`} className="bento-card overflow-hidden">
              {asset.image_url && (
                <div className="h-48 overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img 
                    src={asset.image_url} 
                    alt={asset.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-lg text-slate-900 dark:text-slate-50">{asset.name}</h3>
                      {asset.category_name && (
                        <Badge variant="secondary" className="text-xs">{asset.category_name}</Badge>
                      )}
                    </div>
                    {asset.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{asset.description}</p>
                    )}
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Quantidade:</span>
                      <span className="font-data font-semibold text-slate-900 dark:text-slate-50">{asset.quantity}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Valor Unitário:</span>
                      <span className="font-data font-semibold text-slate-900 dark:text-slate-50">{formatCurrency(asset.unit_value)}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                      <span className="font-medium text-slate-900 dark:text-slate-50">Valor Total:</span>
                      <span className="font-data font-bold text-lg text-blue-600">{formatCurrency(asset.total_value)}</span>
                    </div>
                  </div>

                  {(asset.location || asset.acquisition_date) && (
                    <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
                      {asset.location && (
                        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                          <MapPin className="h-3 w-3" />
                          {asset.location}
                        </div>
                      )}
                      {asset.acquisition_date && (
                        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                          <Calendar className="h-3 w-3" />
                          {formatDate(asset.acquisition_date)}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    <Button 
                      data-testid={`view-asset-button-${asset.id}`}
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => navigate(`/assets/${asset.id}`)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Ver
                    </Button>
                    <Button 
                      data-testid={`edit-asset-button-${asset.id}`}
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => navigate(`/assets/${asset.id}/edit`)}
                    >
                      <Edit2 className="h-4 w-4 mr-1" />
                      Editar
                    </Button>
                    <Button 
                      data-testid={`delete-asset-button-${asset.id}`}
                      variant="outline" 
                      size="sm"
                      onClick={() => setDeleteId(asset.id)}
                    >
                      <Trash2 className="h-4 w-4 text-rose-600" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent data-testid="delete-confirmation-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este ativo? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="cancel-delete-button">Cancelar</AlertDialogCancel>
            <AlertDialogAction data-testid="confirm-delete-button" onClick={handleDelete} className="bg-rose-600 hover:bg-rose-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AssetsPage;
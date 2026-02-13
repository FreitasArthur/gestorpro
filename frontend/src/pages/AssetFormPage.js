import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAsset, createAsset, updateAsset, getCategories, getSuppliers } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import ImageUpload from '../components/ImageUpload';

const AssetFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category_id: 'placeholder',
    supplier_id: 'none',
    quantity: 0,
    unit_value: 0,
    location: '',
    acquisition_date: '',
    image_url: ''
  });

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [categoriesData, suppliersData] = await Promise.all([
        getCategories(),
        getSuppliers()
      ]);
      
      setCategories(categoriesData);
      setSuppliers(suppliersData);

      if (isEdit) {
        const assetData = await getAsset(id);
        setFormData({
          name: assetData.name || '',
          description: assetData.description || '',
          category_id: assetData.category_id || 'placeholder',
          supplier_id: assetData.supplier_id || 'none',
          quantity: assetData.quantity || 0,
          unit_value: assetData.unit_value || 0,
          location: assetData.location || '',
          acquisition_date: assetData.acquisition_date || '',
          image_url: assetData.image_url || ''
        });
      }
    } catch (error) {
      toast.error('Erro ao carregar dados');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.category_id === 'placeholder') {
      toast.error('Por favor, selecione uma categoria');
      return;
    }
    
    setLoading(true);

    try {
      // Prepare data for API
      const dataToSend = {
        ...formData,
        supplier_id: formData.supplier_id === 'none' ? null : formData.supplier_id
      };
      
      if (isEdit) {
        await updateAsset(id, dataToSend);
        toast.success('Ativo atualizado com sucesso!');
      } else {
        await createAsset(dataToSend);
        toast.success('Ativo criado com sucesso!');
      }
      navigate('/assets');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erro ao salvar ativo');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6" data-testid="asset-form-page">
      <div className="flex items-center justify-between">
        <Button 
          data-testid="back-button"
          variant="ghost" 
          onClick={() => navigate('/assets')}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Button>
      </div>

      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="text-3xl">{isEdit ? 'Editar Ativo' : 'Novo Ativo'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <Label htmlFor="name">Nome do Ativo *</Label>
                <Input
                  data-testid="name-input"
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  required
                  placeholder="Ex: Notebook Dell"
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  data-testid="description-input"
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Descrição detalhada do ativo"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="category">Categoria *</Label>
                <Select 
                  value={formData.category_id} 
                  onValueChange={(value) => handleChange('category_id', value)}
                  required
                >
                  <SelectTrigger data-testid="category-select" id="category">
                    <SelectValue placeholder="Selecione uma categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="placeholder" disabled>Selecione uma categoria</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="supplier">Fornecedor</Label>
                <Select 
                  value={formData.supplier_id || 'none'} 
                  onValueChange={(value) => handleChange('supplier_id', value === 'none' ? null : value)}
                >
                  <SelectTrigger data-testid="supplier-select" id="supplier">
                    <SelectValue placeholder="Selecione um fornecedor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Nenhum</SelectItem>
                    {suppliers.map((sup) => (
                      <SelectItem key={sup.id} value={sup.id}>{sup.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="quantity">Quantidade *</Label>
                <Input
                  data-testid="quantity-input"
                  id="quantity"
                  type="number"
                  min="0"
                  value={formData.quantity}
                  onChange={(e) => handleChange('quantity', parseInt(e.target.value) || 0)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="unit_value">Valor Unitário (R$) *</Label>
                <Input
                  data-testid="unit-value-input"
                  id="unit_value"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.unit_value}
                  onChange={(e) => handleChange('unit_value', parseFloat(e.target.value) || 0)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="location">Localização</Label>
                <Input
                  data-testid="location-input"
                  id="location"
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="Ex: Armazém A - Prateleira 3"
                />
              </div>

              <div>
                <Label htmlFor="acquisition_date">Data de Aquisição</Label>
                <Input
                  data-testid="acquisition-date-input"
                  id="acquisition_date"
                  type="date"
                  value={formData.acquisition_date}
                  onChange={(e) => handleChange('acquisition_date', e.target.value)}
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="image_url">URL da Imagem</Label>
                <Input
                  data-testid="image-url-input"
                  id="image_url"
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => handleChange('image_url', e.target.value)}
                  placeholder="https://exemplo.com/imagem.jpg"
                />
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button 
                data-testid="cancel-button"
                type="button" 
                variant="outline" 
                onClick={() => navigate('/assets')}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button 
                data-testid="submit-button"
                type="submit" 
                disabled={loading}
                className="flex-1 gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {isEdit ? 'Atualizar' : 'Criar'}
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AssetFormPage;
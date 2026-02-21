import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { Plus, Search, Trash2, Calendar } from 'lucide-react';
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import "../styles/calendar.css";

const AssetsPage = () => {
  const navigate = useNavigate();
  const calendarRef = useRef(null);

  const [assets, setAssets] = useState([]);
  const [filteredAssets, setFilteredAssets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ from: undefined, to: undefined });
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterAssets();
  }, [searchTerm, categoryFilter, supplierFilter, dateRange, assets]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        setCalendarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadData = async () => {
    try {
      const filters = {};

      if (supplierFilter !== 'all') filters.supplier_id = supplierFilter;
      if (dateRange?.from) filters.date_from = dateRange.from.toISOString();
      if (dateRange?.to) filters.date_to = dateRange.to.toISOString();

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

    if (dateRange?.from && dateRange?.to) {
      filtered = filtered.filter(asset => {
        if (!asset.acquisition_date) return false;
        const assetDate = new Date(asset.acquisition_date);
        return assetDate >= dateRange.from && assetDate <= dateRange.to;
      });
    }

    setFilteredAssets(filtered);
  };

  const formatRangeLabel = () => {
    if (!dateRange?.from) return '';

    if (dateRange.from && !dateRange.to)
      return format(dateRange.from, "dd/MM/yyyy", { locale: ptBR });

    return `${format(dateRange.from, "dd/MM/yyyy", { locale: ptBR })} - ${format(dateRange.to, "dd/MM/yyyy", { locale: ptBR })}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">Ativos</h1>
          <p className="text-slate-600 mt-2">Gerencie seu inventário</p>
        </div>
        <Button onClick={() => navigate('/assets/new')} className="gap-2">
          <Plus className="h-4 w-4" />
          Novo Ativo
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">

            {/* Busca */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar ativos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Categoria */}
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Todas categorias" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas categorias</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Fornecedor */}
            <Select value={supplierFilter} onValueChange={setSupplierFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Todos fornecedores" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos fornecedores</SelectItem>
                {suppliers.map((sup) => (
                  <SelectItem key={sup.id} value={sup.id}>{sup.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Campo de Data com Ícone */}
            <div className="relative" ref={calendarRef}>
              <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
              <Input
                readOnly
                placeholder="Selecionar período"
                value={formatRangeLabel()}
                onClick={() => setCalendarOpen(!calendarOpen)}
                className="pl-10 cursor-pointer"
              />

              {calendarOpen && (
                <div className="absolute z-50 mt-2 bg-white p-4 rounded-md shadow-lg border">
                  <DayPicker
                    mode="range"
                    selected={dateRange}
                    onSelect={(range) => {
                      setDateRange(range);
                      if (range?.from && range?.to) {
                        setCalendarOpen(false);
                      }
                    }}
                    locale={ptBR}
                  />
                </div>
              )}
            </div>

            {/* Botão Limpar com Ícone */}
            <Button
              variant="outline"
              onClick={() => {
                setSupplierFilter('all');
                setCategoryFilter('all');
                setDateRange({ from: undefined, to: undefined });
                loadData();
              }}
              className="flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Limpar
            </Button>

          </div>
        </CardContent>
      </Card>

      {/* Restante da página continua igual */}

    </div>
  );
};

export default AssetsPage;
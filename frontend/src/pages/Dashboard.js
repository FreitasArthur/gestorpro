import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getDashboardStats } from '../services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Package, DollarSign, Archive, FolderOpen, TrendingUp, TrendingDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { toast } from 'sonner';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (error) {
      toast.error('Erro ao carregar estatísticas');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8" data-testid="dashboard">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Bem-vindo, {user?.name}!</p>
      </div>

      {/* Stats Grid - Bento Style */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="total-assets-card" className="bento-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wide">Total de Ativos</CardTitle>
            <Package className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-data tracking-wide text-slate-900 dark:text-slate-50">
              {stats?.total_assets || 0}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="total-value-card" className="bento-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wide">Valor Total</CardTitle>
            <DollarSign className="h-5 w-5 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-data tracking-wide text-slate-900 dark:text-slate-50">
              {formatCurrency(stats?.total_value || 0)}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="total-items-card" className="bento-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wide">Total de Itens</CardTitle>
            <Archive className="h-5 w-5 text-violet-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-data tracking-wide text-slate-900 dark:text-slate-50">
              {stats?.total_items || 0}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="total-categories-card" className="bento-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wide">Categorias</CardTitle>
            <FolderOpen className="h-5 w-5 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-data tracking-wide text-slate-900 dark:text-slate-50">
              {stats?.total_categories || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Distribution Chart */}
        <Card data-testid="category-chart-card" className="lg:col-span-7 bento-card">
          <CardHeader>
            <CardTitle>Distribuição por Categoria</CardTitle>
            <CardDescription>Valor total dos ativos por categoria</CardDescription>
          </CardHeader>
          <CardContent>
            {stats?.category_distribution && stats.category_distribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.category_distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip 
                    formatter={(value) => formatCurrency(value)}
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {stats.category_distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-slate-500">
                Nenhum dado disponível
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Movements */}
        <Card data-testid="recent-movements-card" className="lg:col-span-5 bento-card">
          <CardHeader>
            <CardTitle>Movimentações Recentes</CardTitle>
            <CardDescription>Últimas entradas e saídas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.recent_movements && stats.recent_movements.length > 0 ? (
                stats.recent_movements.slice(0, 6).map((movement) => (
                  <div key={movement.id} className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3 last:border-0">
                    <div className="flex items-start gap-3">
                      {movement.type === 'entrada' ? (
                        <TrendingUp className="h-5 w-5 text-emerald-600 mt-0.5" />
                      ) : (
                        <TrendingDown className="h-5 w-5 text-rose-600 mt-0.5" />
                      )}
                      <div>
                        <p className="font-medium text-sm text-slate-900 dark:text-slate-50">
                          {movement.asset_name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {formatDate(movement.created_at)}
                        </p>
                      </div>
                    </div>
                    <span className={`font-data text-sm font-semibold ${
                      movement.type === 'entrada' ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {movement.type === 'entrada' ? '+' : '-'}{movement.quantity}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center text-slate-500 py-8">
                  Nenhuma movimentação recente
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
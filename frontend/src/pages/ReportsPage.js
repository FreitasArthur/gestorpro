import React, { useState, useEffect } from 'react';
//import { getCostAnalysis } from '../services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { toast } from 'sonner';
import { TrendingUp, DollarSign, Package, Calendar } from 'lucide-react';

const ReportsPage = () => {
  const [costData, setCostData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCostAnalysis();
  }, []);

  const loadCostAnalysis = async () => {
    try {
      const data = await getCostAnalysis();
      // Format data for charts
      const formatted = data.map(item => ({
        ...item,
        month: formatMonth(item.period),
        total_cost: parseFloat(item.total_cost.toFixed(2)),
        average_cost: parseFloat(item.average_cost.toFixed(2))
      }));
      setCostData(formatted);
    } catch (error) {
      toast.error('Erro ao carregar análise de custos');
    } finally {
      setLoading(false);
    }
  };

  const formatMonth = (period) => {
    const [year, month] = period.split('-');
    const date = new Date(year, parseInt(month) - 1);
    return date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const totalInvestment = costData.reduce((sum, item) => sum + item.total_cost, 0);
  const totalAssets = costData.reduce((sum, item) => sum + item.asset_count, 0);
  const averageMonthly = costData.length > 0 ? totalInvestment / costData.length : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="reports-page">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Análise de Custos</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Acompanhe a evolução dos seus investimentos em ativos</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card data-testid="total-investment-card" className="bento-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wide">Investimento Total</CardTitle>
            <DollarSign className="h-5 w-5 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-data tracking-wide text-slate-900 dark:text-slate-50">
              {formatCurrency(totalInvestment)}
            </div>
            <p className="text-xs text-slate-500 mt-2">Soma de todos os períodos</p>
          </CardContent>
        </Card>

        <Card data-testid="monthly-average-card" className="bento-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wide">Média Mensal</CardTitle>
            <Calendar className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-data tracking-wide text-slate-900 dark:text-slate-50">
              {formatCurrency(averageMonthly)}
            </div>
            <p className="text-xs text-slate-500 mt-2">Investimento médio por mês</p>
          </CardContent>
        </Card>

        <Card data-testid="total-assets-purchased-card" className="bento-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wide">Ativos Adquiridos</CardTitle>
            <Package className="h-5 w-5 text-violet-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-data tracking-wide text-slate-900 dark:text-slate-50">
              {totalAssets}
            </div>
            <p className="text-xs text-slate-500 mt-2">Total de ativos cadastrados</p>
          </CardContent>
        </Card>
      </div>

      {costData.length === 0 ? (
        <Card>
          <CardContent className="py-16">
            <div className="text-center">
              <TrendingUp className="mx-auto h-12 w-12 text-slate-400 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">Nenhum dado disponível</h3>
              <p className="text-slate-600 dark:text-slate-400">Adicione ativos com datas de aquisição para ver a análise de custos</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Line Chart - Cost Evolution */}
          <Card data-testid="cost-evolution-chart" className="bento-card">
            <CardHeader>
              <CardTitle>Evolução de Custos</CardTitle>
              <CardDescription>Investimento total por período</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={costData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#64748b" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                  <Tooltip 
                    formatter={(value) => formatCurrency(value)}
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px' }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="total_cost" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    name="Custo Total"
                    dot={{ fill: '#3b82f6', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Bar Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card data-testid="assets-count-chart" className="bento-card">
              <CardHeader>
                <CardTitle>Quantidade de Ativos</CardTitle>
                <CardDescription>Ativos adquiridos por período</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={costData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#64748b" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px' }}
                    />
                    <Bar dataKey="asset_count" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Qtd. Ativos" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card data-testid="average-cost-chart" className="bento-card">
              <CardHeader>
                <CardTitle>Custo Médio por Ativo</CardTitle>
                <CardDescription>Média de investimento por item</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={costData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#64748b" style={{ fontSize: '12px' }} />
                    <YAxis stroke="#64748b" style={{ fontSize: '12px' }} />
                    <Tooltip 
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px' }}
                    />
                    <Bar dataKey="average_cost" fill="#10b981" radius={[4, 4, 0, 0]} name="Custo Médio" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Data Table */}
          <Card data-testid="cost-data-table" className="bento-card">
            <CardHeader>
              <CardTitle>Detalhamento por Período</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Período</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Ativos</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Custo Total</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Custo Médio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {costData.map((item, index) => (
                      <tr key={index} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                        <td className="py-3 px-4 text-sm font-medium text-slate-900 dark:text-slate-50">{item.month}</td>
                        <td className="py-3 px-4 text-sm text-right font-data text-slate-900 dark:text-slate-50">{item.asset_count}</td>
                        <td className="py-3 px-4 text-sm text-right font-data font-semibold text-blue-600">{formatCurrency(item.total_cost)}</td>
                        <td className="py-3 px-4 text-sm text-right font-data text-emerald-600">{formatCurrency(item.average_cost)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default ReportsPage;
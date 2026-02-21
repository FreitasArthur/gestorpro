import React, { useState, useEffect } from 'react';
//import { getMovements } from '../services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { TrendingUp, TrendingDown, Clock } from 'lucide-react';

const MovementsPage = () => {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMovements();
  }, []);

  const loadMovements = async () => {
    try {
      const data = await getMovements(200);
      setMovements(data);
    } catch (error) {
      toast.error('Erro ao carregar movimentações');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="movements-page">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Histórico de Movimentações</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Acompanhe todas as entradas e saídas de ativos</p>
      </div>

      {movements.length === 0 ? (
        <Card>
          <CardContent className="py-16">
            <div className="text-center">
              <Clock className="mx-auto h-12 w-12 text-slate-400 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">Nenhuma movimentação registrada</h3>
              <p className="text-slate-600 dark:text-slate-400">As movimentações aparecerão aqui quando você criar ou editar ativos</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card data-testid="movements-list-card" className="bento-card">
          <CardHeader>
            <CardTitle>Todas as Movimentações</CardTitle>
            <CardDescription>Total de {movements.length} registros</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {movements.map((movement, index) => (
                <div 
                  key={movement.id} 
                  data-testid={`movement-item-${movement.id}`}
                  className={`flex items-start justify-between p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 ${
                    index === 0 ? 'ring-2 ring-blue-500/20' : ''
                  }`}
                >
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`p-2 rounded-md ${
                      movement.type === 'entrada' 
                        ? 'bg-emerald-100 dark:bg-emerald-950/30' 
                        : 'bg-rose-100 dark:bg-rose-950/30'
                    }`}>
                      {movement.type === 'entrada' ? (
                        <TrendingUp className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <TrendingDown className="h-5 w-5 text-rose-600" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-slate-900 dark:text-slate-50">
                          {movement.asset_name}
                        </h3>
                        <Badge 
                          variant={movement.type === 'entrada' ? 'success' : 'destructive'}
                          className={movement.type === 'entrada' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'}
                        >
                          {movement.type === 'entrada' ? 'Entrada' : 'Saída'}
                        </Badge>
                      </div>
                      
                      {movement.description && (
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                          {movement.description}
                        </p>
                      )}
                      
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-500">
                        <Clock className="h-3 w-3" />
                        {formatDate(movement.created_at)}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`text-2xl font-bold font-data ${
                      movement.type === 'entrada' ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {movement.type === 'entrada' ? '+' : '-'}{movement.quantity}
                    </span>
                    <p className="text-xs text-slate-500 mt-1">unidades</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MovementsPage;
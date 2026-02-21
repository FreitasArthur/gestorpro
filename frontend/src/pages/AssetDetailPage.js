import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
//import { getAsset } from '../services/api';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { toast } from 'sonner';
import { ArrowLeft, Edit2, Package, DollarSign, MapPin, Calendar, User, QrCode as QrCodeIcon } from 'lucide-react';
import QRCode from 'react-qr-code';

const AssetDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAsset();
  }, [id]);

  const loadAsset = async () => {
    try {
      const data = await getAsset(id);
      setAsset(data);
    } catch (error) {
      toast.error('Erro ao carregar ativo');
      navigate('/assets');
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
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!asset) return null;

  return (
    <div className="space-y-6" data-testid="asset-detail-page">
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
        <Button 
          data-testid="edit-button"
          onClick={() => navigate(`/assets/${id}/edit`)}
          className="gap-2"
        >
          <Edit2 className="h-4 w-4" />
          Editar
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bento-card">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-3xl mb-2">{asset.name}</CardTitle>
                  {asset.category_name && (
                    <Badge variant="secondary">{asset.category_name}</Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {asset.image_url && (
                <div className="rounded-md overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img 
                    src={asset.image_url} 
                    alt={asset.name}
                    className="w-full h-64 object-cover"
                  />
                </div>
              )}

              {asset.description && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-2">Descrição</h3>
                  <p className="text-slate-900 dark:text-slate-50">{asset.description}</p>
                </div>
              )}

              <Separator />

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-2">
                    <Package className="h-4 w-4" />
                    <span className="uppercase tracking-wide font-medium">Quantidade</span>
                  </div>
                  <p className="text-2xl font-bold font-data text-slate-900 dark:text-slate-50">{asset.quantity}</p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-2">
                    <DollarSign className="h-4 w-4" />
                    <span className="uppercase tracking-wide font-medium">Valor Unitário</span>
                  </div>
                  <p className="text-2xl font-bold font-data text-slate-900 dark:text-slate-50">{formatCurrency(asset.unit_value)}</p>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-md p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-blue-900 dark:text-blue-400 uppercase tracking-wide">Valor Total</span>
                  <span className="text-3xl font-bold font-data text-blue-600">{formatCurrency(asset.total_value)}</span>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {asset.location && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-2">
                      <MapPin className="h-4 w-4" />
                      <span className="uppercase tracking-wide font-medium">Localização</span>
                    </div>
                    <p className="text-slate-900 dark:text-slate-50">{asset.location}</p>
                  </div>
                )}

                {asset.acquisition_date && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-2">
                      <Calendar className="h-4 w-4" />
                      <span className="uppercase tracking-wide font-medium">Data de Aquisição</span>
                    </div>
                    <p className="text-slate-900 dark:text-slate-50">{formatDate(asset.acquisition_date)}</p>
                  </div>
                )}

                {asset.supplier_name && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-2">
                      <User className="h-4 w-4" />
                      <span className="uppercase tracking-wide font-medium">Fornecedor</span>
                    </div>
                    <p className="text-slate-900 dark:text-slate-50">{asset.supplier_name}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* QR Code */}
        <div className="space-y-6">
          <Card data-testid="qr-code-card" className="bento-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCodeIcon className="h-5 w-5" />
                QR Code
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-white p-6 rounded-md border border-slate-200">
                <QRCode
                  value={asset.id}
                  size={256}
                  style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                  viewBox={`0 0 256 256`}
                />
              </div>
              <p className="text-xs text-center text-slate-500 mt-4 font-data">
                ID: {asset.id.substring(0, 8)}...
              </p>
              <Button 
                data-testid="print-qr-button"
                variant="outline" 
                className="w-full mt-4"
                onClick={() => window.print()}
              >
                Imprimir QR Code
              </Button>
            </CardContent>
          </Card>

          <Card className="bento-card">
            <CardHeader>
              <CardTitle className="text-sm">Informações do Sistema</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <span className="text-slate-600 dark:text-slate-400">Criado em:</span>
                <p className="font-data text-slate-900 dark:text-slate-50">{formatDate(asset.created_at)}</p>
              </div>
              <div>
                <span className="text-slate-600 dark:text-slate-400">Última atualização:</span>
                <p className="font-data text-slate-900 dark:text-slate-50">{formatDate(asset.updated_at)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AssetDetailPage;
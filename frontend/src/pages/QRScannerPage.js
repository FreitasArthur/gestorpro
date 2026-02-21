import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Camera, CheckCircle, XCircle } from 'lucide-react';

const QRScannerPage = () => {
  const navigate = useNavigate();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let scanner = null;

    if (scanning) {
      scanner = new Html5QrcodeScanner(
        'qr-reader',
        { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0
        },
        false
      );

      scanner.render(onScanSuccess, onScanFailure);
    }

    return () => {
      if (scanner) {
        scanner.clear().catch(error => console.error('Failed to clear scanner', error));
      }
    };
  }, [scanning]);

  const onScanSuccess = (decodedText) => {
    setResult(decodedText);
    setScanning(false);
    setError(null);
  };

  const onScanFailure = (err) => {
    // Don't show errors for every failed scan attempt
  };

  const handleViewAsset = () => {
    if (result) {
      navigate(`/assets/${result}`);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    setScanning(true);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto" data-testid="qr-scanner-page">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Scanner QR Code</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Escaneie o QR code de um ativo</p>
      </div>

      <Card className="bento-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Leitor de QR Code
          </CardTitle>
          <CardDescription>
            Posicione o QR code dentro da área de leitura
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!scanning && !result && (
            <div className="text-center py-8">
              <Camera className="mx-auto h-16 w-16 text-slate-400 mb-4" />
              <p className="text-slate-600 dark:text-slate-400 mb-6">Clique no botão abaixo para iniciar o scanner</p>
              <Button 
                data-testid="start-scanner-button"
                onClick={() => setScanning(true)} 
                className="gap-2"
              >
                <Camera className="h-4 w-4" />
                Iniciar Scanner
              </Button>
            </div>
          )}

          {scanning && (
            <div>
              <div id="qr-reader" data-testid="qr-reader" className="w-full"></div>
              <Button 
                data-testid="stop-scanner-button"
                variant="outline" 
                onClick={() => setScanning(false)} 
                className="w-full mt-4"
              >
                Cancelar
              </Button>
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <Alert data-testid="scan-success-alert" className="bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
                <AlertDescription className="ml-2 text-emerald-900 dark:text-emerald-400">
                  QR Code escaneado com sucesso!
                </AlertDescription>
              </Alert>
              
              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-md border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-1 uppercase tracking-wide font-medium">ID do Ativo</p>
                <p className="font-data font-semibold text-slate-900 dark:text-slate-50 break-all">{result}</p>
              </div>

              <div className="flex gap-4">
                <Button 
                  data-testid="view-asset-button"
                  onClick={handleViewAsset} 
                  className="flex-1"
                >
                  Ver Ativo
                </Button>
                <Button 
                  data-testid="scan-again-button"
                  variant="outline" 
                  onClick={handleReset} 
                  className="flex-1"
                >
                  Escanear Novamente
                </Button>
              </div>
            </div>
          )}

          {error && (
            <Alert data-testid="scan-error-alert" className="bg-rose-50 border-rose-200 dark:bg-rose-950/30 dark:border-rose-800">
              <XCircle className="h-4 w-4 text-rose-600" />
              <AlertDescription className="ml-2 text-rose-900 dark:text-rose-400">
                {error}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card className="bento-card">
        <CardHeader>
          <CardTitle className="text-lg">Como usar</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li className="flex gap-2">
              <span className="font-semibold text-blue-600 dark:text-blue-400">1.</span>
              <span>Permita o acesso à câmera quando solicitado pelo navegador</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold text-blue-600 dark:text-blue-400">2.</span>
              <span>Posicione o QR code dentro da área de leitura</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold text-blue-600 dark:text-blue-400">3.</span>
              <span>Aguarde a leitura automática do código</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold text-blue-600 dark:text-blue-400">4.</span>
              <span>Após a leitura, você será redirecionado para o ativo</span>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
};

export default QRScannerPage;
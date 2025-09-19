import React, { useState, useEffect } from 'react';
import {
  X,
  CreditCard,
  Copy,
  CheckCircle,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { usePayment } from '../contexts/PaymentContext';
import { useThemeContext } from '../contexts/ThemeContext';

export default function PaymentModal({
  isOpen,
  onClose,
  selectedPlan = null,
  resumeId = null,
  onSuccess = null,
}) {
  const { isDark } = useThemeContext();
  const { createPixPayment, checkPaymentStatus } = usePayment();
  const [step, setStep] = useState('payment'); // 'payment', 'success'
  const [loading, setLoading] = useState(false);
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  // Função para formatar preços em Real brasileiro
  const formatPrice = (price) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  // Timer para expiração do PIX
  useEffect(() => {
    if (payment && payment.expires_at) {
      const interval = setInterval(() => {
        const now = new Date().getTime();
        const expiry = new Date(payment.expires_at).getTime();
        const difference = expiry - now;

        if (difference > 0) {
          setTimeLeft(Math.floor(difference / 1000));
        } else {
          setTimeLeft(0);
          clearInterval(interval);
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [payment]);

  // Verificar status do pagamento periodicamente
  useEffect(() => {
    if (payment && step === 'payment') {
      const interval = setInterval(async () => {
        try {
          const updatedPayment = await checkPaymentStatus(payment.id);
          if (updatedPayment.status === 'approved') {
            setStep('success');
            if (onSuccess) onSuccess();
            clearInterval(interval);
          } else if (
            updatedPayment.status === 'rejected' ||
            updatedPayment.status === 'cancelled'
          ) {
            setError('Pagamento foi rejeitado ou cancelado');
            clearInterval(interval);
          }
        } catch (err) {
          console.error('Error checking payment status:', err);
        }
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [payment, step, onSuccess]);

  const handleCreatePayment = async () => {
    try {
      setLoading(true);
      setError('');

      if (!selectedPlan) {
        throw new Error('Nenhum plano selecionado');
      }

      const isSubscription = selectedPlan.duration_months > 0;

      const paymentData = {
        type: isSubscription ? 'subscription' : 'single_download',
        amount: selectedPlan.price,
        description: isSubscription
          ? `Assinatura ${selectedPlan.name}`
          : 'Download de currículo',
        planId: isSubscription ? selectedPlan.id : null,
        resumeId: !isSubscription ? resumeId : null,
      };

      const result = await createPixPayment(paymentData);

      if (result.success) {
        setPayment(result.payment);
      } else {
        setError(result.error || 'Erro ao criar pagamento');
      }
    } catch (err) {
      console.error('Payment creation error:', err);
      setError(err.message || 'Erro ao processar pagamento');
    } finally {
      setLoading(false);
    }
  };

  const copyPixCode = async () => {
    if (payment?.pix_copy_paste) {
      try {
        await navigator.clipboard.writeText(payment.pix_copy_paste);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleClose = () => {
    setStep('payment');
    setPayment(null);
    setError('');
    setLoading(false);
    onClose();
  };

  // Gerar pagamento automaticamente quando o modal abrir
  useEffect(() => {
    if (isOpen && selectedPlan && !payment && !loading) {
      handleCreatePayment();
    }
  }, [isOpen, selectedPlan]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div
        className={`rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto ${
          isDark ? 'bg-gray-800' : 'bg-white'
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h3
            className={`text-xl font-bold ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}
          >
            {selectedPlan?.duration_months > 0
              ? 'Pagamento da Assinatura'
              : 'Pagamento do Download'}
          </h3>
          <button
            onClick={handleClose}
            className={`p-2 rounded-xl transition-colors ${
              isDark
                ? 'hover:bg-gray-700 text-gray-400'
                : 'hover:bg-gray-100 text-gray-500'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Detalhes do Plano */}
          {!payment && selectedPlan && (
            <div className="text-center space-y-6 mb-6">
              <div
                className={`p-6 rounded-2xl ${
                  isDark ? 'bg-gray-700' : 'bg-gray-50'
                }`}
              >
                <h4
                  className={`text-xl font-bold mb-2 ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}
                >
                  {selectedPlan.name}
                </h4>
                <p className="text-3xl font-bold text-blue-600 mb-2">
                  {formatPrice(selectedPlan.price)}
                </p>
                <p
                  className={`text-sm ${
                    isDark ? 'text-gray-400' : 'text-gray-600'
                  }`}
                >
                  {selectedPlan.duration_months === 1
                    ? 'por mês'
                    : selectedPlan.duration_months === 12
                    ? 'por ano'
                    : 'pagamento único'}
                </p>
              </div>

              {loading && (
                <div
                  className={`p-4 rounded-xl ${
                    isDark ? 'bg-blue-900/20' : 'bg-blue-50'
                  }`}
                >
                  <div className="flex items-center justify-center">
                    <div className="animate-spin w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full mr-3"></div>
                    <span className="text-blue-600">Gerando PIX...</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Pagamento PIX */}
          {payment && (
            <div className="space-y-6">
              {/* Timer */}
              <div
                className={`text-center p-6 rounded-xl border-2 border-dashed ${
                  isDark
                    ? 'bg-orange-900/20 border-orange-600'
                    : 'bg-orange-50 border-orange-300'
                }`}
              >
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <p
                  className={`text-sm font-medium ${
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  }`}
                >
                  Tempo restante para pagamento:
                </p>
                <p className="text-2xl font-bold text-orange-600 mt-1">
                  {formatTime(timeLeft)}
                </p>
                <p
                  className={`text-xs mt-2 ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  O PIX expira automaticamente após 30 minutos
                </p>
              </div>

              {/* QR Code */}
              {payment.pix_qr_code_base64 && (
                <div className="text-center space-y-4">
                  <h4
                    className={`text-lg font-bold ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    Método 1: QR Code
                  </h4>
                  <p
                    className={`text-sm ${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}
                  >
                    Abra o app do seu banco e escaneie o código:
                  </p>
                  <div className="inline-flex items-center justify-center p-6 bg-white rounded-2xl shadow-lg">
                    <img
                      src={`data:image/png;base64,${payment.pix_qr_code_base64}`}
                      alt="QR Code PIX"
                      className="max-w-[220px] max-h-[220px] object-contain"
                    />
                  </div>
                  <p
                    className={`text-xs ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}
                  >
                    📱 Funciona com qualquer app bancário
                  </p>
                </div>
              )}

              {/* Código PIX */}
              {payment.pix_copy_paste && (
                <div className="space-y-4">
                  <h4
                    className={`text-lg font-bold text-center ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    Método 2: Código PIX
                  </h4>
                  <p
                    className={`text-sm text-center ${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}
                  >
                    Copie e cole no seu app bancário:
                  </p>
                  <div
                    className={`p-4 rounded-xl border-2 ${
                      isDark
                        ? 'bg-gray-700 border-gray-600'
                        : 'bg-gray-50 border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`text-xs font-medium ${
                          isDark ? 'text-gray-400' : 'text-gray-600'
                        }`}
                      >
                        Código PIX:
                      </span>
                      <button
                        onClick={copyPixCode}
                        className={`flex items-center px-3 py-1 rounded-lg text-xs font-medium transition-all duration-200 ${
                          copied
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300'
                            : 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-900/40'
                        }`}
                      >
                        {copied ? (
                          <>
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 mr-1" />
                            Copiar
                          </>
                        )}
                      </button>
                    </div>
                    <div
                      className={`p-3 rounded-lg ${
                        isDark ? 'bg-gray-800' : 'bg-white'
                      } border`}
                    >
                      <code
                        className={`text-xs break-all font-mono ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}
                      >
                        {payment.pix_copy_paste}
                      </code>
                    </div>
                  </div>
                </div>
              )}

              {/* Status */}
              <div
                className={`text-center p-6 rounded-xl ${
                  isDark
                    ? 'bg-blue-900/20 border border-blue-700'
                    : 'bg-blue-50 border border-blue-200'
                }`}
              >
                <div className="flex items-center justify-center mb-4">
                  <div className="animate-spin w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full mr-3"></div>
                  <div className="animate-pulse w-2 h-2 bg-blue-600 rounded-full mx-1"></div>
                  <div
                    className="animate-pulse w-2 h-2 bg-blue-600 rounded-full mx-1"
                    style={{ animationDelay: '0.2s' }}
                  ></div>
                  <div
                    className="animate-pulse w-2 h-2 bg-blue-600 rounded-full mx-1"
                    style={{ animationDelay: '0.4s' }}
                  ></div>
                </div>
                <p
                  className={`text-lg font-bold ${
                    isDark ? 'text-blue-300' : 'text-blue-700'
                  } mb-2`}
                >
                  Aguardando Pagamento
                </p>
                <p
                  className={`text-sm ${
                    isDark ? 'text-blue-400' : 'text-blue-600'
                  }`}
                >
                  Assim que o pagamento for confirmado, você poderá baixar seu
                  currículo
                </p>
              </div>

              <div
                className={`p-4 rounded-xl ${
                  isDark ? 'bg-gray-700' : 'bg-gray-50'
                }`}
              >
                <p
                  className={`text-xs text-center ${
                    isDark ? 'text-gray-400' : 'text-gray-600'
                  }`}
                >
                  🔄 <strong>Verificação automática:</strong> Não precisa
                  atualizar a página
                  <br />⚡ <strong>Confirmação rápida:</strong> Geralmente em
                  menos de 1 minuto
                  <br />
                  🔒 <strong>100% seguro:</strong> Processado pelo MercadoPago
                </p>
              </div>
            </div>
          )}

          {/* Sucesso */}
          {step === 'success' && (
            <div className="text-center space-y-4">
              <div
                className={`p-6 rounded-2xl ${
                  isDark ? 'bg-green-900/20' : 'bg-green-50'
                }`}
              >
                <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                <h4
                  className={`text-xl font-bold mb-2 ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}
                >
                  Pagamento Aprovado!
                </h4>
                <p
                  className={`text-sm ${
                    isDark ? 'text-gray-300' : 'text-gray-600'
                  }`}
                >
                  {selectedPlan?.duration_months > 0
                    ? 'Sua assinatura foi ativada com sucesso!'
                    : 'Agora você pode baixar seu currículo!'}
                </p>
              </div>

              <button
                onClick={handleClose}
                className="w-full bg-green-600 text-white py-3 px-6 rounded-xl hover:bg-green-700 font-semibold"
              >
                Continuar
              </button>
            </div>
          )}

          {/* Error */}
          {error && (
            <div
              className={`p-4 rounded-xl ${
                isDark ? 'bg-red-900/20' : 'bg-red-50'
              } border border-red-200`}
            >
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

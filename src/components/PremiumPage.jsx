import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePayment } from '../contexts/PaymentContext';
import { useThemeContext } from '../contexts/ThemeContext';
import PaymentModal from './PaymentModal';
import {
  Crown,
  Star,
  CheckCircle,
  Zap,
  Download,
  Palette,
  Shield,
  Users,
  Clock,
  TrendingUp,
  Award,
  Sparkles,
  ArrowRight,
  Gift,
  Target,
  Rocket,
  Heart,
  Globe,
  Smartphone,
  Lock,
  Unlock,
  CreditCard,
  Calendar,
  Percent,
  Infinity,
  FileText,
  Eye,
  Edit3,
  Share2,
  BarChart3,
  Headphones,
  Mail,
  Phone,
  MessageCircle,
  Coffee,
  Briefcase,
  GraduationCap,
  Languages,
  Code,
  DollarSign,
  HeartHandshake,
  Stethoscope,
  X,
} from 'lucide-react';

export default function PremiumPage() {
  const { user } = useAuth();
  const { isDark } = useThemeContext();
  const { plans, hasActiveSubscription, subscription, loading } = usePayment();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Debug: verificar planos carregados
  useEffect(() => {
    console.log('Plans loaded:', plans);
  }, [plans]);

  // Encontrar planos específicos (busca mais flexível)
  const monthlyPlan = plans.find(
    (p) =>
      p.name &&
      (p.name.toLowerCase().includes('mensal') ||
        p.name.toLowerCase().includes('monthly') ||
        (p.duration_months === 1 && p.name.toLowerCase().includes('premium')))
  );

  const annualPlan = plans.find(
    (p) =>
      p.name &&
      (p.name.toLowerCase().includes('anual') ||
        p.name.toLowerCase().includes('annual') ||
        p.name.toLowerCase().includes('yearly') ||
        (p.duration_months === 12 && p.name.toLowerCase().includes('premium')))
  );

  // Testimonials
  const testimonials = [
    {
      name: 'Maria Silva',
      role: 'Desenvolvedora Frontend',
      company: 'TechCorp',
      text: 'O plano premium me ajudou a conseguir 3 entrevistas em uma semana! Os templates são incríveis.',
      avatar: 'MS',
      rating: 5,
    },
    {
      name: 'João Santos',
      role: 'Gerente de Marketing',
      company: 'StartupXYZ',
      text: 'Economizei muito tempo com os downloads ilimitados. Vale cada centavo!',
      avatar: 'JS',
      rating: 5,
    },
    {
      name: 'Ana Costa',
      role: 'UX Designer',
      company: 'Design Studio',
      text: 'A personalização avançada fez toda a diferença no meu currículo. Recomendo!',
      avatar: 'AC',
      rating: 5,
    },
  ];

  // Features premium
  const premiumFeatures = [
    {
      icon: Download,
      title: 'Downloads Ilimitados',
      description: 'Baixe quantos currículos quiser, sem limites mensais',
      color: 'from-blue-500 to-blue-600',
    },
    {
      icon: Palette,
      title: 'Templates Premium',
      description: 'Acesso exclusivo a templates profissionais avançados',
      color: 'from-purple-500 to-purple-600',
    },
    {
      icon: Sparkles,
      title: 'Personalização Avançada',
      description: 'Customize cores, fontes e layouts com total liberdade',
      color: 'from-green-500 to-green-600',
    },
    {
      icon: Headphones,
      title: 'Suporte Prioritário',
      description: 'Atendimento VIP com resposta em até 2 horas',
      color: 'from-orange-500 to-orange-600',
    },
    {
      icon: Rocket,
      title: 'Novidades em Primeira Mão',
      description: 'Seja o primeiro a acessar novos templates e recursos',
      color: 'from-teal-500 to-teal-600',
    },
    {
      icon: BarChart3,
      title: 'Analytics Avançado',
      description: 'Veja quantas vezes seu currículo foi visualizado',
      color: 'from-red-500 to-red-600',
    },
  ];

  // Comparação de planos
  const planComparison = [
    { feature: 'Templates básicos', free: true, premium: true },
    { feature: 'Downloads por mês', free: '1', premium: 'Ilimitados' },
    { feature: 'Templates premium', free: false, premium: true },
    { feature: 'Personalização avançada', free: false, premium: true },
    { feature: 'Suporte prioritário', free: false, premium: true },
    { feature: 'Analytics de visualização', free: false, premium: true },
    { feature: 'Novos templates primeiro', free: false, premium: true },
    { feature: 'Backup na nuvem', free: true, premium: true },
  ];

  // Rotação automática de testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectPlan = (plan) => {
    console.log('handleSelectPlan called with:', plan);

    if (!plan) {
      console.error('Plano inválido ou não encontrado:', plan);
      alert('Plano não encontrado. Tente novamente.');
      return;
    }

    console.log('Plano selecionado com sucesso:', plan);
    setSelectedPlan(plan);
    setShowPaymentModal(true);
  };

  const handleSingleDownload = () => {
    const singleDownloadPlan = {
      id: null,
      name: 'Download Avulso',
      price: 0.5,
      type: 'single_download',
    };
    handleSelectPlan(singleDownloadPlan);
  };

  const handleMonthlyPlan = () => {
    if (monthlyPlan) {
      const planWithType = {
        ...monthlyPlan,
        type: 'subscription',
      };
      handleSelectPlan(planWithType);
    } else {
      // Fallback se não encontrar o plano no banco
      const fallbackPlan = {
        id: null,
        name: 'Premium Mensal',
        price: 29.9,
        type: 'subscription',
        duration_months: 1,
      };
      handleSelectPlan(fallbackPlan);
    }
  };

  const handleAnnualPlan = () => {
    if (annualPlan) {
      const planWithType = {
        ...annualPlan,
        type: 'subscription',
      };
      handleSelectPlan(planWithType);
    } else {
      // Fallback se não encontrar o plano no banco
      const fallbackPlan = {
        id: null,
        name: 'Premium Anual',
        price: 269.1,
        type: 'subscription',
        duration_months: 12,
      };
      handleSelectPlan(fallbackPlan);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const calculateAnnualSavings = () => {
    const monthlyPlan = plans.find((p) => p.name === 'Premium Mensal');
    const annualPlan = plans.find((p) => p.name === 'Premium Anual');

    if (monthlyPlan && annualPlan) {
      const monthlyTotal = monthlyPlan.price * 12;
      const savings = monthlyTotal - annualPlan.price;
      return savings;
    }
    return 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className={`${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
            Carregando planos premium...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-blue-800 py-20">
        {/* Elementos decorativos */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-32 h-32 bg-white/10 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-24 h-24 bg-purple-300/20 rounded-full blur-lg animate-bounce"></div>
          <div
            className="absolute bottom-32 left-1/4 w-40 h-40 bg-blue-300/10 rounded-full blur-2xl animate-pulse"
            style={{ animationDelay: '1s' }}
          ></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center p-4 bg-white/10 backdrop-blur-sm rounded-2xl mb-8">
            <Crown className="w-8 h-8 text-yellow-300 mr-2" />
            <span className="text-white font-semibold">Premium</span>
          </div>

          <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            Destaque-se da
            <span className="block bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
              concorrência
            </span>
          </h1>

          <p className="text-xl lg:text-2xl text-blue-100 mb-10 max-w-3xl mx-auto leading-relaxed">
            Acesse recursos premium e crie currículos que realmente impressionam
            recrutadores
          </p>

          {/* Status da assinatura */}
          {hasActiveSubscription() ? (
            <div className="inline-flex items-center space-x-3 bg-green-500/20 backdrop-blur-sm border border-green-400/30 text-green-100 px-8 py-4 rounded-2xl mb-8">
              <CheckCircle className="w-6 h-6" />
              <span className="text-lg font-semibold">Você já é Premium!</span>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <button
                onClick={() => handleSelectPlan(monthlyPlan)}
                disabled={loading || !monthlyPlan}
                className="group bg-white text-blue-700 px-8 py-4 rounded-2xl font-semibold text-lg shadow-2xl hover:shadow-3xl transform hover:-translate-y-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <span className="flex items-center space-x-3">
                  <Crown className="w-6 h-6" />
                  <span>
                    {loading
                      ? 'Carregando...'
                      : monthlyPlan
                      ? 'Começar Premium'
                      : 'Plano Indisponível'}
                  </span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Planos de Assinatura */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2
              className={`text-4xl lg:text-5xl font-bold mb-6 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}
            >
              Escolha seu{' '}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                plano ideal
              </span>
            </h2>
            <p
              className={`text-xl max-w-3xl mx-auto ${
                isDark ? 'text-gray-300' : 'text-gray-600'
              }`}
            >
              Opções flexíveis para todas as necessidades profissionais
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Download Avulso */}
            <div
              className={`relative rounded-3xl p-8 transition-all duration-300 hover:scale-105 ${
                isDark
                  ? 'bg-gray-800 border-gray-700'
                  : 'bg-white border-gray-200'
              } border-2 shadow-xl hover:shadow-2xl`}
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Download className="w-8 h-8 text-white" />
                </div>
                <h3
                  className={`text-2xl font-bold mb-3 ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}
                >
                  Download Avulso
                </h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                    R$ 0,50
                  </span>
                  <p
                    className={`text-sm mt-1 ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}
                  >
                    por currículo
                  </p>
                </div>
                <p
                  className={`text-sm mb-8 ${
                    isDark ? 'text-gray-300' : 'text-gray-600'
                  }`}
                >
                  Perfeito para quem precisa baixar apenas um currículo
                  específico
                </p>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-3" />
                    <span
                      className={isDark ? 'text-gray-300' : 'text-gray-700'}
                    >
                      1 download em PDF
                    </span>
                  </div>
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-3" />
                    <span
                      className={isDark ? 'text-gray-300' : 'text-gray-700'}
                    >
                      Alta qualidade
                    </span>
                  </div>
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-3" />
                    <span
                      className={isDark ? 'text-gray-300' : 'text-gray-700'}
                    >
                      Sem mensalidades
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleSingleDownload}
                  disabled
                  className="pointer-events-none w-full py-4 px-6 rounded-xl font-bold text-white transition-all duration-200 transform bg-gradient-to-r from-orange-500 to-red-500 opacity-60 cursor-not-allowed"
                >
                  Disponivel em Meus Currículos
                </button>
              </div>
            </div>

            {/* Premium Mensal */}
            <div
              className={`relative rounded-3xl p-8 transition-all duration-300 hover:scale-105 ${
                isDark
                  ? 'bg-gray-800 border-purple-500'
                  : 'bg-white border-purple-500'
              } border-2 shadow-xl hover:shadow-2xl`}
            >
              {/* Badge Popular */}
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm px-6 py-2 rounded-full font-bold flex items-center shadow-lg">
                  <Star className="w-4 h-4 mr-1 fill-current" />
                  MAIS POPULAR
                </span>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Crown className="w-8 h-8 text-white" />
                </div>
                <h3
                  className={`text-2xl font-bold mb-3 ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}
                >
                  Premium Mensal
                </h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold bg-gradient-to-r from-purple-500 to-purple-600 bg-clip-text text-transparent">
                    R$ 29,90
                  </span>
                  <p
                    className={`text-sm mt-1 ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}
                  >
                    por mês
                  </p>
                </div>
                <p
                  className={`text-sm mb-8 ${
                    isDark ? 'text-gray-300' : 'text-gray-600'
                  }`}
                >
                  Ideal para profissionais que buscam flexibilidade
                </p>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center text-sm">
                    <Infinity className="w-4 h-4 text-purple-500 mr-3" />
                    <span
                      className={isDark ? 'text-gray-300' : 'text-gray-700'}
                    >
                      Downloads ilimitados
                    </span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Palette className="w-4 h-4 text-purple-500 mr-3" />
                    <span
                      className={isDark ? 'text-gray-300' : 'text-gray-700'}
                    >
                      Todos os templates premium
                    </span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Headphones className="w-4 h-4 text-purple-500 mr-3" />
                    <span
                      className={isDark ? 'text-gray-300' : 'text-gray-700'}
                    >
                      Suporte prioritário
                    </span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Sparkles className="w-4 h-4 text-purple-500 mr-3" />
                    <span
                      className={isDark ? 'text-gray-300' : 'text-gray-700'}
                    >
                      Personalização avançada
                    </span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Rocket className="w-4 h-4 text-purple-500 mr-3" />
                    <span
                      className={isDark ? 'text-gray-300' : 'text-gray-700'}
                    >
                      Novidades em primeira mão
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleMonthlyPlan}
                  disabled={loading}
                  className="w-full py-4 px-6 rounded-xl font-bold text-white transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r from-purple-500 to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? 'Carregando...' : 'Assinar Mensal'}
                </button>
              </div>
            </div>

            {/* Premium Anual */}
            <div
              className={`relative rounded-3xl p-8 transition-all duration-300 hover:scale-105 ${
                isDark
                  ? 'bg-gray-800 border-green-500'
                  : 'bg-white border-green-500'
              } border-2 shadow-xl hover:shadow-2xl`}
            >
              {/* Badge Desconto */}
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm px-6 py-2 rounded-full font-bold flex items-center shadow-lg">
                  <Percent className="w-4 h-4 mr-1" />
                  25% DESCONTO
                </span>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Gift className="w-8 h-8 text-white" />
                </div>
                <h3
                  className={`text-2xl font-bold mb-3 ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}
                >
                  Premium Anual
                </h3>
                <div className="mb-6">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <span className="text-lg line-through text-gray-400">
                      R$ 358,80
                    </span>
                    <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                      -25%
                    </span>
                  </div>
                  <span className="text-4xl font-bold bg-gradient-to-r from-green-500 to-green-600 bg-clip-text text-transparent">
                    R$ 269,10
                  </span>
                  <p
                    className={`text-sm mt-1 ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}
                  >
                    por ano
                  </p>
                  <p className="text-sm font-semibold text-green-600 mt-2">
                    Economize {formatPrice(calculateAnnualSavings())}
                  </p>
                </div>
                <p
                  className={`text-sm mb-8 ${
                    isDark ? 'text-gray-300' : 'text-gray-600'
                  }`}
                >
                  Melhor custo-benefício para uso contínuo
                </p>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center text-sm">
                    <Infinity className="w-4 h-4 text-green-500 mr-3" />
                    <span
                      className={isDark ? 'text-gray-300' : 'text-gray-700'}
                    >
                      Downloads ilimitados
                    </span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Calendar className="w-4 h-4 text-green-500 mr-3" />
                    <span
                      className={isDark ? 'text-gray-300' : 'text-gray-700'}
                    >
                      12 meses de acesso
                    </span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Gift className="w-4 h-4 text-green-500 mr-3" />
                    <span
                      className={isDark ? 'text-gray-300' : 'text-gray-700'}
                    >
                      25% de desconto
                    </span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Crown className="w-4 h-4 text-green-500 mr-3" />
                    <span
                      className={isDark ? 'text-gray-300' : 'text-gray-700'}
                    >
                      Todos os recursos premium
                    </span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Shield className="w-4 h-4 text-green-500 mr-3" />
                    <span
                      className={isDark ? 'text-gray-300' : 'text-gray-700'}
                    >
                      Suporte VIP
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleAnnualPlan}
                  disabled={loading}
                  className="w-full py-4 px-6 rounded-xl font-bold text-white transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r from-green-500 to-green-600 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? 'Carregando...' : 'Assinar por R$ 269,10/ano'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Premium */}
      <section className={`py-20 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2
              className={`text-4xl lg:text-5xl font-bold mb-6 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}
            >
              Recursos{' '}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                exclusivos
              </span>
            </h2>
            <p
              className={`text-xl max-w-3xl mx-auto ${
                isDark ? 'text-gray-300' : 'text-gray-600'
              }`}
            >
              Tudo que você precisa para criar currículos profissionais
              impressionantes
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {premiumFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className={`group p-8 rounded-3xl transition-all duration-300 hover:scale-105 ${
                    isDark
                      ? 'bg-gray-700 hover:bg-gray-600'
                      : 'bg-gray-50 hover:bg-white'
                  } shadow-lg hover:shadow-xl`}
                >
                  <div
                    className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                  >
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3
                    className={`text-xl font-bold mb-4 text-center ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    {feature.title}
                  </h3>
                  <p
                    className={`text-center ${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}
                  >
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        selectedPlan={selectedPlan}
        resumeId={null}
        onSuccess={() => {
          setShowPaymentModal(false);
          // Recarregar dados se necessário
        }}
      />
    </div>
  );
}

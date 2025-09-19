import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePayment } from '../contexts/PaymentContext';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { getTemplateColor } from '../utils/templateColors';
import PaymentModal from './PaymentModal';
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  Download,
  Share2,
  FileText,
  Calendar,
  User,
  Search,
  Star,
  Clock,
  DownloadCloud,
  Link,
  Copy,
  CheckCircle,
  Sparkles,
  Award,
  Briefcase,
  GraduationCap,
  Languages,
  Code,
  Palette,
  BarChart3,
  HeartHandshake,
  DollarSign,
  Stethoscope,
  Filter,
  X,
  ChevronDown,
  Menu,
  Grid,
  List,
  Crown,
  Lock,
} from 'lucide-react';

// Mapeamento de ícones por categoria de template
const TEMPLATE_ICONS = {
  'dev-frontend': Code,
  'marketing-digital': BarChart3,
  'designer-ux': Palette,
  'gerente-projetos': Briefcase,
  'analista-dados': BarChart3,
  'vendas-comercial': DollarSign,
  'recursos-humanos': HeartHandshake,
  'contador-financeiro': DollarSign,
  enfermeira: Stethoscope,
  default: FileText,
};

// Cores por categoria
const TEMPLATE_COLORS = {
  'dev-frontend': getTemplateColor('dev-frontend').gradient,
  'marketing-digital': getTemplateColor('marketing-digital').gradient,
  'designer-ux': getTemplateColor('designer-ux').gradient,
  'gerente-projetos': getTemplateColor('gerente-projetos').gradient,
  'analista-dados': getTemplateColor('analista-dados').gradient,
  'vendas-comercial': getTemplateColor('vendas-comercial').gradient,
  'recursos-humanos': getTemplateColor('recursos-humanos').gradient,
  'contador-financeiro': getTemplateColor('contador-financeiro').gradient,
  enfermeira: getTemplateColor('enfermeira').gradient,
  'advogado-juridico': getTemplateColor('advogado-juridico').gradient,
  'arquiteto-design': getTemplateColor('arquiteto-design').gradient,
  'professor-educador': getTemplateColor('professor-educador').gradient,
  'engenheiro-civil': getTemplateColor('engenheiro-civil').gradient,
  'psicologo-clinico': getTemplateColor('psicologo-clinico').gradient,
  default: 'from-gray-500 to-gray-600',
};

// Nomes amigáveis para templates
const TEMPLATE_NAMES = {
  'dev-frontend': 'Desenvolvedor',
  'marketing-digital': 'Marketing',
  'designer-ux': 'Design UX/UI',
  'gerente-projetos': 'Gerente',
  'analista-dados': 'Analista',
  'vendas-comercial': 'Vendas',
  'recursos-humanos': 'RH',
  'contador-financeiro': 'Contabilidade',
  enfermeira: 'Enfermagem',
};

export default function Dashboard() {
  const { user } = useAuth();
  const { hasActiveSubscription, canDownloadResume, plans } = usePayment();
  const navigate = useNavigate();
  const [curriculos, setCurriculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentType, setPaymentType] = useState('subscription');
  const [selectedResumeId, setSelectedResumeId] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showSubscriptionBanner, setShowSubscriptionBanner] = useState(true);

  const [position, setPosition] = useState({ x: 20, y: 80 });
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    setDragging(true);
    setOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!dragging) return;
      setPosition({
        x: e.clientX - offset.x,
        y: e.clientY - offset.y,
      });
    };

    const handleMouseUp = () => setDragging(false);

    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging, offset]);

  useEffect(() => {
    if (user) {
      fetchCurriculos();
    }
  }, [user]);

  // Adicione este useEffect para implementar a funcionalidade de arrastar
  useEffect(() => {
    if (!hasActiveSubscription() && showSubscriptionBanner) {
      const banner = document.querySelector('.draggable-banner');
      if (!banner) return;

      let isDragging = false;
      let startX, startY, initialX, initialY;
      let currentX = 0,
        currentY = 0;

      const startDrag = (e) => {
        e.preventDefault();
        isDragging = true;

        // Suporte para mouse e touch
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);

        startX = clientX;
        startY = clientY;

        // Pegar posição atual do elemento
        const rect = banner.getBoundingClientRect();
        initialX = rect.left;
        initialY = rect.top;

        banner.style.transition = 'none';
        banner.style.cursor = 'grabbing';
        banner.style.zIndex = '9999';

        document.addEventListener('mousemove', drag, { passive: false });
        document.addEventListener('touchmove', drag, { passive: false });
        document.addEventListener('mouseup', stopDrag);
        document.addEventListener('touchend', stopDrag);

        // Prevenir seleção de texto
        document.body.style.userSelect = 'none';
      };

      const drag = (e) => {
        if (!isDragging) return;
        e.preventDefault();

        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);

        currentX = clientX - startX;
        currentY = clientY - startY;

        const newX = initialX + currentX;
        const newY = initialY + currentY;

        // Limitar o movimento dentro da viewport
        const maxX = window.innerWidth - banner.offsetWidth;
        const maxY = window.innerHeight - banner.offsetHeight;

        const constrainedX = Math.max(0, Math.min(newX, maxX));
        const constrainedY = Math.max(0, Math.min(newY, maxY));

        // Usar transform ao invés de left/right/top/bottom para melhor performance
        banner.style.transform = `translate(${constrainedX - initialX}px, ${
          constrainedY - initialY
        }px)`;
      };

      const stopDrag = () => {
        isDragging = false;
        banner.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        banner.style.cursor = 'move';
        banner.style.zIndex = '40';

        document.removeEventListener('mousemove', drag);
        document.removeEventListener('touchmove', drag);
        document.removeEventListener('mouseup', stopDrag);
        document.removeEventListener('touchend', stopDrag);

        // Restaurar seleção de texto
        document.body.style.userSelect = '';
      };

      // Event listeners
      banner.addEventListener('mousedown', startDrag);
      banner.addEventListener('touchstart', startDrag, { passive: false });

      // Inicializar cursor
      banner.style.cursor = 'move';

      return () => {
        if (banner) {
          banner.removeEventListener('mousedown', startDrag);
          banner.removeEventListener('touchstart', startDrag);
        }
        document.removeEventListener('mousemove', drag);
        document.removeEventListener('touchmove', drag);
        document.removeEventListener('mouseup', stopDrag);
        document.removeEventListener('touchend', stopDrag);
        document.body.style.userSelect = '';
      };
    }
  }, [hasActiveSubscription, showSubscriptionBanner]);

  const fetchCurriculos = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('curriculos')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCurriculos(data || []);
    } catch (error) {
      console.error('Erro ao buscar currículos:', error);
      showNotification('Erro ao carregar currículos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = await showDeleteConfirmation();
    if (!confirmed) return;

    try {
      const { error } = await supabase
        .from('curriculos')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      setCurriculos((prev) => prev.filter((c) => c.id !== id));
      showNotification('Currículo excluído com sucesso!', 'success');
    } catch (error) {
      console.error('Erro ao excluir currículo:', error);
      showNotification('Erro ao excluir currículo', 'error');
    }
  };

  const showDeleteConfirmation = () => {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.className =
        'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
      modal.innerHTML = `
        <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full shadow-2xl animate-scale-in">
          <div class="text-center">
            <div class="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
              </svg>
            </div>
            <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">Excluir Currículo</h3>
            <p class="text-gray-600 dark:text-gray-300 mb-6">Tem certeza que deseja excluir este currículo? Esta ação não pode ser desfeita.</p>
            <div class="flex space-x-3">
              <button id="cancel-delete" class="flex-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-3 px-6 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 font-medium">
                Cancelar
              </button>
              <button id="confirm-delete" class="flex-1 bg-red-600 text-white py-3 px-6 rounded-xl hover:bg-red-700 transition-all duration-200 font-medium shadow-lg hover:shadow-red-500/25">
                Excluir
              </button>
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(modal);

      const cancelBtn = modal.querySelector('#cancel-delete');
      const confirmBtn = modal.querySelector('#confirm-delete');

      const cleanup = () => {
        if (modal.parentNode) {
          modal.parentNode.removeChild(modal);
        }
      };

      cancelBtn.onclick = () => {
        cleanup();
        resolve(false);
      };

      confirmBtn.onclick = () => {
        cleanup();
        resolve(true);
      };

      modal.onclick = (e) => {
        if (e.target === modal) {
          cleanup();
          resolve(false);
        }
      };
    });
  };

  const showNotification = (message, type = 'info') => {
    const colors = {
      success:
        'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-200',
      error:
        'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200',
      info: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-200',
    };

    const icons = {
      success: '✓',
      error: '⚠',
      info: 'ℹ',
    };

    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 ${colors[type]} border rounded-xl p-4 shadow-lg z-50 transition-all duration-300 transform translate-x-32`;
    notification.innerHTML = `
      <div class="flex items-center space-x-3">
        <div class="w-5 h-5 flex items-center justify-center">${icons[type]}</div>
        <p class="text-sm font-medium">${message}</p>
      </div>
    `;

    document.body.appendChild(notification);

    // Animação de entrada
    setTimeout(() => {
      notification.style.transform = 'translateX(0)';
    }, 10);

    setTimeout(() => {
      if (notification.parentNode) {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(32px)';
        setTimeout(() => {
          if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
          }
        }, 300);
      }
    }, 3000);
  };

  const handleEdit = (id) => {
    navigate(`/edit-resume/${id}`);
  };

  const handleView = (id) => {
    navigate(`/preview/${id}`);
  };

  const handleDownload = async (curriculo) => {
    // Sempre redirecionar para a página de preview
    // A verificação de permissões será feita lá
    navigate(`/preview/${curriculo.id}`);
  };

  const handleSubscribe = () => {
    // Encontrar o plano mensal
    const monthlyPlan = plans?.find(
      (plan) =>
        plan.name?.toLowerCase().includes('mensal') ||
        plan.duration_months === 1
    );

    setSelectedPlan(monthlyPlan || null);
    setPaymentType('subscription');
    setShowPaymentModal(true);
  };

  const handleShare = async (curriculo) => {
    try {
      const shareId = Math.random().toString(36).substring(2, 15);

      const { error } = await supabase
        .from('curriculos')
        .update({ share_id: shareId })
        .eq('id', curriculo.id)
        .eq('user_id', user.id);

      if (error) throw error;

      const shareUrl = `${window.location.origin}/public/${shareId}`;

      if (navigator.share) {
        await navigator.share({
          title: `Currículo - ${curriculo.dados?.nome || 'Sem título'}`,
          text: 'Confira meu currículo profissional',
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        showNotification(
          'Link copiado para a área de transferência!',
          'success'
        );
      }
    } catch (error) {
      console.error('Erro ao compartilhar:', error);
      showNotification('Erro ao compartilhar', 'error');
    }
  };

  const getTemplateIcon = (templateId) => {
    const IconComponent = TEMPLATE_ICONS[templateId] || TEMPLATE_ICONS.default;
    return <IconComponent className="w-5 h-5" />;
  };

  const getTemplateGradient = (templateId) => {
    const colors = getTemplateColor(templateId);
    return colors.gradient;
  };

  const getTemplateName = (templateId) => {
    return TEMPLATE_NAMES[templateId] || 'Outro';
  };

  const getTemplateStats = (curriculo) => {
    const dados = curriculo.dados || {};
    return {
      experiencias: dados.experiencias?.length || 0,
      educacao: dados.educacao?.length || 0,
      habilidades: dados.habilidades?.filter((h) => h && h.trim()).length || 0,
      idiomas: dados.idiomas?.filter((i) => i.idioma).length || 0,
    };
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredCurriculos = curriculos
    .filter((curriculo) => {
      const matchesSearch =
        curriculo.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        curriculo.dados?.nome?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === 'all' || curriculo.template === selectedCategory;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at) - new Date(a.created_at);
        case 'oldest':
          return new Date(a.created_at) - new Date(b.created_at);
        case 'name':
          return (a.titulo || '').localeCompare(b.titulo || '');
        default:
          return 0;
      }
    });

  // Componente de loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Carregando seus currículos...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header Mobile */}
      <div className="lg:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 mr-2 text-gray-600 dark:text-gray-300"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              Meus Currículos
            </h1>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              className="p-2 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
            >
              {viewMode === 'grid' ? (
                <List className="w-5 h-5" />
              ) : (
                <Grid className="w-5 h-5" />
              )}
            </button>
            <button
              onClick={() => navigate('/templates')}
              className="p-2 bg-blue-600 text-white rounded-lg"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search Bar Mobile */}
        <div className="px-4 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar currículos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
        </div>

        {/* Mobile Filters Toggle */}
        <div className="px-4 pb-4">
          <button
            onClick={() => setIsFiltersOpen(!isFiltersOpen)}
            className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl"
            aria-expanded={isFiltersOpen}
          >
            <span className="text-gray-700 dark:text-gray-300">Filtros</span>
            <ChevronDown
              className={`w-5 h-5 transition-transform ${
                isFiltersOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* Mobile Filters Panel */}
        {isFiltersOpen && (
          <div className="px-4 pb-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Categoria
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="all">Todos</option>
                  <option value="dev-frontend">Desenvolvedor</option>
                  <option value="marketing-digital">Marketing</option>
                  <option value="designer-ux">Design</option>
                  <option value="gerente-projetos">Gestão</option>
                  <option value="analista-dados">Dados</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Ordenar por
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="newest">Mais recentes</option>
                  <option value="oldest">Mais antigos</option>
                  <option value="name">A-Z</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header Desktop */}
        <div className="hidden lg:block mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                Meus Currículos
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Gerencie e visualize todos os seus currículos profissionais
              </p>
            </div>

            <button
              onClick={() => navigate('/templates')}
              className="group relative inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 transition-all duration-300 shadow-2xl hover:shadow-3xl transform hover:-translate-y-0.5"
            >
              <Plus className="w-6 h-6 mr-3 transition-transform group-hover:rotate-90" />
              <span className="text-lg">Novo Currículo</span>
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-2xl"></div>
            </button>
          </div>
        </div>

        {/* Stats Desktop */}
        <div className="hidden lg:grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-xl mr-4">
                <FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {curriculos.length}
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  Total de currículos
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-xl mr-4">
                <Clock className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {
                    curriculos.filter((c) => c.updated_at !== c.created_at)
                      .length
                  }
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  Editados recentemente
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-xl mr-4">
                <Sparkles className="w-8 h-8 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {new Set(curriculos.map((c) => c.template)).size}
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  Templates diferentes
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters Desktop */}
        <div className="hidden lg:block bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Buscar por nome, título ou conteúdo..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200"
              >
                <option value="all">Todos os templates</option>
                <option value="dev-frontend">Desenvolvedor</option>
                <option value="marketing-digital">Marketing</option>
                <option value="designer-ux">Design</option>
                <option value="gerente-projetos">Gestão</option>
                <option value="analista-dados">Dados</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200"
              >
                <option value="newest">Mais recentes</option>
                <option value="oldest">Mais antigos</option>
                <option value="name">Ordem alfabética</option>
              </select>

              <div className="flex bg-gray-100 dark:bg-gray-700 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg ${
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-gray-600 shadow-sm'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  <Grid className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-gray-600 shadow-sm'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  <List className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Currículos Grid/List */}
        {filteredCurriculos.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Search className="w-12 h-12 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {searchTerm || selectedCategory !== 'all'
                ? 'Nenhum currículo encontrado'
                : 'Nenhum currículo ainda'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
              {searchTerm || selectedCategory !== 'all'
                ? 'Tente ajustar sua busca ou criar um novo currículo'
                : 'Comece criando seu primeiro currículo profissional'}
            </p>
            <button
              onClick={() => navigate('/templates')}
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <Plus className="w-6 h-6 mr-2" />
              Criar Primeiro Currículo
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredCurriculos.map((curriculo) => {
              const stats = getTemplateStats(curriculo);
              const gradient = getTemplateGradient(curriculo.template);

              return (
                <div
                  key={curriculo.id}
                  className="group bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 overflow-hidden transform hover:-translate-y-1"
                >
                  {/* Header com gradient */}
                  <div className={`h-3 bg-gradient-to-r ${gradient}`}></div>

                  {/* Content */}
                  <div className="p-5">
                    {/* Template Icon and Title */}
                    <div className="flex items-center mb-4">
                      <div
                        className={`p-2 bg-gradient-to-r ${gradient} rounded-lg mr-3 text-white`}
                      >
                        {getTemplateIcon(curriculo.template)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate">
                          {curriculo.titulo || 'Currículo sem título'}
                        </h3>
                        {curriculo.dados?.nome && (
                          <p className="text-gray-600 dark:text-gray-400 truncate text-sm">
                            {curriculo.dados.nome}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                        <Briefcase className="w-3 h-3 mr-1" />
                        {stats.experiencias} exp.
                      </div>
                      <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                        <GraduationCap className="w-3 h-3 mr-1" />
                        {stats.educacao} educ.
                      </div>
                      <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                        <Award className="w-3 h-3 mr-1" />
                        {stats.habilidades} hab.
                      </div>
                      <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                        <Languages className="w-3 h-3 mr-1" />
                        {stats.idiomas} idiomas
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-4">
                      <Calendar className="w-3 h-3 mr-1" />
                      <span>Criado em {formatDate(curriculo.created_at)}</span>
                    </div>

                    {/* Actions */}
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleView(curriculo.id)}
                        className="flex-1 flex items-center justify-center px-3 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 text-sm"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Visualizar
                      </button>

                      <button
                        onClick={() => handleDownload(curriculo)}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all duration-200"
                        title="Download"
                      >
                        {hasActiveSubscription() ? (
                          <Download className="w-4 h-4" />
                        ) : (
                          <Lock className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        onClick={() => handleEdit(curriculo.id)}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleShare(curriculo)}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all duration-200"
                        title="Compartilhar"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(curriculo.id)}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-200"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            {filteredCurriculos.map((curriculo) => {
              const stats = getTemplateStats(curriculo);
              const gradient = getTemplateGradient(curriculo.template);

              return (
                <div
                  key={curriculo.id}
                  className="border-b border-gray-200 dark:border-gray-700 last:border-b-0"
                >
                  <div className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center flex-1 min-w-0">
                        <div
                          className={`p-2 bg-gradient-to-r ${gradient} rounded-lg mr-3 text-white`}
                        >
                          {getTemplateIcon(curriculo.template)}
                        </div>

                        <div className="flex-1 min-w-0 mr-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                            {curriculo.titulo || 'Currículo sem título'}
                          </h3>
                          {curriculo.dados?.nome && (
                            <p className="text-gray-600 dark:text-gray-400 truncate text-sm">
                              {curriculo.dados.nome}
                            </p>
                          )}
                          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-1">
                            <Calendar className="w-3 h-3 mr-1" />
                            <span>
                              Criado em {formatDate(curriculo.created_at)}
                            </span>
                            <span className="mx-2">•</span>
                            <span>{getTemplateName(curriculo.template)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleView(curriculo.id)}
                          className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="Visualizar"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDownload(curriculo)}
                          className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="Download"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleEdit(curriculo.id)}
                          className="p-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleShare(curriculo)}
                          className="p-2 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                          title="Compartilhar"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(curriculo.id)}
                          className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Stats for list view */}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-600">
                      <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                        <span className="flex items-center">
                          <Briefcase className="w-3 h-3 mr-1" />
                          {stats.experiencias} experiências
                        </span>
                        <span className="flex items-center">
                          <GraduationCap className="w-3 h-3 mr-1" />
                          {stats.educacao} formações
                        </span>
                        <span className="flex items-center">
                          <Award className="w-3 h-3 mr-1" />
                          {stats.habilidades} habilidades
                        </span>
                        <span className="flex items-center">
                          <Languages className="w-3 h-3 mr-1" />
                          {stats.idiomas} idiomas
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Subscription Banner Aprimorado - Arrastrável e Melhorado */}
      {!hasActiveSubscription() && showSubscriptionBanner && (
        <div
          className="max-w-xs md:max-w-sm bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-600 
                 text-white p-5 md:p-6 rounded-3xl shadow-2xl z-40 border border-white/10 
                 backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:shadow-3xl 
                 cursor-move select-none"
          style={{
            position: 'fixed',
            left: position.x,
            top: position.y,
          }}
          onMouseDown={handleMouseDown}
        >
          {/* Efeito de brilho animado */}
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pulse"></div>

          {/* Partículas decorativas */}
          <div className="absolute top-2 left-2 w-1 h-1 bg-yellow-300 rounded-full animate-ping"></div>
          <div className="absolute top-4 right-8 w-1 h-1 bg-blue-300 rounded-full animate-ping animation-delay-150"></div>
          <div className="absolute bottom-6 left-6 w-1 h-1 bg-purple-300 rounded-full animate-ping animation-delay-300"></div>

          {/* Botão de fechar redesenhado */}
          <button
            onClick={() => setShowSubscriptionBanner(false)}
            className="absolute -top-3 -right-3 w-8 h-8 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-110 hover:rotate-90 z-50 shadow-lg hover:shadow-red-500/25 group"
            aria-label="Fechar banner"
          >
            <X className="w-4 h-4 group-hover:rotate-180 transition-transform duration-300" />
          </button>

          {/* Badge premium animado */}
          <div className="absolute -top-3 -left-3 w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center animate-bounce shadow-lg">
            <Crown className="w-4 h-4 text-yellow-800" />
          </div>

          {/* Conteúdo principal */}
          <div className="relative z-10">
            {/* Header com ícone e título */}
            <div className="flex items-start space-x-3 mb-3">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0 backdrop-blur-sm border border-white/10">
                <Sparkles className="w-6 h-6 text-yellow-300 animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-base md:text-lg mb-1 bg-gradient-to-r from-yellow-300 to-white bg-clip-text text-transparent">
                  Premium Unlock
                </h4>
                <p className="text-sm md:text-base opacity-95 leading-tight">
                  Downloads ilimitados por apenas
                </p>
                <p className="text-lg md:text-xl font-bold text-yellow-300 animate-pulse">
                  R$ 29,90/mês
                </p>
              </div>
            </div>

            {/* Benefícios em tags */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              <span className="text-xs bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10 flex items-center">
                <Download className="w-3 h-3 mr-1" />
                Downloads Ilimitados
              </span>
              <span className="text-xs bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm px-3 py-1.5 rounded-full border border-green-400/20 flex items-center">
                <CheckCircle className="w-3 h-3 mr-1" />
                Sem Anúncios
              </span>
              <span className="text-xs bg-gradient-to-r from-orange-500/20 to-red-500/20 backdrop-blur-sm px-3 py-1.5 rounded-full border border-orange-400/20 flex items-center animate-pulse">
                <Star className="w-3 h-3 mr-1" />
                25% OFF
              </span>
            </div>

            {/* Progress bar simulada */}
            <div className="mb-4">
              <div className="flex justify-between text-xs mb-1">
                <span className="opacity-80">Oferta limitada</span>
                <span className="text-yellow-300 font-medium">
                  72% restante
                </span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full w-3/4 animate-pulse shadow-inner"></div>
              </div>
            </div>

            {/* Botões de ação */}
            <div className="flex gap-2">
              <button
                onClick={() => navigate('/premium')}
                className="flex-1 bg-white/90 hover:bg-white text-purple-700 py-3 px-4 rounded-xl text-sm font-bold transition-all duration-300 transform hover:scale-105 hover:shadow-lg backdrop-blur-sm border border-white/20"
              >
                Ver Detalhes
              </button>
              <button
                onClick={handleSubscribe}
                className="flex-1 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-purple-900 py-3 px-4 rounded-xl text-sm font-bold transition-all duration-300 transform hover:scale-105 hover:shadow-lg shadow-yellow-400/25"
              >
                Assinar Agora
              </button>
            </div>

            {/* Indicador de arrasto */}
            <div className="absolute top-1 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-white/30 rounded-full"></div>
          </div>

          {/* Glow effect */}
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-purple-600/20 to-blue-600/20 blur-xl -z-10"></div>
        </div>
      )}

      {/* Floating Action Button para Mobile */}
      <button
        onClick={() => navigate('/templates')}
        className="fixed bottom-6 right-6 md:hidden w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-blue-500/50 z-40 flex items-center justify-center"
      >
        <Plus className="w-6 h-6" />
      </button>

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

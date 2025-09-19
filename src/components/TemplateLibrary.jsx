import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useThemeContext } from '../contexts/ThemeContext';
import { resumeTemplates, templateCategories } from '../data/resumeTemplates';
import {
  ArrowLeft,
  Search,
  Eye,
  Edit3,
  Star,
  Users,
  Clock,
  CheckCircle,
  Sparkles,
  Crown,
  X,
  ChevronDown,
  ChevronLeft, // ADICIONADO
  ChevronRight, // ADICIONADO
  Grid,
  List,
  FileText,
  Code,
  Palette,
  BarChart3,
  DollarSign,
  HeartHandshake,
  Stethoscope,
  TrendingUp,
  Globe,
  Rocket,
  Smartphone,
  Image,
  Settings,
  Plus,
  Download,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  Heart,
  ExternalLink,
} from 'lucide-react';

// Mapeamento de cores por categoria
const getCategoryColor = (category) => {
  const categoryColors = {
    tech: 'from-blue-500 to-blue-600',
    marketing: 'from-purple-500 to-pink-500',
    creative: 'from-green-500 to-emerald-500',
    management: 'from-indigo-500 to-purple-500',
    data: 'from-orange-500 to-red-500',
    sales: 'from-green-500 to-teal-500',
    hr: 'from-pink-500 to-rose-500',
    finance: 'from-blue-600 to-indigo-600',
    healthcare: 'from-teal-500 to-cyan-500',
  };
  return categoryColors[category] || 'from-gray-500 to-gray-600';
};

// Mapeamento de ícones para categorias
const CATEGORY_ICONS = {
  all: FileText,
  tech: Code,
  marketing: BarChart3,
  creative: Palette,
  management: Crown,
  data: TrendingUp,
  sales: DollarSign,
  hr: HeartHandshake,
  finance: DollarSign,
  healthcare: Stethoscope,
};

// Função para obter o caminho da imagem do template
const getTemplateImagePath = (templateId, imageName) => {
  return `/templates/${templateId}/${imageName}`;
};

// Componente de Template Card - CORRIGIDO
const TemplateCard = ({
  template,
  isDark,
  viewMode,
  onPreview,
  onUseTemplate,
  textPrimaryClass,
  textSecondaryClass,
  textMutedClass,
  isAdmin = false,
  onEditTemplate,
}) => {
  const IconComponent = CATEGORY_ICONS[template.category] || FileText;
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  const categoryGradient = getCategoryColor(template.category);

  // Obter o caminho da imagem do template da pasta public
  const templateImagePath = template.previewImage
    ? getTemplateImagePath(template.id, template.previewImage)
    : null;

  // Função de preview com melhor handling de eventos - CORRIGIDA
  const handlePreviewClick = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      onPreview(template);
    },
    [template, onPreview]
  );

  // Função de uso do template
  const handleUseClick = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      onUseTemplate(template);
    },
    [template, onUseTemplate]
  );

  // Função de edição do template - CORRIGIDA
  const handleEditClick = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      onEditTemplate(template);
    },
    [template, onEditTemplate]
  );

  return (
    <div
      className={`group relative rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer transform hover:-translate-y-1 hover:shadow-lg ${
        isDark
          ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 hover:border-blue-500/30'
          : 'bg-gradient-to-br from-white to-gray-50 border-gray-200 hover:border-blue-300/30'
      } border shadow-md ${
        viewMode === 'list'
          ? 'flex flex-col md:flex-row'
          : 'h-full flex flex-col'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Preview Visual com Imagem - CORRIGIDO */}
      <div
        className={`relative ${
          viewMode === 'list' ? 'md:w-2/5' : 'h-56'
        } p-3 overflow-hidden flex-shrink-0`}
      >
        {/* Background com gradiente da categoria */}
        <div
          className={`absolute inset-0 bg-gradient-to-br ${categoryGradient} opacity-5`}
        />

        {/* Container da imagem do template */}
        <div
          className={`relative rounded-xl h-full shadow-md bg-gradient-to-br ${categoryGradient} transform transition-all duration-300 ${
            isHovered ? 'scale-105' : ''
          } overflow-hidden border border-white/10`}
        >
          {/* Imagem do template */}
          {templateImagePath ? (
            <div className="w-full h-full flex items-center justify-center overflow-hidden rounded-lg">
              <img
                src={templateImagePath}
                alt={template.name}
                className="w-full h-full object-cover transition-all duration-500"
                onLoad={() => setImageLoaded(true)}
                style={{
                  filter: imageLoaded ? 'none' : 'blur(4px)',
                  transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                }}
              />
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-lg">
              <div className="text-center p-4">
                <div
                  className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${categoryGradient} flex items-center justify-center`}
                >
                  <IconComponent className="w-6 h-6 text-white" />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                  Preview em breve
                </p>
              </div>
            </div>
          )}

          {/* Overlay de Ações - CORRIGIDO (sem blur) */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end justify-center p-4">
            <div className="flex space-x-2 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
              <button
                onClick={handlePreviewClick}
                className={`w-10 h-10 rounded-xl transition-all duration-300 hover:scale-110 active:scale-95 flex items-center justify-center shadow-lg ${
                  isDark
                    ? 'bg-gray-800/90 text-white hover:bg-gray-700'
                    : 'bg-white/90 text-gray-900 hover:bg-white'
                }`}
                title="Visualizar Template"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                onClick={handleUseClick}
                className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 hover:scale-110 active:scale-95 flex items-center justify-center shadow-lg"
                title="Usar Template"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              {isAdmin && (
                <button
                  onClick={handleEditClick}
                  className="w-10 h-10 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl hover:from-amber-700 hover:to-orange-700 transition-all duration-300 hover:scale-110 active:scale-95 flex items-center justify-center shadow-lg"
                  title="Editar Template"
                >
                  <Settings className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Badge de categoria - CORRIGIDO */}
        <div className="absolute top-3 left-3">
          <div
            className={`px-2 py-1 rounded-lg text-xs font-bold bg-gradient-to-r ${categoryGradient} text-white shadow-md`}
          >
            <IconComponent className="w-3 h-3 inline mr-1" />
            {
              templateCategories.find((cat) => cat.id === template.category)
                ?.name
            }
          </div>
        </div>

        {/* Badges especiais - CORRIGIDOS */}
        <div className="absolute top-3 right-3 flex flex-col gap-1">
          {template.isPremium && (
            <span className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs px-2 py-1 rounded-lg flex items-center shadow-md font-bold">
              <Crown className="w-3 h-3 mr-1" />
              Premium
            </span>
          )}
          {template.isNew && (
            <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs px-2 py-1 rounded-lg flex items-center shadow-md font-bold">
              <Sparkles className="w-3 h-3 mr-1" />
              Novo
            </span>
          )}
          {template.isPopular && (
            <span className="bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs px-2 py-1 rounded-lg flex items-center shadow-md font-bold">
              <Star className="w-3 h-3 mr-1" />
              Popular
            </span>
          )}
        </div>

        {/* Botão de favorito */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsLiked(!isLiked);
          }}
          className={`absolute bottom-3 right-3 w-8 h-8 rounded-lg transition-all duration-300 flex items-center justify-center ${
            isLiked
              ? 'bg-red-500 text-white shadow-md'
              : isDark
              ? 'bg-gray-800/80 text-gray-300 hover:bg-red-500 hover:text-white'
              : 'bg-white/90 text-gray-600 hover:bg-red-500 hover:text-white'
          }`}
        >
          <Heart className={`w-3 h-3 ${isLiked ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Informações do Template - CORRIGIDAS */}
      <div
        className={`p-4 flex-1 flex flex-col ${
          viewMode === 'list'
            ? 'md:border-l md:border-gray-200 dark:md:border-gray-700'
            : ''
        }`}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3
              className={`font-bold ${
                viewMode === 'list' ? 'text-xl' : 'text-lg'
              } ${textPrimaryClass} mb-2 group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 group-hover:bg-clip-text group-hover:text-transparent transition-all duration-300 leading-tight line-clamp-2`}
            >
              {template.name}
            </h3>
            <p
              className={`text-xs leading-relaxed mb-3 ${textSecondaryClass} opacity-80 line-clamp-2`}
            >
              {template.description}
            </p>
          </div>
        </div>

        {/* Estatísticas do Template - CORRIGIDAS */}
        <div className="flex items-center justify-between mb-3 p-2 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700">
          <div className="flex items-center space-x-3 text-xs">
            <div className="flex items-center space-x-1">
              <div className="w-6 h-6 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                <Star className="w-3 h-3 fill-current text-yellow-500" />
              </div>
              <div>
                <span className={`font-bold ${textPrimaryClass}`}>
                  {template.rating || '4.8'}
                </span>
                <p className="text-[10px] text-gray-500">Avaliação</p>
              </div>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Users className="w-3 h-3 text-blue-500" />
              </div>
              <div>
                <span className={`font-bold ${textPrimaryClass}`}>
                  {template.downloads || '2.1k'}
                </span>
                <p className="text-[10px] text-gray-500">Downloads</p>
              </div>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-6 h-6 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <Clock className="w-3 h-3 text-green-500" />
              </div>
              <div>
                <span className={`font-bold ${textPrimaryClass}`}>
                  {template.timeToComplete || '15min'}
                </span>
                <p className="text-[10px] text-gray-500">Tempo</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tags de características - CORRIGIDAS */}
        <div className="flex flex-wrap gap-1 mb-3">
          {(
            template.features?.slice(0, 3) || [
              'ATS Friendly',
              'Responsivo',
              'Personalizável',
            ]
          ).map((feature, index) => (
            <span
              key={index}
              className={`px-2 py-1 rounded-lg text-xs font-medium transition-all duration-300 ${
                isDark
                  ? 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <CheckCircle className="w-3 h-3 inline mr-1 text-green-500" />
              {feature}
            </span>
          ))}
        </div>

        {/* Ações - CORRIGIDAS */}
        <div className="flex flex-col sm:flex-row gap-2 mt-auto">
          <button
            onClick={handlePreviewClick}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-lg transition-all duration-300 text-xs font-semibold border hover:scale-105 active:scale-95 ${
              isDark
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white border-gray-600'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border-gray-200'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>Preview</span>
            <ExternalLink className="w-3 h-3" />
          </button>
          <button
            onClick={handleUseClick}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-lg text-white transition-all duration-300 bg-gradient-to-r ${categoryGradient} hover:brightness-110 shadow-md hover:shadow-lg font-semibold hover:scale-105 active:scale-95`}
          >
            <Edit3 className="w-3 h-3" />
            <span>Usar</span>
            <Rocket className="w-3 h-3" />
          </button>
        </div>

        {/* Indicador de qualidade */}
        <div className="mt-2 flex items-center justify-center">
          <div className="flex items-center space-x-1 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 px-2 py-1 rounded-lg">
            <CheckCircle className="w-3 h-3 text-green-500" />
            <span className="text-xs font-medium text-green-700 dark:text-green-300">
              Qualidade Premium
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Componente de Modal de Preview - CORRIGIDO (aumentado)
const PreviewModal = ({
  template,
  isDark,
  onClose,
  onUseTemplate,
  textPrimaryClass,
  textSecondaryClass,
}) => {
  if (!template) return null;

  const [currentView, setCurrentView] = useState('desktop');
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isRotated, setIsRotated] = useState(false);

  const categoryGradient = getCategoryColor(template.category);

  // Obter o caminho da imagem do template da pasta public
  const templateImagePath = template.previewImage
    ? getTemplateImagePath(template.id, template.previewImage)
    : null;

  // Funções para controle da imagem
  const zoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.1, 2));
  const zoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.1, 0.5));
  const resetZoom = () => setZoomLevel(1);
  const toggleRotate = () => setIsRotated((prev) => !prev);
  const toggleFullscreen = () => setIsFullscreen((prev) => !prev);

  // Efeito para resetar zoom e rotação ao mudar a visualização
  useEffect(() => {
    setZoomLevel(1);
    setIsRotated(false);
  }, [currentView]);

  // Efeito para lidar com a tecla Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isFullscreen, onClose]);

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div
        className={`rounded-2xl shadow-2xl w-full max-h-[90vh] overflow-hidden flex flex-col transition-all duration-300 ${
          isFullscreen ? 'fixed inset-0 rounded-none max-w-none' : 'max-w-6xl'
        } ${isDark ? 'bg-gray-900' : 'bg-white'}`}
      >
        {/* Header do Modal */}
        <div
          className={`p-5 border-b flex items-center justify-between bg-gradient-to-r ${categoryGradient} sticky top-0 z-10`}
        >
          <div className="text-white">
            <h3 className="text-2xl font-bold mb-1">{template.name}</h3>
            <p className="text-white/90 text-sm">{template.description}</p>
            <div className="flex items-center space-x-4 mt-2 text-sm">
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 fill-current text-yellow-300" />
                <span>{template.rating || '4.8'}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>{template.downloads || '2.1k'} downloads</span>
              </div>
            </div>
            <div className="flex items-center space-x-2 mt-2">
              <span className="text-sm bg-white/20 px-2 py-1 rounded">
                Categoria:{' '}
                {
                  templateCategories.find((cat) => cat.id === template.category)
                    ?.name
                }
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors text-white/80 hover:text-white hover:bg-white/10"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Controles de Visualização */}
        <div className="p-4 border-b bg-gray-50 dark:bg-gray-800 flex flex-wrap justify-between items-center gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCurrentView('mobile')}
              className={`px-4 py-2 rounded-lg transition-all flex items-center text-sm ${
                currentView === 'mobile'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
              }`}
            >
              <Smartphone className="w-4 h-4 mr-2" />
              Mobile
            </button>
            <button
              onClick={() => setCurrentView('desktop')}
              className={`px-4 py-2 rounded-lg transition-all flex items-center text-sm ${
                currentView === 'desktop'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
              }`}
            >
              <Globe className="w-4 h-4 mr-2" />
              Desktop
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={zoomIn}
              className="p-2 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-5 h-5" />
            </button>
            <button
              onClick={zoomOut}
              className="p-2 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-5 h-5" />
            </button>
            <button
              onClick={resetZoom}
              className="p-2 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              title="Reset Zoom"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              onClick={toggleRotate}
              className="p-2 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              title="Rotate"
            >
              <RotateCw className="w-5 h-5" />
            </button>
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-lg bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 className="w-5 h-5" />
              ) : (
                <Maximize2 className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Conteúdo do Preview - AUMENTADO */}
        <div className="flex-1 overflow-auto p-6 bg-gray-100 dark:bg-gray-900">
          <div className="flex justify-center items-center min-h-[500px]">
            <div
              className={`relative transition-all duration-300 ${
                currentView === 'mobile'
                  ? 'max-w-md w-full'
                  : 'max-w-4xl w-full'
              }`}
            >
              {templateImagePath ? (
                <div className="relative overflow-hidden rounded-xl shadow-xl border-2 border-white dark:border-gray-800 bg-white dark:bg-gray-800">
                  <div className="flex justify-center items-center p-4">
                    <img
                      src={templateImagePath}
                      alt={template.name}
                      className="transition-all duration-500"
                      style={{
                        opacity: imageLoaded ? 1 : 0,
                        transform: `scale(${zoomLevel}) ${
                          isRotated ? 'rotate(90deg)' : ''
                        }`,
                        maxWidth: '100%',
                        maxHeight: '70vh',
                        objectFit: 'contain',
                      }}
                      onLoad={() => setImageLoaded(true)}
                    />
                  </div>
                  {!imageLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
                      <div className="animate-pulse text-gray-400 flex flex-col items-center">
                        <Image className="w-12 h-12 mx-auto mb-2" />
                        <p className="text-sm">Carregando preview...</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl bg-gray-200 dark:bg-gray-700 p-12 text-center">
                  <Image className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    Nenhuma imagem de preview disponível
                  </p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                    Adicione uma imagem através do painel administrativo
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer do Modal */}
        <div
          className={`p-5 border-t ${
            isDark
              ? 'border-gray-700 bg-gray-900/50'
              : 'border-gray-200 bg-gray-50'
          }`}
        >
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => {
                onUseTemplate(template);
                onClose();
              }}
              className={`flex-1 bg-gradient-to-r ${categoryGradient} text-white py-3 px-6 rounded-lg hover:brightness-110 transition-all duration-200 font-semibold flex items-center justify-center space-x-3 shadow-lg hover:shadow-xl`}
            >
              <Edit3 className="w-5 h-5" />
              <span>Usar Este Template</span>
              <Rocket className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className={`px-8 py-3 border rounded-lg transition-colors font-medium ${
                isDark
                  ? 'border-gray-600 text-gray-300 hover:bg-gray-700'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              Fechar Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Componente de Modal de Administração - CORRIGIDO
const AdminTemplateModal = ({ template, isOpen, onClose, onSave, isDark }) => {
  const [formData, setFormData] = useState(
    template || {
      id: '',
      name: '',
      description: '',
      category: 'tech',
      previewImage: '',
      color: '#3b82f6',
      isPremium: false,
      isNew: false,
      isPopular: false,
      data: {},
    }
  );

  useEffect(() => {
    if (template) {
      setFormData(template);
    }
  }, [template]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData({ ...formData, previewImage: event.target.result });
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div
        className={`rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto ${
          isDark ? 'bg-gray-800' : 'bg-white'
        }`}
      >
        <div className="p-5 border-b flex items-center justify-between bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <h3 className="text-xl font-bold">
            {template ? 'Editar Template' : 'Adicionar Template'}
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2">
                Nome do Template
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Categoria
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {templateCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Descrição</label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={3}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Nome da Imagem de Preview
            </label>
            <input
              type="text"
              value={formData.previewImage || ''}
              onChange={(e) =>
                setFormData({ ...formData, previewImage: e.target.value })
              }
              placeholder="ex: preview.jpg"
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-sm text-gray-500 mt-1">
              Coloque o nome do arquivo da imagem que está na pasta
              public/templates/{formData.id || 'ID_DO_TEMPLATE'}/
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Cor Principal
            </label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                value={formData.color}
                onChange={(e) =>
                  setFormData({ ...formData, color: e.target.value })
                }
                className="w-12 h-12 rounded-lg border-0 cursor-pointer"
              />
              <span className="text-sm text-gray-500">{formData.color}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.isPremium}
                onChange={(e) =>
                  setFormData({ ...formData, isPremium: e.target.checked })
                }
                className="rounded focus:ring-blue-500"
              />
              <span>Template Premium</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.isNew}
                onChange={(e) =>
                  setFormData({ ...formData, isNew: e.target.checked })
                }
                className="rounded focus:ring-blue-500"
              />
              <span>Marcar como Novo</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.isPopular}
                onChange={(e) =>
                  setFormData({ ...formData, isPopular: e.target.checked })
                }
                className="rounded focus:ring-blue-500"
              />
              <span>Marcar como Popular</span>
            </label>
          </div>

          <div className="flex justify-end space-x-4 pt-5 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Salvar Template
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Componente principal TemplateLibrary
export default function TemplateLibrary() {
  const navigate = useNavigate();
  const { isDark } = useThemeContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState('grid');
  const [showPreview, setShowPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [adminKey, setAdminKey] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [templates, setTemplates] = useState([]);

  const templatesPerPage = 9;

  // Carregar templates do localStorage
  useEffect(() => {
    const savedTemplates = localStorage.getItem('resumeTemplates');
    if (savedTemplates) {
      setTemplates(JSON.parse(savedTemplates));
    } else {
      setTemplates(resumeTemplates);
    }
    setIsLoading(false);
  }, []);

  // Filtrar e ordenar templates
  const filteredTemplates = useMemo(() => {
    return templates
      .filter((template) => {
        const matchesSearch =
          template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          template.description
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          template.category.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory =
          filterCategory === 'all' || template.category === filterCategory;

        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'popular':
            return (b.rating || 4.8) - (a.rating || 4.8);
          case 'newest':
            return (
              new Date(b.createdAt || Date.now()) -
              new Date(a.createdAt || Date.now())
            );
          case 'name':
            return a.name.localeCompare(b.name);
          default:
            return 0;
        }
      });
  }, [searchTerm, filterCategory, sortBy, templates]);

  // Paginação
  const indexOfLastTemplate = currentPage * templatesPerPage;
  const indexOfFirstTemplate = indexOfLastTemplate - templatesPerPage;
  const currentTemplates = filteredTemplates.slice(
    indexOfFirstTemplate,
    indexOfLastTemplate
  );
  const totalPages = Math.ceil(filteredTemplates.length / templatesPerPage);

  const handleUseTemplate = useCallback(
    (template) => {
      localStorage.setItem(
        'resumeFormData',
        JSON.stringify(template.data || {})
      );
      localStorage.setItem('selectedTemplateId', template.id);
      localStorage.setItem('isEditingTemplate', 'true');
      navigate(`/create-resume/${template.id}`);
    },
    [navigate]
  );

  const handlePreview = useCallback((template) => {
    setShowPreview(template);
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearchTerm('');
    setFilterCategory('all');
    setSortBy('popular');
    setCurrentPage(1);
  }, []);

  const handleEditTemplate = useCallback((template) => {
    setEditingTemplate(template);
    setShowAdminModal(true);
  }, []);

  const handleSaveTemplate = useCallback(
    (templateData) => {
      let updatedTemplates;

      if (templateData.id) {
        updatedTemplates = templates.map((t) =>
          t.id === templateData.id ? templateData : t
        );
      } else {
        const newTemplate = {
          ...templateData,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
          downloads: 0,
          rating: 4.8,
          data: templateData.data || {},
        };
        updatedTemplates = [...templates, newTemplate];
      }

      setTemplates(updatedTemplates);
      localStorage.setItem('resumeTemplates', JSON.stringify(updatedTemplates));
      setShowAdminModal(false);
      setEditingTemplate(null);
    },
    [templates]
  );

  const handleAddTemplate = () => {
    setEditingTemplate(null);
    setShowAdminModal(true);
  };

  const handleAdminLogin = () => {
    if (adminKey === 'admin123') {
      setIsAdmin(true);
      setShowAdminLogin(false);
      setAdminKey('');
    } else {
      alert('Chave administrativa incorreta');
    }
  };

  // Classes condicionais para temas
  const containerClass = isDark
    ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900'
    : 'bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50';

  const textPrimaryClass = isDark ? 'text-white' : 'text-gray-900';
  const textSecondaryClass = isDark ? 'text-gray-300' : 'text-gray-600';
  const textMutedClass = isDark ? 'text-gray-400' : 'text-gray-500';

  const inputClass = isDark
    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent'
    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent';

  return (
    <div className={`min-h-screen py-6 ${containerClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className={`flex items-center space-x-2 transition-all duration-200 px-4 py-2 rounded-lg font-medium shadow-md hover:shadow-lg text-sm ${
                isDark
                  ? 'bg-gray-800 text-white hover:bg-gray-700'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar para o Início</span>
            </button>

            <button
              onClick={() => setShowAdminLogin(true)}
              className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-all text-sm ${
                isDark
                  ? 'bg-gray-700 text-white hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Admin</span>
            </button>

            {isAdmin && (
              <button
                onClick={() => setIsAdmin(false)}
                className="flex items-center space-x-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all text-sm"
              >
                <X className="w-4 h-4" />
                <span>Sair do Admin</span>
              </button>
            )}
          </div>

          <div className="text-center flex-1">
            <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
              Biblioteca de Templates
            </h1>
            <p className={`text-lg ${textSecondaryClass} max-w-2xl mx-auto`}>
              Escolha entre nossa coleção exclusiva de templates profissionais,
              criados especificamente para diferentes áreas e níveis de
              experiência.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={handleAddTemplate}
              className="flex items-center space-x-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar Template</span>
            </button>
          )}
        </div>

        {/* Modal de Login Administrativo */}
        {showAdminLogin && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <div
              className={`rounded-2xl p-5 max-w-md w-full ${
                isDark ? 'bg-gray-800' : 'bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold">Acesso Administrativo</h3>
                <button
                  onClick={() => setShowAdminLogin(false)}
                  className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Chave de Acesso
                  </label>
                  <input
                    type="password"
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    className={`w-full p-2 border rounded-lg ${inputClass}`}
                    placeholder="Digite a chave de acesso administrativo"
                    onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
                  />
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setShowAdminLogin(false)}
                    className="flex-1 px-3 py-2 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleAdminLogin}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    Acessar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filtros e Controles */}
        <div
          className={`rounded-2xl p-5 mb-8 shadow-lg border ${
            isDark
              ? 'bg-gray-800/50 border-gray-700/50'
              : 'bg-white/80 border-gray-200/50'
          }`}
        >
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
                    isDark ? 'text-gray-400' : 'text-gray-400'
                  }`}
                />
                <input
                  type="text"
                  placeholder="Buscar por nome, categoria ou características..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-10 pr-10 py-3 border rounded-xl text-sm ${inputClass}`}
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-colors"
                  >
                    <X className="w-3 h-3 text-gray-400" />
                  </button>
                )}
              </div>
            </div>

            {/* Controles */}
            <div className="flex flex-col sm:flex-row gap-2">
              {/* Visualização */}
              <div
                className={`flex border rounded-lg overflow-hidden ${
                  isDark ? 'border-gray-600' : 'border-gray-300'
                }`}
              >
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 transition-colors ${
                    viewMode === 'grid'
                      ? isDark
                        ? 'bg-gray-700 text-white'
                        : 'bg-gray-100 text-gray-900'
                      : isDark
                      ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                      : 'text-gray-400 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                  title="Visualização em Grade"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 transition-colors ${
                    viewMode === 'list'
                      ? isDark
                        ? 'bg-gray-700 text-white'
                        : 'bg-gray-100 text-gray-900'
                      : isDark
                      ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                      : 'text-gray-400 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                  title="Visualização em Lista"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Filtro de Categoria */}
              <div className="relative">
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className={`appearance-none pl-3 pr-8 py-2 border rounded-lg cursor-pointer text-sm ${inputClass}`}
                >
                  {templateCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 pointer-events-none" />
              </div>

              {/* Ordenação */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={`appearance-none pl-3 pr-8 py-2 border rounded-lg cursor-pointer text-sm ${inputClass}`}
                >
                  <option value="popular">Mais Populares</option>
                  <option value="newest">Mais Recentes</option>
                  <option value="name">A-Z</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Filtros Rápidos */}
          <div className="flex flex-wrap gap-2 mt-4">
            {templateCategories.slice(0, 6).map((category) => {
              const IconComponent = CATEGORY_ICONS[category.id] || FileText;
              const categoryGradient = getCategoryColor(category.id);
              return (
                <button
                  key={category.id}
                  onClick={() => setFilterCategory(category.id)}
                  className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs transition-all duration-200 ${
                    filterCategory === category.id
                      ? `bg-gradient-to-r ${categoryGradient} text-white shadow-md`
                      : isDark
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <IconComponent className="w-3 h-3" />
                  <span>{category.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Conteúdo Principal */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div
                  className={`rounded-xl overflow-hidden ${
                    isDark ? 'bg-gray-800' : 'bg-white'
                  }`}
                >
                  <div className="h-48 bg-gray-300 dark:bg-gray-700"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
                    <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded-lg"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Grid de Templates */}
            <div
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
                  : 'space-y-4'
              }
            >
              {currentTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  isDark={isDark}
                  viewMode={viewMode}
                  onPreview={handlePreview}
                  onUseTemplate={handleUseTemplate}
                  textPrimaryClass={textPrimaryClass}
                  textSecondaryClass={textSecondaryClass}
                  textMutedClass={textMutedClass}
                  isAdmin={isAdmin}
                  onEditTemplate={handleEditTemplate}
                />
              ))}
            </div>

            {/* Paginação */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 mt-8">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className={`p-2 rounded-lg transition-colors ${
                    currentPage === 1
                      ? 'opacity-50 cursor-not-allowed'
                      : isDark
                      ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page =
                    currentPage <= 3
                      ? i + 1
                      : currentPage >= totalPages - 2
                      ? totalPages - 4 + i
                      : currentPage - 2 + i;

                  if (page > totalPages || page < 1) return null;

                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-8 h-8 rounded-lg font-medium transition-all text-sm ${
                        currentPage === page
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md'
                          : isDark
                          ? 'text-gray-400 hover:bg-gray-700 hover:text-white'
                          : 'text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}

                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-lg transition-colors ${
                    currentPage === totalPages
                      ? 'opacity-50 cursor-not-allowed'
                      : isDark
                      ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Estado Vazio */}
            {filteredTemplates.length === 0 && (
              <div
                className={`text-center py-12 rounded-2xl ${
                  isDark ? 'bg-gray-800/50' : 'bg-white/80'
                } shadow-lg mt-6`}
              >
                <div
                  className={`w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4 ${
                    isDark ? 'bg-gray-700' : 'bg-gray-100'
                  }`}
                >
                  <Search
                    className={`w-8 h-8 ${
                      isDark ? 'text-gray-400' : 'text-gray-400'
                    }`}
                  />
                </div>
                <h3 className={`text-xl font-bold mb-2 ${textPrimaryClass}`}>
                  Nenhum template encontrado
                </h3>
                <p className={`text-base mb-4 ${textSecondaryClass}`}>
                  Tente ajustar sua busca ou explore outras categorias
                </p>
                <button
                  onClick={handleClearFilters}
                  className="inline-flex items-center space-x-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg text-sm"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Limpar Filtros</span>
                </button>
              </div>
            )}
          </>
        )}

        {/* Banner Informativo */}
        <div className="mt-12 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 rounded-2xl p-6 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>

          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-2 flex items-center justify-center">
              <Sparkles className="w-5 h-5 mr-1" />
              Templates Profissionais Premium
            </h3>
            <p className="text-blue-100 mb-4 text-base max-w-2xl mx-auto">
              Criados por especialistas em design and otimizados para sistemas
              de recrutamento (ATS)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="flex items-center justify-center space-x-1 bg-white/20 rounded-lg p-2">
                <CheckCircle className="w-3 h-3 text-green-300" />
                <span>ATS Otimizado</span>
              </div>
              <div className="flex items-center justify-center space-x-1 bg-white/20 rounded-lg p-2">
                <Smartphone className="w-3 h-3 text-green-300" />
                <span>Responsivo</span>
              </div>
              <div className="flex items-center justify-center space-x-1 bg-white/20 rounded-lg p-2">
                <Palette className="w-3 h-3 text-green-300" />
                <span>Personalizável</span>
              </div>
              <div className="flex items-center justify-center space-x-1 bg-white/20 rounded-lg p-2">
                <Download className="w-3 h-3 text-green-300" />
                <span>PDF de Alta Qualidade</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Preview */}
      {showPreview && (
        <PreviewModal
          template={showPreview}
          isDark={isDark}
          onClose={() => setShowPreview(null)}
          onUseTemplate={handleUseTemplate}
          textPrimaryClass={textPrimaryClass}
          textSecondaryClass={textSecondaryClass}
        />
      )}

      {/* Modal de Administração */}
      <AdminTemplateModal
        template={editingTemplate}
        isOpen={showAdminModal}
        onClose={() => {
          setShowAdminModal(false);
          setEditingTemplate(null);
        }}
        onSave={handleSaveTemplate}
        isDark={isDark}
      />
    </div>
  );
}

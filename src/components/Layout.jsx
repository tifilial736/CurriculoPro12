import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import {
  LogOut,
  FileText,
  User,
  Home,
  FolderOpen,
  Moon,
  Sun,
  HelpCircle,
  Bell,
  Menu,
  X,
  Crown,
  Eye,
  CheckCircle,
  Lightbulb,
  Twitter,
  Linkedin,
  Github,
  Mail,
  Video,
  BookOpen,
  Settings,
  Search,
  ChevronDown,
  Plus,
  CreditCard,
  Sparkles,
  Shield,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Layout({ children }) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { isDark, toggleTheme, setLightTheme, setDarkTheme } =
    useThemeContext();
  const [showHelp, setShowHelp] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  // Verificar se o usuário é admin
  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!user) {
        setIsAdmin(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('admin_users')
          .select('role')
          .eq('user_id', user.id)
          .maybeSingle();

        setIsAdmin(!!data);
      } catch (error) {
        console.error('Error checking admin status:', error);
        setIsAdmin(false);
      }
    };

    checkAdminStatus();
  }, [user]);
  // Redirecionar para login se não estiver autenticado (exceto em páginas públicas)
  useEffect(() => {
    const publicPaths = ['/', '/auth', '/templates', '/create-resume'];
    const isPublicPath = publicPaths.includes(location.pathname);

    // Permitir acesso a rotas que começam com /create-resume
    const isCreateResumePath = location.pathname.startsWith('/create-resume');

    if (!user && !isPublicPath && !isCreateResumePath) {
      navigate('/auth');
    }
  }, [user, location.pathname, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  // Notificações de exemplo
  const notifications = [
    {
      id: 1,
      text: 'Seu currículo foi visualizado 12 vezes esta semana',
      time: '2min atrás',
      unread: true,
      type: 'view',
    },
    {
      id: 2,
      text: 'Novo template "Executivo Premium" disponível',
      time: '1h atrás',
      unread: true,
      type: 'template',
    },
    {
      id: 3,
      text: 'Dica: Adicione mais habilidades ao seu currículo',
      time: '5h atrás',
      unread: false,
      type: 'tip',
    },
    {
      id: 4,
      text: 'Seu currículo foi baixado por um recrutador',
      time: '1 dia atrás',
      unread: false,
      type: 'success',
    },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'view':
        return <Eye className="w-4 h-4 text-blue-500" />;
      case 'template':
        return <Sparkles className="w-4 h-4 text-purple-500" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'tip':
        return <Lightbulb className="w-4 h-4 text-yellow-500" />;
      default:
        return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  // Links de navegação
  const navLinks = [
    { path: '/', label: 'Início', icon: Home },
    { path: '/dashboard', label: 'Meus Currículos', icon: FolderOpen },
    { path: '/templates', label: 'Templates', icon: FileText },
    { path: '/premium', label: 'Premium', icon: Crown },
    ...(isAdmin ? [{ path: '/admin', label: 'Admin', icon: Shield }] : []),
  ];

  // Links de ajuda
  const helpLinks = [
    { label: 'Centro de Ajuda', icon: HelpCircle, path: '/help' },
    { label: 'Tutoriais em Vídeo', icon: Video, path: '/tutorials' },
    { label: 'Documentação', icon: BookOpen, path: '/docs' },
    { label: 'Contato', icon: Mail, path: '/contact' },
  ];

  // Links de redes sociais
  const socialLinks = [
    { icon: Twitter, url: 'https://twitter.com', label: 'Twitter' },
    { icon: Linkedin, url: 'https://linkedin.com', label: 'LinkedIn' },
    { icon: Github, url: 'https://github.com', label: 'GitHub' },
  ];

  // Links do menu do usuário
  const userMenuLinks = [
    { label: 'Meu Perfil', icon: User, path: '/profile' },
    { label: 'Configurações', icon: Settings, path: '/settings' },
    { label: 'Assinatura', icon: CreditCard, path: '/subscription' },
    ...(isAdmin
      ? [{ label: 'Painel Admin', icon: Shield, path: '/admin' }]
      : []),
    { label: 'Sair', icon: LogOut, action: handleSignOut },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  // Fechar menus quando clicar fora
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        showNotifications &&
        !event.target.closest('.notifications-container')
      ) {
        setShowNotifications(false);
      }
      if (showHelp && !event.target.closest('.help-container')) {
        setShowHelp(false);
      }
      if (showUserMenu && !event.target.closest('.user-menu-container')) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifications, showHelp, showUserMenu]);

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark
          ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-gray-100'
          : 'bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900'
      }`}
    >
      {user && (
        <>
          {/* Navigation Bar */}
          <nav
            className={`sticky top-0 z-50 backdrop-blur-xl border-b transition-colors ${
              isDark
                ? 'bg-gray-900/95 border-gray-700/50'
                : 'bg-white/95 border-gray-200/50'
            }`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                {/* Logo - Agora à esquerda */}
                <Link to="/" className="flex items-center space-x-3 group">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent hidden sm:block">
                    CurrículoPro
                  </span>
                </Link>

                {/* Desktop Navigation - Agora à direita */}
                <div className="flex items-center space-x-4">
                  {/* Desktop Search Bar */}
                  <div className="hidden md:flex flex-1 max-w-md mx-8"></div>

                  <nav className="hidden md:flex items-center space-x-1">
                    {navLinks.map((link) => {
                      const Icon = link.icon;
                      const isActive = location.pathname === link.path;
                      return (
                        <Link
                          key={link.path}
                          to={link.path}
                          className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-200 group ${
                            isActive
                              ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                              : isDark
                              ? 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="text-sm font-medium">
                            {link.label}
                          </span>
                        </Link>
                      );
                    })}
                  </nav>

                  {/* Create Button */}
                  <Link
                    to="/templates"
                    className="hidden md:flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl ml-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="text-sm font-medium">Criar</span>
                  </Link>

                  {/* User Actions - Tudo à direita */}
                  <div className="flex items-center space-x-2">
                    {/* Theme Toggle */}
                    <button
                      onClick={toggleTheme}
                      className={`p-2 rounded-xl transition-all duration-200 group ${
                        isDark
                          ? 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
                      }`}
                      title={isDark ? 'Modo Claro' : 'Modo Escuro'}
                    >
                      {isDark ? (
                        <Sun className="w-5 h-5" />
                      ) : (
                        <Moon className="w-5 h-5" />
                      )}
                    </button>

                    {/* Help */}
                    <div className="relative help-container hidden md:block">
                      <button
                        onClick={() => setShowHelp(!showHelp)}
                        className={`p-2 rounded-xl transition-all duration-200 ${
                          isDark
                            ? 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
                        }`}
                        title="Ajuda"
                      >
                        <HelpCircle className="w-5 h-5" />
                      </button>

                      {showHelp && (
                        <div
                          className={`absolute right-0 top-full mt-2 w-80 rounded-2xl shadow-2xl border overflow-hidden z-50 ${
                            isDark
                              ? 'bg-gray-800 border-gray-700'
                              : 'bg-white border-gray-200'
                          }`}
                        >
                          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                            <h3 className="font-semibold text-lg">
                              Ajuda & Suporte
                            </h3>
                          </div>
                          <div className="p-2">
                            {helpLinks.map((link) => (
                              <Link
                                key={link.label}
                                to={link.path}
                                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                onClick={() => setShowHelp(false)}
                              >
                                <link.icon className="w-4 h-4 text-gray-500" />
                                <span>{link.label}</span>
                              </Link>
                            ))}
                          </div>
                          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                            <h4 className="font-medium mb-3">Siga-nos</h4>
                            <div className="flex space-x-3">
                              {socialLinks.map((social) => (
                                <a
                                  key={social.label}
                                  href={social.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-2 text-gray-500 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
                                >
                                  <social.icon className="w-5 h-5" />
                                </a>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Notifications */}
                    <div className="relative notifications-container">
                      <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className={`relative p-2 rounded-xl transition-all duration-200 ${
                          isDark
                            ? 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
                        }`}
                        title="Notificações"
                      >
                        <Bell className="w-5 h-5" />
                        {unreadCount > 0 && (
                          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                            {unreadCount}
                          </span>
                        )}
                      </button>

                      {showNotifications && (
                        <div
                          className={`absolute right-0 top-full mt-2 w-96 rounded-2xl shadow-2xl border overflow-hidden z-50 ${
                            isDark
                              ? 'bg-gray-800 border-gray-700'
                              : 'bg-white border-gray-200'
                          }`}
                        >
                          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="font-semibold">Notificações</h3>
                            {unreadCount > 0 && (
                              <button className="text-sm text-blue-500 hover:text-blue-600">
                                Marcar todas como lidas
                              </button>
                            )}
                          </div>
                          <div className="max-h-96 overflow-y-auto">
                            {notifications.length > 0 ? (
                              notifications.map((notification) => (
                                <div
                                  key={notification.id}
                                  className={`p-4 border-b border-gray-100 dark:border-gray-700 transition-colors ${
                                    notification.unread
                                      ? 'bg-blue-50 dark:bg-blue-900/20'
                                      : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                                  }`}
                                >
                                  <div className="flex space-x-3">
                                    <div className="flex-shrink-0">
                                      {getNotificationIcon(notification.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                                        {notification.text}
                                      </p>
                                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        {notification.time}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                                <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                <p>Nenhuma notificação</p>
                              </div>
                            )}
                          </div>
                          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                            <Link
                              to="/notifications"
                              className="text-sm text-blue-500 hover:text-blue-600 text-center block"
                            >
                              Ver todas as notificações
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* User Menu */}
                    <div className="relative user-menu-container">
                      <button
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className={`flex items-center space-x-2 p-2 rounded-xl transition-all duration-200 ${
                          isDark
                            ? 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
                        }`}
                      >
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm font-medium hidden lg:block">
                          {user.email?.split('@')[0]}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            showUserMenu ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {showUserMenu && (
                        <div
                          className={`absolute right-0 top-full mt-2 w-56 rounded-2xl shadow-2xl border overflow-hidden z-50 ${
                            isDark
                              ? 'bg-gray-800 border-gray-700'
                              : 'bg-white border-gray-200'
                          }`}
                        >
                          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                                <User className="w-5 h-5 text-white" />
                              </div>
                              <div>
                                <p className="font-semibold text-sm">
                                  {user.email?.split('@')[0]}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="p-2">
                            {userMenuLinks.map((link) =>
                              link.action ? (
                                <button
                                  key={link.label}
                                  onClick={link.action}
                                  className="flex items-center space-x-3 w-full p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
                                >
                                  <link.icon className="w-4 h-4 text-gray-500" />
                                  <span>{link.label}</span>
                                </button>
                              ) : (
                                <Link
                                  key={link.label}
                                  to={link.path}
                                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                  onClick={() => setShowUserMenu(false)}
                                >
                                  <link.icon className="w-4 h-4 text-gray-500" />
                                  <span>{link.label}</span>
                                </Link>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Mobile Menu Button - Agora à direita */}
                    <button
                      onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                      className={`md:hidden p-2 rounded-xl ${
                        isDark
                          ? 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
                      }`}
                    >
                      {mobileMenuOpen ? (
                        <X className="w-6 h-6" />
                      ) : (
                        <Menu className="w-6 h-6" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </nav>

          {/* Mobile Menu - Agora aparece à direita */}
          {mobileMenuOpen && (
            <div className="md:hidden fixed inset-0 z-40 bg-black/20 backdrop-blur-sm">
              <div
                className={`absolute right-0 top-16 h-[calc(100vh-4rem)] w-80 shadow-2xl border-l overflow-y-auto ${
                  isDark
                    ? 'bg-gray-800 border-gray-700'
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="p-6">
                  {/* User Info Mobile */}
                  <div className="flex items-center space-x-3 mb-6 p-3 rounded-xl bg-gray-100 dark:bg-gray-700">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {user.email?.split('@')[0]}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  {/* Navigation Links Mobile */}
                  <nav className="space-y-2 mb-6">
                    {navLinks.map((link) => {
                      const Icon = link.icon;
                      const isActive = location.pathname === link.path;
                      return (
                        <Link
                          key={link.path}
                          to={link.path}
                          className={`flex items-center space-x-3 p-3 rounded-xl transition-colors ${
                            isActive
                              ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                              : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                          }`}
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="font-medium">{link.label}</span>
                        </Link>
                      );
                    })}
                    <Link
                      to="/templates"
                      className="flex items-center space-x-3 p-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Plus className="w-5 h-5" />
                      <span className="font-medium">Criar Currículo</span>
                    </Link>
                  </nav>

                  {/* Theme Switch Mobile */}
                  <div className="mb-6">
                    <h3 className="font-semibold mb-3">Tema</h3>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={setLightTheme}
                        className={`flex items-center justify-center p-3 rounded-xl border transition-colors ${
                          !isDark
                            ? 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/20 dark:text-blue-200 dark:border-blue-700'
                            : 'bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600'
                        }`}
                      >
                        <Sun className="w-4 h-4 mr-2" />
                        <span>Claro</span>
                      </button>
                      <button
                        onClick={setDarkTheme}
                        className={`flex items-center justify-center p-3 rounded-xl border transition-colors ${
                          isDark
                            ? 'bg-gray-800 text-white border-gray-700'
                            : 'bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600'
                        }`}
                      >
                        <Moon className="w-4 h-4 mr-2" />
                        <span>Escuro</span>
                      </button>
                    </div>
                  </div>

                  {/* Help Links Mobile */}
                  <div className="mb-6">
                    <h3 className="font-semibold mb-3">Ajuda & Suporte</h3>
                    <div className="space-y-2">
                      {helpLinks.map((link) => (
                        <Link
                          key={link.label}
                          to={link.path}
                          className="flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <link.icon className="w-5 h-5 text-gray-500" />
                          <span>{link.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* User Menu Mobile */}
                  <div>
                    <h3 className="font-semibold mb-3">Conta</h3>
                    <div className="space-y-2">
                      {userMenuLinks.map((link) =>
                        link.action ? (
                          <button
                            key={link.label}
                            onClick={link.action}
                            className="flex items-center space-x-3 w-full p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
                          >
                            <link.icon className="w-5 h-5 text-gray-500" />
                            <span>{link.label}</span>
                          </button>
                        ) : (
                          <Link
                            key={link.label}
                            to={link.path}
                            className="flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <link.icon className="w-5 h-5 text-gray-500" />
                            <span>{link.label}</span>
                          </Link>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <main className={user ? 'pt-8' : ''}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
      </main>

      {/* Botão para forçar tema claro/escuro (agora à direita) botao invisivel*/}
      <div className="fixed bottom-6 right-6 z-50 invisible pointer-events-none">
        <button
          onClick={isDark ? setLightTheme : setDarkTheme}
          className={`w-12 h-12 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 ${
            isDark
              ? 'bg-yellow-400 hover:bg-yellow-500 text-gray-900'
              : 'bg-gray-800 hover:bg-gray-900 text-white'
          }`}
          title={isDark ? 'Usar tema claro' : 'Usar tema escuro'}
        >
          {isDark ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
        </button>
      </div>
    </div>
  );
}

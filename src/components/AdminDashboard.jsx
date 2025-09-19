import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useThemeContext } from '../contexts/ThemeContext';
import {
  Users,
  CreditCard,
  Download,
  TrendingUp,
  Calendar,
  DollarSign,
  Eye,
  Filter,
  Search,
  RefreshCw,
  FileText,
  Crown,
  AlertCircle,
  CheckCircle,
  Clock,
  X,
  ChevronDown,
  BarChart3,
  PieChart,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  MoreVertical,
  ExternalLink,
  Edit,
  Trash2,
  Plus,
  Mail,
  Phone,
  UserCheck,
  UserX,
  Ban,
  Shield,
  Key,
  Lock,
  Unlock,
  CalendarDays,
  FileDown,
  FileBarChart,
  UserCog,
  Database,
  Settings,
  BarChart2,
  Wallet,
  FileDigit,
  QrCode,
  Copy,
  Receipt,
  CalendarClock,
  UserPlus,
  DownloadCloud,
  Server,
  Cpu,
  Zap,
  Target,
  Award,
  Gem,
  Coins,
  PieChart as PieChartIcon,
  CreditCard as CreditCardIcon,
  Calendar as CalendarIcon,
} from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isDark } = useThemeContext();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [payments, setPayments] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [dateFilter, setDateFilter] = useState('7d');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [userActionLoading, setUserActionLoading] = useState(false);
  const [paymentActionLoading, setPaymentActionLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    checkAdminAccess();
  }, [user, navigate]);

  const checkAdminAccess = async () => {
    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error || !data) {
        navigate('/dashboard');
        return;
      }

      setIsAdmin(true);
      await loadDashboardData();
    } catch (error) {
      console.error('Error checking admin access:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardData = async () => {
    try {
      await Promise.all([
        loadStats(),
        loadPayments(),
        loadSubscriptions(),
        loadDownloads(),
        loadAllUsers(),
        loadPlans(),
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const loadStats = async () => {
    try {
      const dateFrom = getDateFromFilter(dateFilter);

      // Total de usuários
      const { count: totalUsers } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true });

      // Total de pagamentos
      const { data: paymentsData } = await supabase
        .from('payments')
        .select('amount, status, created_at')
        .gte('created_at', dateFrom);

      // Total de downloads
      const { count: totalDownloads } = await supabase
        .from('single_downloads')
        .select('*', { count: 'exact', head: true })
        .gte('downloaded_at', dateFrom);

      // Assinaturas ativas
      const { count: activeSubscriptions } = await supabase
        .from('user_subscriptions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active')
        .gt('expires_at', new Date().toISOString());

      // Receita total
      const { data: revenueData } = await supabase
        .from('payments')
        .select('amount')
        .eq('status', 'approved');

      const totalRevenue =
        revenueData?.reduce((sum, p) => sum + parseFloat(p.amount), 0) || 0;
      const pendingPayments =
        paymentsData?.filter((p) => p.status === 'pending').length || 0;
      const approvedPayments =
        paymentsData?.filter((p) => p.status === 'approved').length || 0;

      setStats({
        totalUsers: totalUsers || 0,
        totalRevenue,
        totalDownloads: totalDownloads || 0,
        activeSubscriptions: activeSubscriptions || 0,
        pendingPayments,
        approvedPayments,
        revenueGrowth: Math.random() * 20 - 10,
        usersGrowth: Math.random() * 15 - 5,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadPayments = async () => {
    try {
      // Primeiro carregamos os pagamentos
      const { data: paymentsData, error: paymentsError } = await supabase
        .from('payments')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (paymentsError) throw paymentsError;

      // Depois carregamos os usuários relacionados
      const paymentsWithUsers = await Promise.all(
        paymentsData.map(async (payment) => {
          const { data: userData } = await supabase
            .from('users')
            .select('email')
            .eq('id', payment.user_id)
            .single();

          return {
            ...payment,
            user: userData || { email: 'N/A' },
          };
        })
      );

      setPayments(paymentsWithUsers);
    } catch (error) {
      console.error('Error loading payments:', error);
    }
  };

  const loadSubscriptions = async () => {
    try {
      // Primeiro carregamos as assinaturas
      const { data: subscriptionsData, error: subscriptionsError } =
        await supabase
          .from('user_subscriptions')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100);

      if (subscriptionsError) throw subscriptionsError;

      // Depois carregamos os dados relacionados
      const subscriptionsWithDetails = await Promise.all(
        subscriptionsData.map(async (subscription) => {
          const [
            { data: userData },
            { data: planData },
            { data: paymentData },
          ] = await Promise.all([
            supabase
              .from('users')
              .select('email')
              .eq('id', subscription.user_id)
              .single(),
            supabase
              .from('subscription_plans')
              .select('name, price')
              .eq('id', subscription.plan_id)
              .single(),
            subscription.payment_id
              ? supabase
                  .from('payments')
                  .select('status, amount')
                  .eq('id', subscription.payment_id)
                  .single()
              : { data: null },
          ]);

          return {
            ...subscription,
            user: userData || { email: 'N/A' },
            plan: planData || { name: 'N/A', price: 0 },
            payment: paymentData || null,
          };
        })
      );

      setSubscriptions(subscriptionsWithDetails);
    } catch (error) {
      console.error('Error loading subscriptions:', error);
    }
  };

  const loadDownloads = async () => {
    try {
      // Primeiro carregamos os downloads
      const { data: downloadsData, error: downloadsError } = await supabase
        .from('single_downloads')
        .select('*')
        .order('downloaded_at', { ascending: false })
        .limit(100);

      if (downloadsError) throw downloadsError;

      // Depois carregamos os dados relacionados
      const downloadsWithDetails = await Promise.all(
        downloadsData.map(async (download) => {
          const [{ data: userData }, { data: paymentData }] = await Promise.all(
            [
              supabase
                .from('users')
                .select('email')
                .eq('id', download.user_id)
                .single(),
              download.payment_id
                ? supabase
                    .from('payments')
                    .select('amount, status')
                    .eq('id', download.payment_id)
                    .single()
                : { data: null },
            ]
          );

          return {
            ...download,
            user: userData || { email: 'N/A' },
            payment: paymentData || null,
          };
        })
      );

      setDownloads(downloadsWithDetails);
    } catch (error) {
      console.error('Error loading downloads:', error);
    }
  };

  const loadAllUsers = async () => {
    try {
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (usersError) throw usersError;

      // Carregar estatísticas de cada usuário
      const usersWithStats = await Promise.all(
        usersData.map(async (user) => {
          try {
            const [
              { count: subscriptionsCount },
              { data: activeSubscriptionData },
              { count: paymentsCount },
              { count: downloadsCount },
            ] = await Promise.all([
              supabase
                .from('user_subscriptions')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', user.id),

              // Consulta mais simples para assinatura ativa
              supabase
                .from('user_subscriptions')
                .select('*')
                .eq('user_id', user.id)
                .eq('status', 'active')
                .gt('expires_at', new Date().toISOString())
                .order('created_at', { ascending: false })
                .limit(1)
                .then(({ data }) => ({ data: data?.[0] || null })),

              supabase
                .from('payments')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', user.id),

              supabase
                .from('single_downloads')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', user.id),
            ]);

            // Carregar detalhes do plano se houver assinatura ativa
            let activeSubscription = null;
            if (activeSubscriptionData) {
              const { data: planData } = await supabase
                .from('subscription_plans')
                .select('*')
                .eq('id', activeSubscriptionData.plan_id)
                .single();

              activeSubscription = {
                ...activeSubscriptionData,
                subscription_plans: planData,
              };
            }

            return {
              ...user,
              subscriptions_count: subscriptionsCount || 0,
              active_subscription: activeSubscription,
              payments_count: paymentsCount || 0,
              downloads_count: downloadsCount || 0,
            };
          } catch (error) {
            console.error(`Error loading stats for user ${user.id}:`, error);
            return {
              ...user,
              subscriptions_count: 0,
              active_subscription: null,
              payments_count: 0,
              downloads_count: 0,
            };
          }
        })
      );

      setAllUsers(usersWithStats);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const loadPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .order('price', { ascending: true });

      if (error) throw error;
      setPlans(data || []);
    } catch (error) {
      console.error('Error loading plans:', error);
    }
  };

  const getDateFromFilter = (filter) => {
    const now = new Date();
    switch (filter) {
      case '1d':
        return new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
      case '90d':
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString();
      default:
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: {
        color: isDark
          ? 'bg-yellow-900/20 text-yellow-300 border-yellow-400/20'
          : 'bg-yellow-50 text-yellow-700 border-yellow-200',
        icon: Clock,
        label: 'Pendente',
      },
      approved: {
        color: isDark
          ? 'bg-green-900/20 text-green-300 border-green-400/20'
          : 'bg-green-50 text-green-700 border-green-200',
        icon: CheckCircle,
        label: 'Aprovado',
      },
      rejected: {
        color: isDark
          ? 'bg-red-900/20 text-red-300 border-red-400/20'
          : 'bg-red-50 text-red-700 border-red-200',
        icon: X,
        label: 'Rejeitado',
      },
      cancelled: {
        color: isDark
          ? 'bg-gray-700 text-gray-300 border-gray-600'
          : 'bg-gray-50 text-gray-700 border-gray-200',
        icon: X,
        label: 'Cancelado',
      },
      active: {
        color: isDark
          ? 'bg-green-900/20 text-green-300 border-green-400/20'
          : 'bg-green-50 text-green-700 border-green-200',
        icon: CheckCircle,
        label: 'Ativo',
      },
      expired: {
        color: isDark
          ? 'bg-red-900/20 text-red-300 border-red-400/20'
          : 'bg-red-50 text-red-700 border-red-200',
        icon: AlertCircle,
        label: 'Expirado',
      },
      suspended: {
        color: isDark
          ? 'bg-red-900/20 text-red-300 border-red-400/20'
          : 'bg-red-50 text-red-700 border-red-200',
        icon: Ban,
        label: 'Suspenso',
      },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span
        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${config.color}`}
      >
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </span>
    );
  };

  const handleUserAction = async (action, userId, data = null) => {
    setUserActionLoading(true);
    try {
      switch (action) {
        case 'view':
          const user = allUsers.find((u) => u.id === userId);
          setSelectedUser(user);
          setShowUserModal(true);
          break;

        case 'activate_plan':
          // Lógica para ativar plano
          await supabase.from('user_subscriptions').upsert({
            user_id: userId,
            plan_id: data.planId,
            status: 'active',
            starts_at: new Date().toISOString(),
            expires_at: new Date(
              Date.now() + 30 * 24 * 60 * 60 * 1000
            ).toISOString(),
            created_at: new Date().toISOString(),
          });
          break;

        case 'delete':
          if (
            window.confirm(
              'Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.'
            )
          ) {
            await supabase.from('users').delete().eq('id', userId);
          }
          break;

        default:
          break;
      }

      // Recarregar dados
      await loadAllUsers();
      setShowUserModal(false);
    } catch (error) {
      console.error('Error performing user action:', error);
      alert('Erro ao executar ação: ' + error.message);
    } finally {
      setUserActionLoading(false);
    }
  };

  const handlePaymentAction = async (action, paymentId, data = null) => {
    setPaymentActionLoading(true);
    try {
      switch (action) {
        case 'view':
          const payment = payments.find((p) => p.id === paymentId);
          setSelectedPayment(payment);
          setShowPaymentModal(true);
          break;

        case 'approve':
          await supabase
            .from('payments')
            .update({
              status: 'approved',
              paid_at: new Date().toISOString(),
            })
            .eq('id', paymentId);
          break;

        case 'reject':
          await supabase
            .from('payments')
            .update({ status: 'rejected' })
            .eq('id', paymentId);
          break;

        case 'refund':
          if (
            window.confirm('Tem certeza que deseja reembolsar este pagamento?')
          ) {
            await supabase
              .from('payments')
              .update({ status: 'refunded' })
              .eq('id', paymentId);
          }
          break;

        default:
          break;
      }

      // Recarregar dados
      await loadPayments();
      setShowPaymentModal(false);
    } catch (error) {
      console.error('Error performing payment action:', error);
      alert('Erro ao executar ação: ' + error.message);
    } finally {
      setPaymentActionLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, growth, color, subtitle }) => (
    <div
      className={`relative p-6 rounded-2xl shadow-sm border transition-all duration-200 hover:shadow-lg ${
        isDark
          ? 'bg-gray-800 border-gray-700 hover:border-gray-600'
          : 'bg-white border-gray-200 hover:border-gray-300'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p
            className={`text-sm font-medium ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}
          >
            {title}
          </p>
          <p
            className={`text-2xl font-bold mt-2 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}
          >
            {value}
          </p>
          {subtitle && (
            <p
              className={`text-xs mt-1 ${
                isDark ? 'text-gray-500' : 'text-gray-500'
              }`}
            >
              {subtitle}
            </p>
          )}
          {growth !== undefined && (
            <div className="flex items-center mt-2">
              {growth >= 0 ? (
                <ArrowUpRight className="w-4 h-4 text-green-500" />
              ) : (
                <ArrowDownRight className="w-4 h-4 text-red-500" />
              )}
              <span
                className={`text-sm ml-1 ${
                  growth >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {Math.abs(growth).toFixed(1)}%
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );

  const TabButton = ({ id, label, icon: Icon, isActive, onClick, count }) => (
    <button
      onClick={onClick}
      className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium text-sm transition-all duration-200 relative ${
        isActive
          ? isDark
            ? 'bg-blue-600 text-white shadow-lg'
            : 'bg-blue-50 text-blue-700 shadow-sm border border-blue-200'
          : isDark
          ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
      }`}
    >
      <Icon className="w-4 h-4" />
      <span className="hidden sm:inline">{label}</span>
      {count > 0 && (
        <span
          className={`absolute -top-2 -right-2 w-5 h-5 rounded-full text-xs flex items-center justify-center ${
            isActive
              ? 'bg-white text-blue-600'
              : isDark
              ? 'bg-blue-600 text-white'
              : 'bg-blue-100 text-blue-600'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );

  const UserModal = ({ user, onClose, onAction, loading }) => {
    if (!user) return null;

    return (
      <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
        <div
          className={`max-w-2xl w-full rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto ${
            isDark ? 'bg-gray-800' : 'bg-white'
          }`}
        >
          <div className="p-6 border-b flex items-center justify-between bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <h3 className="text-xl font-bold">Detalhes do Usuário</h3>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3">Informações da Conta</h4>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <UserCog className="w-5 h-5 mr-3 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-500">ID do Usuário</p>
                      <p className="font-mono text-sm">{user.id}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Mail className="w-5 h-5 mr-3 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <CalendarDays className="w-5 h-5 mr-3 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-500">Data de Registro</p>
                      <p className="font-medium">
                        {formatDate(user.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Estatísticas</h4>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <Crown className="w-5 h-5 mr-3 text-yellow-500" />
                    <div>
                      <p className="text-sm text-gray-500">Assinaturas</p>
                      <p className="font-medium">{user.subscriptions_count}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <CreditCardIcon className="w-5 h-5 mr-3 text-green-500" />
                    <div>
                      <p className="text-sm text-gray-500">Pagamentos</p>
                      <p className="font-medium">{user.payments_count}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Download className="w-5 h-5 mr-3 text-purple-500" />
                    <div>
                      <p className="text-sm text-gray-500">Downloads</p>
                      <p className="font-medium">{user.downloads_count}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {user.active_subscription && (
              <div>
                <h4 className="font-semibold mb-3">Assinatura Ativa</h4>
                <div className="p-4 rounded-lg bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">
                        {user.active_subscription.subscription_plans?.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        Expira em:{' '}
                        {formatDate(user.active_subscription.expires_at)}
                      </p>
                    </div>
                    {getStatusBadge(user.active_subscription.status)}
                  </div>
                </div>
              </div>
            )}

            <div>
              <h4 className="font-semibold mb-3">Ações</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <button
                  onClick={() =>
                    onAction('activate_plan', user.id, { planId: 'premium' })
                  }
                  disabled={loading}
                  className="flex flex-col items-center justify-center p-3 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors disabled:opacity-50"
                >
                  <Crown className="w-5 h-5 mb-1" />
                  <span className="text-xs">Ativar Plano</span>
                </button>

                <button
                  onClick={() => onAction('view_payments', user.id)}
                  disabled={loading}
                  className="flex flex-col items-center justify-center p-3 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors disabled:opacity-50"
                >
                  <CreditCard className="w-5 h-5 mb-1" />
                  <span className="text-xs">Ver Pagamentos</span>
                </button>

                <button
                  onClick={() => onAction('view_downloads', user.id)}
                  disabled={loading}
                  className="flex flex-col items-center justify-center p-3 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors disabled:opacity-50"
                >
                  <Download className="w-5 h-5 mb-1" />
                  <span className="text-xs">Ver Downloads</span>
                </button>

                <button
                  onClick={() => onAction('delete', user.id)}
                  disabled={loading}
                  className="flex flex-col items-center justify-center p-3 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors disabled:opacity-50"
                >
                  <Trash2 className="w-5 h-5 mb-1" />
                  <span className="text-xs">Excluir</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const PaymentModal = ({ payment, onClose, onAction, loading }) => {
    if (!payment) return null;

    return (
      <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
        <div
          className={`max-w-2xl w-full rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto ${
            isDark ? 'bg-gray-800' : 'bg-white'
          }`}
        >
          <div className="p-6 border-b flex items-center justify-between bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <h3 className="text-xl font-bold">Detalhes do Pagamento</h3>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3">Informações do Pagamento</h4>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <CreditCard className="w-5 h-5 mr-3 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-500">ID do Pagamento</p>
                      <p className="font-mono text-sm">{payment.id}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <DollarSign className="w-5 h-5 mr-3 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-500">Valor</p>
                      <p className="font-medium">
                        {formatCurrency(payment.amount)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <CalendarDays className="w-5 h-5 mr-3 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-500">Data de Criação</p>
                      <p className="font-medium">
                        {formatDate(payment.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Status e Método</h4>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <div className="w-5 h-5 mr-3">
                      {getStatusBadge(payment.status)}
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Wallet className="w-5 h-5 mr-3 text-green-500" />
                    <div>
                      <p className="text-sm text-gray-500">
                        Método de Pagamento
                      </p>
                      <p className="font-medium capitalize">
                        {payment.payment_method || 'N/A'}
                      </p>
                    </div>
                  </div>
                  {payment.paid_at && (
                    <div className="flex items-center">
                      <CheckCircle className="w-5 h-5 mr-3 text-green-500" />
                      <div>
                        <p className="text-sm text-gray-500">
                          Data de Pagamento
                        </p>
                        <p className="font-medium">
                          {formatDate(payment.paid_at)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {payment.metadata && Object.keys(payment.metadata).length > 0 && (
              <div>
                <h4 className="font-semibold mb-3">Metadados</h4>
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700">
                  <pre className="text-xs overflow-auto">
                    {JSON.stringify(payment.metadata, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            <div>
              <h4 className="font-semibold mb-3">Ações</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {payment.status === 'pending' && (
                  <>
                    <button
                      onClick={() => onAction('approve', payment.id)}
                      disabled={loading}
                      className="flex flex-col items-center justify-center p-3 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors disabled:opacity-50"
                    >
                      <CheckCircle className="w-5 h-5 mb-1" />
                      <span className="text-xs">Aprovar</span>
                    </button>
                    <button
                      onClick={() => onAction('reject', payment.id)}
                      disabled={loading}
                      className="flex flex-col items-center justify-center p-3 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors disabled:opacity-50"
                    >
                      <X className="w-5 h-5 mb-1" />
                      <span className="text-xs">Rejeitar</span>
                    </button>
                  </>
                )}
                {payment.status === 'approved' && (
                  <button
                    onClick={() => onAction('refund', payment.id)}
                    disabled={loading}
                    className="flex flex-col items-center justify-center p-3 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition-colors disabled:opacity-50"
                  >
                    <Receipt className="w-5 h-5 mb-1" />
                    <span className="text-xs">Reembolsar</span>
                  </button>
                )}
                <button className="flex flex-col items-center justify-center p-3 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                  <Download className="w-5 h-5 mb-1" />
                  <span className="text-xs">Exportar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          isDark ? 'bg-gray-900' : 'bg-gray-50'
        }`}
      >
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p
            className={`text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'}`}
          >
            Carregando painel administrativo...
          </p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          isDark ? 'bg-gray-900' : 'bg-gray-50'
        }`}
      >
        <div className="text-center max-w-md mx-auto p-8">
          <AlertCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
          <h2
            className={`text-3xl font-bold mb-4 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}
          >
            Acesso Negado
          </h2>
          <p
            className={`text-lg mb-8 ${
              isDark ? 'text-gray-300' : 'text-gray-600'
            }`}
          >
            Você não possui permissão para acessar o painel administrativo.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-8 py-3 rounded-xl hover:bg-blue-700 transition-colors font-medium"
          >
            Voltar ao Dashboard
          </button>
        </div>
      </div>
    );
  }

  const pendingPaymentsCount = payments.filter(
    (p) => p.status === 'pending'
  ).length;

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1
                className={`text-3xl lg:text-4xl font-bold ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}
              >
                Painel Administrativo
              </h1>
              <p
                className={`text-lg mt-2 ${
                  isDark ? 'text-gray-300' : 'text-gray-600'
                }`}
              >
                Controle total da plataforma - Usuários, Pagamentos e Analytics
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  loadDashboardData();
                }}
                className={`px-4 py-2.5 rounded-xl border transition-colors ${
                  isDark
                    ? 'bg-gray-800 border-gray-600 text-white hover:border-gray-500'
                    : 'bg-white border-gray-300 text-gray-900 hover:border-gray-400'
                }`}
              >
                <option value="1d">Últimas 24h</option>
                <option value="7d">Últimos 7 dias</option>
                <option value="30d">Últimos 30 dias</option>
                <option value="90d">Últimos 90 dias</option>
              </select>

              <button
                onClick={loadDashboardData}
                className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors flex items-center"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={Users}
            title="Total de Usuários"
            value={stats.totalUsers}
            growth={stats.usersGrowth}
            color={
              isDark
                ? 'bg-blue-600/20 text-blue-400'
                : 'bg-blue-100 text-blue-600'
            }
          />
          <StatCard
            icon={DollarSign}
            title="Receita Total"
            value={formatCurrency(stats.totalRevenue)}
            growth={stats.revenueGrowth}
            color={
              isDark
                ? 'bg-green-600/20 text-green-400'
                : 'bg-green-100 text-green-600'
            }
            subtitle={`${stats.approvedPayments} pagamentos`}
          />
          <StatCard
            icon={Crown}
            title="Assinaturas Ativas"
            value={stats.activeSubscriptions}
            color={
              isDark
                ? 'bg-purple-600/20 text-purple-400'
                : 'bg-purple-100 text-purple-600'
            }
          />
          <StatCard
            icon={Download}
            title="Downloads"
            value={stats.totalDownloads}
            color={
              isDark
                ? 'bg-orange-600/20 text-orange-400'
                : 'bg-orange-100 text-orange-600'
            }
            subtitle={`${pendingPaymentsCount} pendentes`}
          />
        </div>

        {/* Main Content */}
        <div
          className={`rounded-2xl shadow-sm border ${
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}
        >
          {/* Tab Navigation */}
          <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'overview', label: 'Visão Geral', icon: BarChart3 },
                {
                  id: 'users',
                  label: 'Usuários',
                  icon: Users,
                  count: allUsers.length,
                },
                {
                  id: 'payments',
                  label: 'Pagamentos',
                  icon: CreditCard,
                  count: payments.length,
                },
                {
                  id: 'subscriptions',
                  label: 'Assinaturas',
                  icon: Crown,
                  count: subscriptions.length,
                },
                {
                  id: 'downloads',
                  label: 'Downloads',
                  icon: Download,
                  count: downloads.length,
                },
                {
                  id: 'plans',
                  label: 'Planos',
                  icon: Gem,
                  count: plans.length,
                },
              ].map((tab) => (
                <TabButton
                  key={tab.id}
                  id={tab.id}
                  label={tab.label}
                  icon={tab.icon}
                  isActive={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  count={tab.count || 0}
                />
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-6">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div
                    className={`p-6 rounded-xl border ${
                      isDark
                        ? 'bg-gray-700 border-gray-600'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <h3
                      className={`text-xl font-semibold mb-4 ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}
                    >
                      Resumo Financeiro
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span
                          className={`font-medium ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Pagamentos Aprovados
                        </span>
                        <span className="font-bold text-green-600 text-lg">
                          {stats.approvedPayments}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span
                          className={`font-medium ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Pagamentos Pendentes
                        </span>
                        <span className="font-bold text-yellow-600 text-lg">
                          {stats.pendingPayments}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span
                          className={`font-medium ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Total Recebido
                        </span>
                        <span className="font-bold text-blue-600 text-lg">
                          {formatCurrency(stats.totalRevenue)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`p-6 rounded-xl border ${
                      isDark
                        ? 'bg-gray-700 border-gray-600'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <h3
                      className={`text-xl font-semibold mb-4 ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}
                    >
                      Métricas da Plataforma
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span
                          className={`font-medium ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Usuários Registrados
                        </span>
                        <div className="flex items-center">
                          <span className="font-bold text-lg mr-2">
                            {stats.totalUsers}
                          </span>
                          {stats.usersGrowth >= 0 ? (
                            <ArrowUpRight className="w-4 h-4 text-green-500" />
                          ) : (
                            <ArrowDownRight className="w-4 h-4 text-red-500" />
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span
                          className={`font-medium ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Assinaturas Ativas
                        </span>
                        <span className="font-bold text-lg">
                          {stats.activeSubscriptions}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span
                          className={`font-medium ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Downloads Realizados
                        </span>
                        <span className="font-bold text-lg">
                          {stats.totalDownloads}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3
                    className={`text-xl font-semibold mb-4 ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    Atividade Recente
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div
                      className={`p-4 rounded-lg border ${
                        isDark
                          ? 'bg-gray-700 border-gray-600'
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-center mb-2">
                        <UserPlus className="w-5 h-5 text-blue-500 mr-2" />
                        <span className="font-medium">Novos Usuários</span>
                      </div>
                      <p className="text-2xl font-bold">12</p>
                      <p className="text-sm text-gray-500">últimos 7 dias</p>
                    </div>
                    <div
                      className={`p-4 rounded-lg border ${
                        isDark
                          ? 'bg-gray-700 border-gray-600'
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-center mb-2">
                        <DownloadCloud className="w-5 h-5 text-green-500 mr-2" />
                        <span className="font-medium">Downloads Hoje</span>
                      </div>
                      <p className="text-2xl font-bold">8</p>

                      <p className="text-sm text-gray-500">até o momento</p>
                    </div>
                    <div
                      className={`p-4 rounded-lg border ${
                        isDark
                          ? 'bg-gray-700 border-gray-600'
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-center mb-2">
                        <CreditCard className="w-5 h-5 text-purple-500 mr-2" />
                        <span className="font-medium">Receita Hoje</span>
                      </div>
                      <p className="text-2xl font-bold">
                        {formatCurrency(245.7)}
                      </p>
                      <p className="text-sm text-gray-500">até o momento</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                  <h3
                    className={`text-xl font-semibold ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    Gerenciamento de Usuários ({allUsers.length})
                  </h3>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Buscar usuários..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`pl-10 pr-4 py-2 rounded-lg border transition-colors ${
                          isDark
                            ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                        }`}
                      />
                    </div>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className={`px-4 py-2 rounded-lg border transition-colors ${
                        isDark
                          ? 'bg-gray-700 border-gray-600 text-white'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="all">Todos</option>
                      <option value="active">Com assinatura</option>
                      <option value="inactive">Sem assinatura</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr
                        className={`border-b ${
                          isDark ? 'border-gray-700' : 'border-gray-200'
                        }`}
                      >
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Usuário
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Email
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Assinatura
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Pagamentos
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Downloads
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Registro
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Ações
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {allUsers
                        .filter((user) => {
                          const matchesSearch =
                            !searchTerm ||
                            user.email
                              .toLowerCase()
                              .includes(searchTerm.toLowerCase());

                          const matchesStatus =
                            statusFilter === 'all' ||
                            (statusFilter === 'active' &&
                              user.active_subscription) ||
                            (statusFilter === 'inactive' &&
                              !user.active_subscription);

                          return matchesSearch && matchesStatus;
                        })
                        .slice(0, 20)
                        .map((user) => (
                          <tr
                            key={user.id}
                            className={`hover:${
                              isDark ? 'bg-gray-700' : 'bg-gray-50'
                            } transition-colors`}
                          >
                            <td className="py-4 px-4">
                              <div className="flex items-center">
                                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                  <Users className="w-4 h-4 text-white" />
                                </div>
                                <div className="ml-3">
                                  <p
                                    className={`font-medium ${
                                      isDark ? 'text-white' : 'text-gray-900'
                                    }`}
                                  >
                                    {user.id.substring(0, 8)}...
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`text-sm ${
                                  isDark ? 'text-gray-300' : 'text-gray-600'
                                }`}
                              >
                                {user.email}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              {user.active_subscription ? (
                                <div className="flex items-center">
                                  <Crown className="w-4 h-4 text-yellow-500 mr-1" />
                                  <span className="text-sm font-medium">
                                    {
                                      user.active_subscription
                                        .subscription_plans?.name
                                    }
                                  </span>
                                </div>
                              ) : (
                                <span className="text-sm text-gray-500">
                                  Nenhuma
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`font-bold ${
                                  isDark ? 'text-green-400' : 'text-green-600'
                                }`}
                              >
                                {user.payments_count}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`font-bold ${
                                  isDark ? 'text-purple-400' : 'text-purple-600'
                                }`}
                              >
                                {user.downloads_count}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`text-sm ${
                                  isDark ? 'text-gray-400' : 'text-gray-500'
                                }`}
                              >
                                {formatDate(user.created_at)}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex space-x-2">
                                <button
                                  onClick={() =>
                                    handleUserAction('view', user.id)
                                  }
                                  className={`p-1.5 rounded-lg transition-colors ${
                                    isDark
                                      ? 'hover:bg-gray-600 text-blue-400'
                                      : 'hover:bg-blue-50 text-blue-600'
                                  }`}
                                  title="Ver detalhes"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() =>
                                    handleUserAction('activate_plan', user.id, {
                                      planId: 'premium',
                                    })
                                  }
                                  className={`p-1.5 rounded-lg transition-colors ${
                                    isDark
                                      ? 'hover:bg-gray-600 text-green-400'
                                      : 'hover:bg-green-50 text-green-600'
                                  }`}
                                  title="Ativar plano"
                                >
                                  <Crown className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() =>
                                    handleUserAction('delete', user.id)
                                  }
                                  className={`p-1.5 rounded-lg transition-colors ${
                                    isDark
                                      ? 'hover:bg-gray-600 text-red-400'
                                      : 'hover:bg-red-50 text-red-600'
                                  }`}
                                  title="Excluir usuário"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                {allUsers.length === 0 && (
                  <div className="text-center py-12">
                    <Users
                      className={`w-12 h-12 mx-auto mb-4 ${
                        isDark ? 'text-gray-600' : 'text-gray-400'
                      }`}
                    />
                    <p
                      className={`text-lg font-medium ${
                        isDark ? 'text-gray-300' : 'text-gray-600'
                      }`}
                    >
                      Nenhum usuário encontrado
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Payments Tab */}
            {activeTab === 'payments' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                  <h3
                    className={`text-xl font-semibold ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    Histórico de Pagamentos ({payments.length})
                  </h3>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Buscar pagamentos..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`pl-10 pr-4 py-2 rounded-lg border transition-colors ${
                          isDark
                            ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                        }`}
                      />
                    </div>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className={`px-4 py-2 rounded-lg border transition-colors ${
                        isDark
                          ? 'bg-gray-700 border-gray-600 text-white'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="all">Todos os Status</option>
                      <option value="pending">Pendente</option>
                      <option value="approved">Aprovado</option>
                      <option value="rejected">Rejeitado</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr
                        className={`border-b ${
                          isDark ? 'border-gray-700' : 'border-gray-200'
                        }`}
                      >
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          ID
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Usuário
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Valor
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Método
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Status
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Data
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Ações
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {payments
                        .filter((payment) => {
                          const matchesSearch =
                            !searchTerm ||
                            payment.id
                              .toLowerCase()
                              .includes(searchTerm.toLowerCase()) ||
                            payment.user?.email
                              .toLowerCase()
                              .includes(searchTerm.toLowerCase());

                          const matchesStatus =
                            statusFilter === 'all' ||
                            payment.status === statusFilter;

                          return matchesSearch && matchesStatus;
                        })
                        .slice(0, 20)
                        .map((payment) => (
                          <tr
                            key={payment.id}
                            className={`hover:${
                              isDark ? 'bg-gray-700' : 'bg-gray-50'
                            } transition-colors`}
                          >
                            <td className="py-4 px-4">
                              <span
                                className={`font-mono text-sm ${
                                  isDark ? 'text-gray-300' : 'text-gray-600'
                                }`}
                              >
                                {payment.id.substring(0, 8)}...
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`text-sm ${
                                  isDark ? 'text-gray-300' : 'text-gray-600'
                                }`}
                              >
                                {payment.user?.email || 'N/A'}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`font-bold ${
                                  isDark ? 'text-green-400' : 'text-green-600'
                                }`}
                              >
                                {formatCurrency(payment.amount)}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`text-sm capitalize ${
                                  isDark ? 'text-gray-300' : 'text-gray-600'
                                }`}
                              >
                                {payment.payment_method || 'N/A'}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              {getStatusBadge(payment.status)}
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`text-sm ${
                                  isDark ? 'text-gray-400' : 'text-gray-500'
                                }`}
                              >
                                {formatDate(payment.created_at)}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex space-x-2">
                                <button
                                  onClick={() =>
                                    handlePaymentAction('view', payment.id)
                                  }
                                  className={`p-1.5 rounded-lg transition-colors ${
                                    isDark
                                      ? 'hover:bg-gray-600 text-blue-400'
                                      : 'hover:bg-blue-50 text-blue-600'
                                  }`}
                                  title="Ver detalhes"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                {payment.status === 'pending' && (
                                  <>
                                    <button
                                      onClick={() =>
                                        handlePaymentAction(
                                          'approve',
                                          payment.id
                                        )
                                      }
                                      className={`p-1.5 rounded-lg transition-colors ${
                                        isDark
                                          ? 'hover:bg-gray-600 text-green-400'
                                          : 'hover:bg-green-50 text-green-600'
                                      }`}
                                      title="Aprovar pagamento"
                                    >
                                      <CheckCircle className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() =>
                                        handlePaymentAction(
                                          'reject',
                                          payment.id
                                        )
                                      }
                                      className={`p-1.5 rounded-lg transition-colors ${
                                        isDark
                                          ? 'hover:bg-gray-600 text-red-400'
                                          : 'hover:bg-red-50 text-red-600'
                                      }`}
                                      title="Rejeitar pagamento"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                                {payment.status === 'approved' && (
                                  <button
                                    onClick={() =>
                                      handlePaymentAction('refund', payment.id)
                                    }
                                    className={`p-1.5 rounded-lg transition-colors ${
                                      isDark
                                        ? 'hover:bg-gray-600 text-yellow-400'
                                        : 'hover:bg-yellow-50 text-yellow-600'
                                    }`}
                                    title="Reembolsar pagamento"
                                  >
                                    <Receipt className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                {payments.length === 0 && (
                  <div className="text-center py-12">
                    <CreditCard
                      className={`w-12 h-12 mx-auto mb-4 ${
                        isDark ? 'text-gray-600' : 'text-gray-400'
                      }`}
                    />
                    <p
                      className={`text-lg font-medium ${
                        isDark ? 'text-gray-300' : 'text-gray-600'
                      }`}
                    >
                      Nenhum pagamento encontrado
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Subscriptions Tab */}
            {activeTab === 'subscriptions' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                  <h3
                    className={`text-xl font-semibold ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    Assinaturas ({subscriptions.length})
                  </h3>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Buscar assinaturas..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`pl-10 pr-4 py-2 rounded-lg border transition-colors ${
                          isDark
                            ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                        }`}
                      />
                    </div>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className={`px-4 py-2 rounded-lg border transition-colors ${
                        isDark
                          ? 'bg-gray-700 border-gray-600 text-white'
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="all">Todos os Status</option>
                      <option value="active">Ativa</option>
                      <option value="expired">Expirada</option>
                      <option value="cancelled">Cancelada</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr
                        className={`border-b ${
                          isDark ? 'border-gray-700' : 'border-gray-200'
                        }`}
                      >
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Usuário
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Plano
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Status
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Início
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Expiração
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Valor
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {subscriptions
                        .filter((subscription) => {
                          const matchesSearch =
                            !searchTerm ||
                            subscription.user?.email
                              .toLowerCase()
                              .includes(searchTerm.toLowerCase()) ||
                            subscription.plan?.name
                              .toLowerCase()
                              .includes(searchTerm.toLowerCase());

                          const matchesStatus =
                            statusFilter === 'all' ||
                            subscription.status === statusFilter;

                          return matchesSearch && matchesStatus;
                        })
                        .slice(0, 20)
                        .map((subscription) => (
                          <tr
                            key={subscription.id}
                            className={`hover:${
                              isDark ? 'bg-gray-700' : 'bg-gray-50'
                            } transition-colors`}
                          >
                            <td className="py-4 px-4">
                              <span
                                className={`text-sm ${
                                  isDark ? 'text-gray-300' : 'text-gray-600'
                                }`}
                              >
                                {subscription.user?.email || 'N/A'}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`font-medium ${
                                  isDark ? 'text-white' : 'text-gray-900'
                                }`}
                              >
                                {subscription.plan?.name || 'N/A'}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              {getStatusBadge(subscription.status)}
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`text-sm ${
                                  isDark ? 'text-gray-400' : 'text-gray-500'
                                }`}
                              >
                                {formatDate(subscription.starts_at)}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`text-sm ${
                                  isDark ? 'text-gray-400' : 'text-gray-500'
                                }`}
                              >
                                {formatDate(subscription.expires_at)}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`font-bold ${
                                  isDark ? 'text-green-400' : 'text-green-600'
                                }`}
                              >
                                {formatCurrency(subscription.plan?.price)}
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                {subscriptions.length === 0 && (
                  <div className="text-center py-12">
                    <Crown
                      className={`w-12 h-12 mx-auto mb-4 ${
                        isDark ? 'text-gray-600' : 'text-gray-400'
                      }`}
                    />
                    <p
                      className={`text-lg font-medium ${
                        isDark ? 'text-gray-300' : 'text-gray-600'
                      }`}
                    >
                      Nenhuma assinatura encontrada
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Downloads Tab */}
            {activeTab === 'downloads' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                  <h3
                    className={`text-xl font-semibold ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    Histórico de Downloads ({downloads.length})
                  </h3>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Buscar downloads..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`pl-10 pr-4 py-2 rounded-lg border transition-colors ${
                          isDark
                            ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr
                        className={`border-b ${
                          isDark ? 'border-gray-700' : 'border-gray-200'
                        }`}
                      >
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Usuário
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Data
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          IP
                        </th>
                        <th
                          className={`text-left py-3 px-4 font-semibold text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-600'
                          }`}
                        >
                          Pagamento
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {downloads
                        .filter((download) => {
                          const matchesSearch =
                            !searchTerm ||
                            download.user?.email
                              .toLowerCase()
                              .includes(searchTerm.toLowerCase());

                          return matchesSearch;
                        })
                        .slice(0, 20)
                        .map((download) => (
                          <tr
                            key={download.id}
                            className={`hover:${
                              isDark ? 'bg-gray-700' : 'bg-gray-50'
                            } transition-colors`}
                          >
                            <td className="py-4 px-4">
                              <span
                                className={`text-sm ${
                                  isDark ? 'text-gray-300' : 'text-gray-600'
                                }`}
                              >
                                {download.user?.email || 'N/A'}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`text-sm ${
                                  isDark ? 'text-gray-400' : 'text-gray-500'
                                }`}
                              >
                                {formatDate(download.downloaded_at)}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`font-mono text-xs ${
                                  isDark ? 'text-gray-400' : 'text-gray-500'
                                }`}
                              >
                                {download.ip_address || 'N/A'}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              {download.payment ? (
                                <span
                                  className={`text-xs ${
                                    download.payment.status === 'approved'
                                      ? 'text-green-500'
                                      : 'text-yellow-500'
                                  }`}
                                >
                                  {formatCurrency(download.payment.amount)} (
                                  {download.payment.status})
                                </span>
                              ) : (
                                <span className="text-xs text-gray-500">
                                  N/A
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                {downloads.length === 0 && (
                  <div className="text-center py-12">
                    <Download
                      className={`w-12 h-12 mx-auto mb-4 ${
                        isDark ? 'text-gray-600' : 'text-gray-400'
                      }`}
                    />
                    <p
                      className={`text-lg font-medium ${
                        isDark ? 'text-gray-300' : 'text-gray-600'
                      }`}
                    >
                      Nenhum download encontrado
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Plans Tab */}
            {activeTab === 'plans' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                  <h3
                    className={`text-xl font-semibold ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    Planos de Assinatura ({plans.length})
                  </h3>

                  <button className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                    <Plus className="w-4 h-4" />
                    <span>Novo Plano</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {plans.map((plan) => (
                    <div
                      key={plan.id}
                      className={`p-6 rounded-xl border transition-all duration-200 hover:shadow-lg ${
                        isDark
                          ? 'bg-gray-800 border-gray-700 hover:border-gray-600'
                          : 'bg-white border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h4
                          className={`text-lg font-semibold ${
                            isDark ? 'text-white' : 'text-gray-900'
                          }`}
                        >
                          {plan.name}
                        </h4>
                        {plan.is_active ? (
                          <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                            Ativo
                          </span>
                        ) : (
                          <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                            Inativo
                          </span>
                        )}
                      </div>

                      <div
                        className={`text-2xl font-bold mb-4 ${
                          isDark ? 'text-white' : 'text-gray-900'
                        }`}
                      >
                        {formatCurrency(plan.price)}
                        <span className="text-sm font-normal text-gray-500">
                          /{plan.duration_months} meses
                        </span>
                      </div>

                      <div className="mb-4">
                        <p
                          className={`text-sm ${
                            isDark ? 'text-gray-400' : 'text-gray-600'
                          }`}
                        >
                          {plan.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex space-x-2">
                          <button
                            className={`p-1.5 rounded-lg transition-colors ${
                              isDark
                                ? 'hover:bg-gray-700 text-blue-400'
                                : 'hover:bg-blue-50 text-blue-600'
                            }`}
                            title="Editar plano"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            className={`p-1.5 rounded-lg transition-colors ${
                              isDark
                                ? 'hover:bg-gray-700 text-red-400'
                                : 'hover:bg-red-50 text-red-600'
                            }`}
                            title="Excluir plano"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <span
                          className={`text-xs ${
                            isDark ? 'text-gray-500' : 'text-gray-500'
                          }`}
                        >
                          {plan.max_downloads} downloads/mês
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {plans.length === 0 && (
                  <div className="text-center py-12">
                    <Gem
                      className={`w-12 h-12 mx-auto mb-4 ${
                        isDark ? 'text-gray-600' : 'text-gray-400'
                      }`}
                    />
                    <p
                      className={`text-lg font-medium ${
                        isDark ? 'text-gray-300' : 'text-gray-600'
                      }`}
                    >
                      Nenhum plano encontrado
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* User Modal */}
      {showUserModal && (
        <UserModal
          user={selectedUser}
          onClose={() => setShowUserModal(false)}
          onAction={handleUserAction}
          loading={userActionLoading}
        />
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          payment={selectedPayment}
          onClose={() => setShowPaymentModal(false)}
          onAction={handlePaymentAction}
          loading={paymentActionLoading}
        />
      )}
    </div>
  );
}

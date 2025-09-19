import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';

const PaymentContext = createContext();

export const usePayment = () => {
  const context = useContext(PaymentContext);
  if (!context) {
    throw new Error('usePayment must be used within a PaymentProvider');
  }
  return context;
};

export const PaymentProvider = ({ children }) => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState([]);

  // Carregar planos disponíveis
  useEffect(() => {
    fetchPlans();
  }, []);

  // Carregar assinatura do usuário
  useEffect(() => {
    if (user) {
      fetchUserSubscription();
    } else {
      setSubscription(null);
      setLoading(false);
    }
  }, [user]);

  const fetchPlans = async () => {
    try {
      console.log('Fetching subscription plans...');
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('is_active', true)
        .order('price', { ascending: true });

      if (error) {
        console.error('Error fetching plans:', error);
        throw error;
      }
      
      console.log('Plans fetched:', data);
      setPlans(data || []);
    } catch (error) {
      console.error('Error fetching plans:', error);
      setPlans([]);
    }
  };

  const fetchUserSubscription = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('user_subscriptions')
        .select(`
          *,
          subscription_plans (*)
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .gt('expires_at', new Date().toISOString())
        .order('expires_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        throw error;
      }

      setSubscription(data);
    } catch (error) {
      console.error('Error fetching subscription:', error);
      setSubscription(null);
    } finally {
      setLoading(false);
    }
  };

  const createPixPayment = async (paymentData) => {
    try {
      const { data, error } = await supabase.functions.invoke('create-pix-payment', {
        body: paymentData
      });

      if (error) throw error;
      return { success: true, payment: data };
    } catch (error) {
      console.error('Error creating PIX payment:', error);
      return { success: false, error: error.message };
    }
  };

  const createPixPaymentOld = async (paymentData) => {
    try {
      const { data, error } = await supabase.functions.invoke('create-pix-payment', {
        body: paymentData
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating PIX payment:', error);
      throw error;
    }
  };

  const checkPaymentStatus = async (paymentId) => {
    try {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('id', paymentId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error checking payment status:', error);
      throw error;
    }
  };

  const checkDownloadLimits = async () => {
    if (!user) return { canDownload: false, reason: 'not_authenticated' };

    try {
      const { data, error } = await supabase.rpc('check_download_limits', {
        user_uuid: user.id
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error checking download limits:', error);
      return { 
        canDownload: false, 
        reason: 'error',
        message: 'Erro ao verificar limites de download'
      };
    }
  };

  const hasActiveSubscription = () => {
    return subscription && subscription.status === 'active' && new Date(subscription.expires_at) > new Date();
  };

  const canDownloadResume = async (resumeId) => {
    if (!user) return false;

    try {
      const { data, error } = await supabase.rpc('can_download_resume', {
        user_uuid: user.id,
        resume_uuid: resumeId
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error checking download permission:', error);
      return false;
    }
  };

  const canDownloadResumeOld = async (resumeId) => {
    // Se tem assinatura ativa, pode baixar
    if (hasActiveSubscription()) {
      return true;
    }

    // Verificar se já pagou por este currículo específico
    try {
      const { data, error } = await supabase
        .from('single_downloads')
        .select(`
          *,
          payments (status)
        `)
        .eq('user_id', user.id)
        .eq('resume_id', resumeId)
        .eq('payments.status', 'approved')
        .limit(1);

      if (error) throw error;
      return data && data.length > 0;
    } catch (error) {
      console.error('Error checking download permission:', error);
      return false;
    }
  };

  const getRemainingDownloads = () => {
    if (!subscription || !subscription.subscription_plans) {
      return 0;
    }

    const plan = subscription.subscription_plans;
    if (plan.max_downloads === -1) {
      return Infinity; // Ilimitado
    }

    // Aqui você pode implementar lógica para contar downloads usados
    return plan.max_downloads;
  };

  const value = {
    subscription,
    plans,
    loading,
    hasActiveSubscription,
    canDownloadResume,
    checkDownloadLimits,
    getRemainingDownloads,
    createPixPayment,
    checkPaymentStatus,
    fetchUserSubscription,
    fetchPlans
  };

  return (
    <PaymentContext.Provider value={value}>
      {children}
    </PaymentContext.Provider>
  );
};
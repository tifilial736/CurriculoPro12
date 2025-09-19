import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Webhook received from MercadoPago')
    
    // Parse webhook data
    const webhookData = await req.json()
    console.log('Webhook data:', JSON.stringify(webhookData, null, 2))

    // Verificar se é notificação de pagamento
    if (webhookData.type !== 'payment') {
      console.log('Not a payment notification, ignoring')
      return new Response('OK', { status: 200 })
    }

    const paymentId = webhookData.data?.id
    if (!paymentId) {
      console.log('No payment ID in webhook data')
      return new Response('OK', { status: 200 })
    }

    // Buscar detalhes do pagamento no MercadoPago
    const accessToken = Deno.env.get('MERCADOPAGO_ACCESS_TOKEN') || 'TEST-1640620058087118-091100-2d144f411d70866d8b8b3bdad78b9f9d-159440815'
    if (!accessToken) {
      throw new Error('MercadoPago access token not configured')
    }

    const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    })

    if (!mpResponse.ok) {
      throw new Error('Failed to fetch payment details from MercadoPago')
    }

    const mpPayment = await mpResponse.json()
    console.log('MercadoPago payment details:', JSON.stringify(mpPayment, null, 2))

    // Inicializar Supabase client (service role para webhook)
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Buscar pagamento no banco
    const { data: payment, error: paymentError } = await supabaseClient
      .from('payments')
      .select('*')
      .eq('mercadopago_payment_id', paymentId.toString())
      .single()

    if (paymentError || !payment) {
      console.error('Payment not found in database:', paymentError)
      return new Response('Payment not found', { status: 404 })
    }

    // Mapear status do MercadoPago
    let newStatus = 'pending'
    switch (mpPayment.status) {
      case 'approved':
        newStatus = 'approved'
        break
      case 'rejected':
        newStatus = 'rejected'
        break
      case 'cancelled':
        newStatus = 'cancelled'
        break
      case 'refunded':
        newStatus = 'refunded'
        break
      default:
        newStatus = 'pending'
    }

    // Atualizar status do pagamento
    const { error: updateError } = await supabaseClient
      .from('payments')
      .update({
        status: newStatus,
        paid_at: mpPayment.status === 'approved' ? new Date().toISOString() : null,
        metadata: {
          ...payment.metadata,
          webhook_data: webhookData,
          mercadopago_payment: mpPayment
        }
      })
      .eq('id', payment.id)

    if (updateError) {
      console.error('Failed to update payment status:', updateError)
      throw updateError
    }

    // Se pagamento aprovado, processar ações específicas
    if (newStatus === 'approved') {
      console.log('Payment approved, processing...')

      if (payment.type === 'subscription') {
        // Ativar assinatura
        const { data: plan } = await supabaseClient
          .from('subscription_plans')
          .select('*')
          .eq('id', payment.plan_id)
          .single()

        if (plan) {
          const startsAt = new Date()
          const expiresAt = new Date()
          expiresAt.setMonth(expiresAt.getMonth() + plan.duration_months)

          await supabaseClient
            .from('user_subscriptions')
            .insert({
              user_id: payment.user_id,
              plan_id: payment.plan_id,
              status: 'active',
              starts_at: startsAt.toISOString(),
              expires_at: expiresAt.toISOString(),
              payment_id: payment.id
            })

          console.log('Subscription activated for user:', payment.user_id)
        }
      } else if (payment.type === 'single_download') {
        // Registrar download pago
        await supabaseClient
          .from('single_downloads')
          .insert({
            user_id: payment.user_id,
            resume_id: payment.resume_id,
            payment_id: payment.id
          })

        console.log('Single download registered for user:', payment.user_id)
      }
    }

    console.log('Webhook processed successfully')
    return new Response('OK', { status: 200 })

  } catch (error) {
    console.error('Error processing webhook:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
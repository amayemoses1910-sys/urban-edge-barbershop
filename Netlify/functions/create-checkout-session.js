// netlify/functions/create-checkout-session.js

const Stripe = require('stripe');

// Verify Stripe key exists
if (!process.env.STRIPE_SECRET_KEY) {
  console.error('STRIPE_SECRET_KEY is missing from Netlify Environment Variables');
}

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const DEPOSIT_AMOUNT_PENCE = 500; // £5.00 deposit

exports.handler = async (event) => {
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };

  // Handle preflight requests
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: '',
    };
  }

  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({
        error: 'Method Not Allowed',
      }),
    };
  }

  try {
    // Ensure Stripe key exists
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error(
        'STRIPE_SECRET_KEY is not configured in Netlify Environment Variables'
      );
    }

    // Parse request body
    const body = JSON.parse(event.body || '{}');

    const { name, email, service, date } = body;

    // Validate required fields
    if (!name || !email || !service || !date) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          error: 'Missing required booking details.',
          received: {
            name: !!name,
            email: !!email,
            service: !!service,
            date: !!date,
          },
        }),
      };
    }

    // Get deployed site URL
    const siteUrl =
      process.env.URL ||
      process.env.DEPLOY_PRIME_URL ||
      'http://localhost:8888';

    console.log('Creating Stripe session for:', {
      name,
      email,
      service,
      date,
    });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',

      payment_method_types: ['card'],

      customer_email: email,

      line_items: [
        {
          price_data: {
            currency: 'gbp',

            product_data: {
              name: `Booking Deposit - ${service}`,
              description: `Appointment on ${date} for ${name}`,
            },

            unit_amount: DEPOSIT_AMOUNT_PENCE,
          },

          quantity: 1,
        },
      ],

      metadata: {
        customer_name: name,
        service,
        appointment_date: date,
      },

      success_url: `${siteUrl}/success.html?session_id={CHECKOUT_SESSION_ID}`,

      cancel_url: `${siteUrl}/contact.html?payment=cancelled`,
    });

    console.log('Stripe Session Created:', session.id);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        sessionId: session.id,
        url: session.url,
      }),
    };
  } catch (err) {
    console.error('STRIPE CHECKOUT ERROR');
    console.error(err);

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        error: err.message,
        type: err.type || 'unknown',
        code: err.code || null,
      }),
    };
  }
};
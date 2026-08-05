// netlify/functions/create-checkout-session.js
//
// Creates a Stripe Checkout Session for a flat £5 booking deposit.
// Requires the STRIPE_SECRET_KEY environment variable to be set in your
// Netlify site settings (Site configuration -> Environment variables).
//
// Install dependency once, from the project root, before deploying:
//   npm install stripe

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const DEPOSIT_AMOUNT_PENCE = 500; // £5.00 flat deposit, adjust as needed

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { name, email, service, date } = JSON.parse(event.body || '{}');

    if (!name || !email || !service || !date) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required booking details.' }),
      };
    }

    const siteUrl = process.env.URL || 'http://localhost:8888';

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      customer_email: email,
      line_items: [
        {
          price_data: {
            currency: 'gbp',
            product_data: {
              name: `Booking deposit — ${service}`,
              description: `Deposit to secure appointment on ${date} for ${name}`,
            },
            unit_amount: DEPOSIT_AMOUNT_PENCE,
          },
          quantity: 1,
        },
      ],
      metadata: {
        name,
        service,
        date,
      },
      success_url: `${siteUrl}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/contact.html?payment=cancelled`,
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ url: session.url }),
    };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Could not create checkout session.' }),
    };
  }
};

# Adding the £5 Deposit Payment (Stripe + Netlify)

## What changed
- `netlify/functions/create-checkout-session.js` - serverless function that talks to Stripe
- `netlify.toml` - tells Netlify where the functions live
- `package.json` - lists the `stripe` npm package the function needs
- `contact.html` - button now says "Pay £5 Deposit & Book", deposit note added
- `script.js` - form submit now calls the function and redirects to Stripe's hosted checkout page
- `success.html` - shown after a successful payment

## One-time setup

1. **Create a Stripe account** at https://dashboard.stripe.com/register (free).
2. In the Stripe Dashboard, go to **Developers -> API keys** and copy your **Secret key** (starts with `sk_test_...` while testing).
3. **Deploy this folder to Netlify:**
   - Push it to a GitHub repo, then in Netlify: "Add new site" -> "Import an existing project" -> pick the repo.
   - Or drag-and-drop the folder into Netlify's dashboard (Netlify will auto-detect `netlify.toml`).
4. In Netlify: **Site configuration -> Environment variables**, add:
   - `STRIPE_SECRET_KEY` = your Stripe secret key from step 2
5. Redeploy the site so the function picks up the new environment variable.

## Testing
Stripe gives you test card numbers so you don't need real money to test:
- Card number: `4242 4242 4242 4242`
- Any future expiry date, any 3-digit CVC, any postcode

Go through the booking form on the live Netlify URL, submit, and you should land on Stripe's checkout page, then get redirected to `success.html` after "paying."

## Going live
When ready to accept real payments, switch to your **live** Stripe API key (Dashboard toggle "Test mode" off, grab the `sk_live_...` key) and update the Netlify environment variable.

## Note on local testing
The function needs Netlify's dev environment to run locally (plain `file://` won't work since there's no server). If you want to test on your machine before deploying:
```
npm install -g netlify-cli
npm install
netlify dev
```
Then open the local URL Netlify CLI prints out.

<?php
// Copy to shop-config.php, one level above public_html on the server, and fill
// it in there. Never put real keys in this repository or anywhere public.

// Stripe > Developers > API keys. A restricted key with only "Checkout Sessions: Write".
// A test key keeps the shop closed to the public; a live key opens it.
const STRIPE_SECRET_KEY = '';

// Stripe > Developers > Webhooks > your endpoint > Signing secret. Starts with whsec_
const STRIPE_WEBHOOK_SECRET = '';

// Stripe > Settings > Billing > Customer portal > the link customers log in with.
const STRIPE_PORTAL_URL = '';

// Any long random text. While test keys are in place, the shop opens only at
// /services/?test=THIS-CODE#shop
const SHOP_TEST_CODE = '';

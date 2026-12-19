# Deploying the NOAA proxy (about 5 minutes, free, no credit card)

1. Go to https://dash.cloudflare.com/sign-up and create a free account (just email + password).
2. Once logged in, click **Workers & Pages** in the left sidebar.
3. Click **Create**, then **Create Worker**.
4. Give it any name (e.g. `radical-gardening-noaa-proxy`) — this name becomes part of its web address.
5. Click **Deploy** to create it with the default placeholder code.
6. Click **Edit code**.
7. Select all the existing code and delete it, then paste in the contents of `noaa-proxy-worker.js` (sent alongside this file).
8. Click **Save and Deploy** (or just **Deploy**).
9. Cloudflare will show you the Worker's web address, something like:
   `https://radical-gardening-noaa-proxy.<your-subdomain>.workers.dev`
   Copy that full address and send it back — once I have it, I'll wire it into the calendar and the auto-fill will work.

That's it. This runs on Cloudflare's free tier (100,000 requests a day, far more than this will ever use), nothing to pay for and nothing else to maintain.

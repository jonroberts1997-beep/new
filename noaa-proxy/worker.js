// Radical Gardening NOAA proxy.
//
// Browsers block the planting calendar from calling NOAA's climate API
// directly (NOAA's server doesn't send the CORS header a browser needs
// to read the response). This tiny proxy sits in between: the calendar
// calls this Worker instead of NOAA directly, this Worker calls NOAA
// (with the real token, kept server-side here, not in the page's own
// code anymore) and hands the response back with the CORS header added.
//
// Deployment: paste this whole file into a new Cloudflare Worker and
// deploy it. See DEPLOY.md in the same folder for exact steps.

const NOAA_TOKEN = "KBNRlqBHyGkprOcMeXilcIvFpPbNxXEa";
const NOAA_BASE = "https://www.ncei.noaa.gov/cdo-web/api/v2";

export default {
  async fetch(request) {
    // Preflight request every browser sends before the real one.
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, OPTIONS",
          "Access-Control-Allow-Headers": "*",
          "Access-Control-Max-Age": "86400"
        }
      });
    }

    if (request.method !== "GET") {
      return new Response("Only GET is supported", { status: 405 });
    }

    const url = new URL(request.url);
    // Whatever path+query the calendar asked this Worker for (e.g.
    // "/stations?extent=...") gets forwarded straight to NOAA's own
    // API at the same path, with the real token attached here.
    const noaaUrl = NOAA_BASE + url.pathname + url.search;

    let noaaResp;
    try {
      noaaResp = await fetch(noaaUrl, { headers: { token: NOAA_TOKEN } });
    } catch (err) {
      return new Response(JSON.stringify({ error: "noaa-unreachable" }), {
        status: 502,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
      });
    }

    const body = await noaaResp.text();
    return new Response(body, {
      status: noaaResp.status,
      headers: {
        "Content-Type": noaaResp.headers.get("Content-Type") || "application/json",
        "Access-Control-Allow-Origin": "*"
      }
    });
  }
};

/**
 * Cloudflare Worker — Review/testimonial submission handler.
 *
 * Validates input, verifies Turnstile, rate-limits by IP, and emails the
 * review to the owner for moderation with the Cloudflare Email Service
 * `send_email` binding (EMAIL). No data is stored — the owner adds
 * approved reviews as Keystatic entries.
 *
 * Sending to a verified destination address is free on all Workers plans:
 * https://developers.cloudflare.com/email-service/platform/pricing/
 * The From address must be on a domain with Email Routing enabled.
 *
 * Environment variables:
 *   TURNSTILE_SECRET_KEY — Turnstile secret key (secret)
 *   CONTACT_EMAIL        — Owner's email for moderation (secret). Must be a
 *                          verified Email Routing destination address.
 *   SITE_DOMAIN          — Site domain: From address domain, CORS origin
 *   SITE_NAME            — Optional display name for the From address
 *
 * Bindings (set in review-wrangler.toml):
 *   EMAIL        — send_email binding
 *   RATE_LIMITER — Workers Rate Limiting binding, keyed by visitor IP
 */

// Fallback limit, used only when the RATE_LIMITER binding is missing.
// It is kept in the memory of one Worker instance.
const RATE_LIMIT_SECONDS = 60;
const recentSubmissions = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const last = recentSubmissions.get(ip);
  if (last && now - last < RATE_LIMIT_SECONDS * 1000) {
    return true;
  }
  recentSubmissions.set(ip, now);
  for (const [key, time] of recentSubmissions) {
    if (now - time > RATE_LIMIT_SECONDS * 2000) {
      recentSubmissions.delete(key);
    }
  }
  return false;
}

/**
 * Rate limit by IP with the Workers Rate Limiting binding. Approximate and
 * counted per Cloudflare location.
 * https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
 */
async function checkRateLimit(env, ip) {
  if (env.RATE_LIMITER) {
    try {
      const { success } = await env.RATE_LIMITER.limit({ key: `review:${ip}` });
      return !success;
    } catch (err) {
      // Fail open: Turnstile still blocks bots if the limiter is down.
      console.error("Rate limiter failed:", err);
      return false;
    }
  }
  return isRateLimited(ip);
}

function isAllowedOrigin(origin, siteDomain) {
  if (!origin || !siteDomain) return false;
  const allowed = `https://${siteDomain}`;
  return origin === allowed || origin === `https://www.${siteDomain}`;
}

function corsHeaders(origin, siteDomain) {
  if (!isAllowedOrigin(origin, siteDomain)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

/**
 * Where to send a browser after a form post. Only the site's own origins
 * are trusted; anything else goes to the production site.
 */
function siteOrigin(origin, siteDomain) {
  return isAllowedOrigin(origin, siteDomain) ? origin : `https://${siteDomain}`;
}

/**
 * Error reply. A plain HTML form post gets a 303 redirect to a static
 * error page (/review/error/<reason>/). A JSON caller gets JSON.
 * Reasons: invalid, verification, rate-limit, send.
 */
function errorResponse({ isForm, origin, env, status, reason, errors }) {
  if (isForm) {
    return Response.redirect(
      `${siteOrigin(origin, env.SITE_DOMAIN)}/review/error/${reason}/`,
      303,
    );
  }
  return new Response(JSON.stringify({ errors }), {
    status,
    headers: { ...corsHeaders(origin, env.SITE_DOMAIN), "Content-Type": "application/json" },
  });
}

async function verifyTurnstile(token, secret, ip) {
  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      },
    );
    const result = await response.json();
    return result.success === true;
  } catch (err) {
    console.error("Turnstile verification failed:", err);
    return false;
  }
}

function validateInput(name, rating, text) {
  const errors = [];
  if (!name || name.trim().length === 0) errors.push("Name is required.");
  if (rating === undefined || rating === null) {
    errors.push("Rating is required.");
  } else {
    const r = Number(rating);
    if (!Number.isInteger(r) || r < 1 || r > 5) {
      errors.push("Rating must be between 1 and 5.");
    }
  }
  if (!text || text.trim().length === 0) errors.push("Review text is required.");
  if (text && text.length > 2000) errors.push("Review must be under 2000 characters.");
  return errors;
}

function sanitizeName(name) {
  return String(name).replace(/[\r\n\0]/g, "").trim();
}

async function emailReview(env, name, rating, text) {
  const safeName = sanitizeName(name);
  const stars = "★".repeat(rating) + "☆".repeat(5 - rating);
  try {
    await env.EMAIL.send({
      from: {
        email: `reviews@${env.SITE_DOMAIN}`,
        name: `${env.SITE_NAME || env.SITE_DOMAIN} reviews`,
      },
      to: env.CONTACT_EMAIL,
      subject: `New review: ${stars} from ${safeName}`,
      text: [
        `New review submission for moderation:`,
        ``,
        `Name: ${safeName}`,
        `Rating: ${stars} (${rating}/5)`,
        ``,
        `${text}`,
        ``,
        `---`,
        `To approve, add this as a testimonial in Keystatic.`,
      ].join("\n"),
    });
    return true;
  } catch (err) {
    console.error("Email send failed:", err.code, err.message);
    return false;
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin, env.SITE_DOMAIN) });
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", {
        status: 405,
        headers: corsHeaders(origin, env.SITE_DOMAIN),
      });
    }

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const contentType = request.headers.get("Content-Type") || "";
    const isForm = contentType.includes("application/x-www-form-urlencoded");
    const fail = (status, reason, errors) =>
      errorResponse({ isForm, origin, env, status, reason, errors });

    if (await checkRateLimit(env, ip)) {
      return fail(429, "rate-limit", ["Too many submissions. Please wait a minute."]);
    }

    let name, rating, text, turnstileToken;

    try {
      if (isForm) {
        const formData = await request.formData();
        name = formData.get("name");
        rating = Number(formData.get("rating"));
        text = formData.get("text");
        turnstileToken = formData.get("cf-turnstile-response");
      } else if (contentType.includes("application/json")) {
        const body = await request.json();
        name = body.name;
        rating = Number(body.rating);
        text = body.text;
        turnstileToken = body["cf-turnstile-response"];
      } else {
        return new Response("Unsupported content type", {
          status: 415,
          headers: corsHeaders(origin, env.SITE_DOMAIN),
        });
      }
    } catch {
      return fail(400, "invalid", ["Invalid request body."]);
    }

    const errors = validateInput(name, rating, text);
    if (errors.length > 0) {
      return fail(400, "invalid", errors);
    }

    if (!turnstileToken) {
      return fail(400, "verification", ["Please complete the verification."]);
    }

    const turnstileValid = await verifyTurnstile(
      turnstileToken,
      env.TURNSTILE_SECRET_KEY,
      ip,
    );
    if (!turnstileValid) {
      return fail(403, "verification", ["Verification failed. Please try again."]);
    }

    const sent = await emailReview(env, name, rating, text);
    if (!sent) {
      return fail(500, "send", ["Failed to submit review. Please try again later."]);
    }

    if (isForm) {
      return Response.redirect(`${siteOrigin(origin, env.SITE_DOMAIN)}/review/thanks/`, 303);
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders(origin, env.SITE_DOMAIN), "Content-Type": "application/json" },
    });
  },
};

export { checkRateLimit, errorResponse, siteOrigin, validateInput };

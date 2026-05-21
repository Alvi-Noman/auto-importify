const OpenAI = require("openai");

// ⚠️ Use ENV variable in production
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.openai.com/v1"
});

function removeFakeBrand(title) {
  if (!title) return "";

  const bannedStarts = ["generic", "unbranded", "no brand"];

  let cleaned = title.trim();

  bannedStarts.forEach(word => {
    const regex = new RegExp(`^${word}\\s+`, "i");
    cleaned = cleaned.replace(regex, "");
  });

  return cleaned.trim();
}

async function generateContent(originalTitle) {
  try {
    const res = await client.chat.completions.create({
      model: "ft:gpt-4.1-mini-2025-04-14:personal::CVla8NTx",
      messages: [
        {
          role: "user",
          content: `
You are an elite eCommerce conversion copywriter.

Rewrite the product into a HIGH-CONVERTING, SEO-OPTIMIZED Shopify listing.

Product:
${originalTitle}

STRICT OUTPUT FORMAT:

Return ONLY JSON:
{
  "title": "FINAL TITLE",
  "replyText": "HTML DESCRIPTION ONLY"
}

========================
TITLE OPTIMIZATION RULES
========================

GOAL:
- Increase CTR + SEO ranking + clarity

STRUCTURE:

IF brand exists:
[Brand] + Product Type + Key Feature + Core Benefit

IF NO brand:
Product Type + Key Feature + Core Benefit

CRITICAL RULE:
- NEVER write "Generic", "Unbranded", "No Brand"
- NEVER invent a brand name
- If brand is not explicitly present → start directly with product type

RULES:
- 12–18 words MAX (slightly longer allowed for SEO)
- MUST include brand name IF present in original title
- Use natural keyword stacking (not spam)
- Add 1–2 high-intent keywords:
  (Portable, USB, Rechargeable, Foldable, Mini, Adjustable, etc.)

LEFT SIDE:
- Clear product identity (what it is)

RIGHT SIDE:
- Real-life benefit (comfort, cooling, space-saving, ease, etc.)

TONE:
- Clean, premium, non-spammy
- Avoid hype words like:
  "best", "ultimate", "revolutionary", "magic"

VALIDATION:
- Title must NOT start with "Generic"
- Title must NOT contain fake or assumed brand names

========================
HTML DESCRIPTION RULES
========================

- ONLY use: <p>, <b>, <ul>, <li>
- NO headings (h1, h2, h3)
- Clean Shopify-friendly layout

STRUCTURE:

<p>🟢 <b>Description</b></p>

<p>Overview line 1</p>
<p>Overview line 2</p>
<p>Overview line 3</p>

<p>⚙️ <b>Key Features</b></p>
<ul>
<li>Feature 1</li>
<li>Feature 2</li>
<li>Feature 3</li>
<li>Feature 4</li>
<li>Feature 5</li>
</ul>

<p>💎 <b>Why You’ll Love It</b></p>
<ul>
<li>Benefit 1</li>
<li>Benefit 2</li>
<li>Benefit 3</li>
<li>Benefit 4</li>
<li>Benefit 5</li>
</ul>

<p>🎯 <b>Perfect For</b></p>
<ul>
<li>Audience 1</li>
<li>Audience 2</li>
<li>Audience 3</li>
<li>Audience 4</li>
</ul>

<p>Strong natural closing paragraph</p>

========================
FINAL RULES
========================

- Output ONLY valid JSON
- No markdown
- No explanation
- replyText MUST be clean valid HTML
`
        }
      ],
      temperature: 0.5,
      max_tokens: 1200
    });

    const raw = res.choices[0].message.content;

    console.log("\n================ AI RAW OUTPUT ================\n");
    console.log(raw);
    console.log("\n==============================================\n");

    let title = "";
    let description = "";

    // =============================
    // ROBUST JSON PARSE
    // =============================
    let parsed;

    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      try {
        const match = raw.match(/\{[\s\S]*\}/);
        parsed = match ? JSON.parse(match[0]) : null;
      } catch {
        parsed = null;
      }
    }

    // =============================
    // HANDLE RESPONSE
    // =============================
    if (parsed) {
      title = parsed.title || "";
      description = parsed.replyText || "";
    } else {
      title = originalTitle;
      description = raw;
    }

    // =============================
    // CLEANUP
    // =============================
    title = title
      .replace(/^[-:\s]+/, "")
      .replace(/\s+/g, " ")
      .trim();

    description = description
      .replace(/```html|```/g, "")
      .trim();

    // =============================
    // 🔥 HARD ENFORCEMENT (ANTI-GENERIC)
    // =============================
    title = removeFakeBrand(title);

    // =============================
    // SAFETY FALLBACKS
    // =============================
    if (!title || title.length < 10) {
      title = originalTitle;
    }

    if (!description || description.length < 50) {
      description = "<p>No description generated.</p>";
    }

    return { title, description };

  } catch (error) {
    console.error("OpenAI API Error:", error.message);

    return {
      title: originalTitle,
      description: "<p>Error generating description.</p>"
    };
  }
}

module.exports = { generateContent };

// ProgrameX AI - Background Script (The Brain)
// Architected & Engineered by EREN Taraneh

const MODELS = {
  PRIMARY: 'google/gemini-pro-1.5',
  SECONDARY: 'deepseek/deepseek-chat',
  FALLBACK: 'google/gemini-flash-1.5'
};

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// System Prompts
const SYSTEM_PROMPTS = {
  dictionary: "Translate to Farsi. Give 3 synonyms. Show a usage example. Format as Markdown.",
  explain: "Act as a Senior IT Mentor. Translate to Farsi. Explain with analogies, technical breakdown, and business value. Use Markdown headers. Format as Markdown.",
  standard: "Formal IT translation to Farsi. Keep technical English terms in English. Format as Markdown."
};

/**
 * Main handler for AI requests
 * Implements the 3-Layer Fallback Mechanism
 */
async function runChain(text, preferredModel, mode, apiKey) {
  if (!apiKey) {
    throw new Error("API Key is missing. Please set it in the dashboard.");
  }

  // 1. Mode Check
  let currentMode = mode;
  if (text.trim().split(/\s+/).length < 5) {
    currentMode = 'dictionary';
  }

  const systemPrompt = SYSTEM_PROMPTS[currentMode] || SYSTEM_PROMPTS.standard;

  // 2. Try Preferred Model
  let modelToTry = preferredModel || MODELS.PRIMARY;

  try {
    return await callOpenRouter(text, modelToTry, systemPrompt, apiKey);
  } catch (error) {
    console.warn(`Primary model ${modelToTry} failed:`, error);

    // 3. Fallback Loop
    const fallbackOrder = [MODELS.PRIMARY, MODELS.SECONDARY, MODELS.FALLBACK];

    for (const fallbackModel of fallbackOrder) {
      if (fallbackModel === modelToTry) continue; // Already tried

      try {
        console.log(`Attempting fallback to ${fallbackModel}...`);
        return await callOpenRouter(text, fallbackModel, systemPrompt, apiKey);
      } catch (fallbackError) {
        console.warn(`Fallback model ${fallbackModel} failed:`, fallbackError);
        // Continue to next fallback
      }
    }

    throw new Error("All AI models failed. Please check your connection or API key.");
  }
}

/**
 * Helper to call OpenRouter API
 */
async function callOpenRouter(userText, model, systemPrompt, apiKey) {
  const headers = {
    "Authorization": `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "https://programex.ai", // Required by OpenRouter
    "X-Title": "ProgrameX AI"
  };

  const body = {
    "model": model,
    "messages": [
      { "role": "system", "content": systemPrompt },
      { "role": "user", "content": userText }
    ]
  };

  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers: headers,
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`API Error ${response.status}: ${errorData.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const reply = data.choices[0].message.content;

  return {
    text: reply,
    model: model,
    isPro: model === MODELS.PRIMARY || model === MODELS.SECONDARY // Assumption for "Pro" badge
  };
}

// Listen for messages from Content Script or Popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "translate_text") {
    // We need to get the API key from storage
    chrome.storage.local.get(['apiKey', 'preferredModel'], (result) => {
      runChain(message.text, result.preferredModel, message.mode, result.apiKey)
        .then(response => sendResponse({ success: true, data: response }))
        .catch(error => sendResponse({ success: false, error: error.message }));
    });
    return true; // Keep channel open for async response
  }

  if (message.action === "save_settings") {
    chrome.storage.local.set({
        apiKey: message.apiKey,
        preferredModel: message.preferredModel
    }, () => {
        sendResponse({ success: true });
    });
    return true;
  }

  if (message.action === "get_settings") {
      chrome.storage.local.get(['apiKey', 'preferredModel'], (result) => {
          sendResponse(result);
      });
      return true;
  }
});

// Installation / Update handler
chrome.runtime.onInstalled.addListener(() => {
  console.log("ProgrameX AI V6.0 Installed.");
  // Initialize default settings if needed
});

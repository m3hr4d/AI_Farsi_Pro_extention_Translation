
// ProgrameX AI - Content Script (The Interface)
// Architected & Engineered by EREN Taraneh

let shadowRoot = null;
let overlayContainer = null;
let currentSelection = "";

// Initialize
function init() {
  console.log("ProgrameX AI Content Script Loaded");
  document.addEventListener('mouseup', handleSelection);
  injectOverlay();
}

// 1. Shadow DOM Injection
async function injectOverlay() {
  if (overlayContainer) return;

  overlayContainer = document.createElement('div');
  overlayContainer.id = 'programex-overlay-host';
  overlayContainer.style.position = 'fixed';
  overlayContainer.style.zIndex = '2147483647'; // Max z-index
  overlayContainer.style.top = '0';
  overlayContainer.style.left = '0';
  overlayContainer.style.width = '0'; // Hidden initially
  overlayContainer.style.height = '0';
  overlayContainer.style.pointerEvents = 'none'; // Passthrough when hidden

  shadowRoot = overlayContainer.attachShadow({ mode: 'closed' });

  // Load overlay HTML template
  const overlayUrl = chrome.runtime.getURL('overlay.html');
  try {
      const response = await fetch(overlayUrl);
      const html = await response.text();
      shadowRoot.innerHTML = html;

      // Inject CSS
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = chrome.runtime.getURL('styles.css');
      shadowRoot.appendChild(link);

      setupOverlayListeners();

  } catch (e) {
      console.error("Failed to load overlay template", e);
  }

  document.body.appendChild(overlayContainer);
}

function handleSelection(event) {
    const selection = window.getSelection().toString().trim();
    if (selection.length > 0 && selection !== currentSelection) {
        currentSelection = selection;
        showFloatingButton(event.clientX, event.clientY);
    }
}

function showFloatingButton(x, y) {
    const btn = document.createElement('button');
    btn.textContent = "PX";
    btn.style.position = 'fixed';
    btn.style.left = `${x + 10}px`;
    btn.style.top = `${y + 10}px`;
    btn.style.zIndex = '10000';
    btn.style.padding = '5px 10px';
    btn.style.background = '#3b82f6';
    btn.style.color = 'white';
    btn.style.border = 'none';
    btn.style.borderRadius = '5px';
    btn.style.cursor = 'pointer';
    btn.id = 'programex-float-btn';

    // Check if shadowRoot exists before accessing it
    if (!shadowRoot) return;

    // Remove previous button if any
    const prev = shadowRoot.getElementById('programex-float-btn');
    if (prev) prev.remove();

    // Ensure overlay container allows clicking the button
    overlayContainer.style.width = '100vw';
    overlayContainer.style.height = '100vh';
    overlayContainer.style.pointerEvents = 'none'; // Keep most of it non-interactive

    // We append the button to shadowRoot but we need it to be interactive.
    // If container is pointer-events: none, children with pointer-events: auto should work.

    btn.style.pointerEvents = 'auto';
    shadowRoot.appendChild(btn);

    btn.addEventListener('click', () => {
        openOverlay(currentSelection);
        btn.remove();
    });

    // Auto-hide button after 3s
    setTimeout(() => {
        if (btn.isConnected) btn.remove();
        if (!shadowRoot.querySelector('.glass-panel') || shadowRoot.querySelector('.glass-panel').style.display === 'none') {
             overlayContainer.style.width = '0';
             overlayContainer.style.height = '0';
        }
    }, 3000);
}

function openOverlay(text) {
    const modal = shadowRoot.querySelector('.glass-panel');
    if (modal) {
        // Ensure container is interactive
        overlayContainer.style.width = '100vw';
        overlayContainer.style.height = '100vh';
        overlayContainer.style.pointerEvents = 'auto';

        modal.style.display = 'flex';
        // We might want to trigger the translation immediately
        requestTranslation(text, 'standard');
    }
}

// 2. Markdown Parser & BiDi Fix
function parseContent(markdownText) {
    if (!markdownText) return "";

    // 1. Sanitize (Basic)
    let html = markdownText.replace(/[&<>"']/g, function(m) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
    });

    // 2. Markdown
    // ### -> <h3>
    html = html.replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold border-b border-gray-700 pb-2 mb-2 mt-4">$1</h3>');
    // ** -> <strong>
    html = html.replace(/\*\*(.*)\*\*/gim, '<strong style="color: #3b82f6;">$1</strong>');
    // - -> list item
    html = html.replace(/^\- (.*$)/gim, '<div class="list-item ml-4 mb-1">• $1</div>');
    // Newlines to <br>
    html = html.replace(/\n/gim, '<br>');

    // 3. BiDi Fix
    // Regex: /([A-Za-z0-9\-\.\_\/]{2,})/g
    // Replace: <span class="eng-term" dir="ltr">$1</span>
    html = html.replace(/([A-Za-z0-9\-\.\_\/]{2,})/g, '<span class="eng-term" dir="ltr" style="unicode-bidi: isolate;">$1</span>');

    return html;
}

// 3. Logic Integration
function setupOverlayListeners() {
    const modal = shadowRoot.querySelector('.glass-panel');

    // Close button
    const closeBtn = shadowRoot.querySelector('header button');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
             overlayContainer.style.width = '0';
             overlayContainer.style.height = '0';
             overlayContainer.style.pointerEvents = 'none';
             if (modal) modal.style.display = 'none';
        });
    }

    // Action Buttons
    const exportBtn = Array.from(shadowRoot.querySelectorAll('button')).find(b => b.textContent.includes('Export PDF'));
    const deepExplainBtn = Array.from(shadowRoot.querySelectorAll('button')).find(b => b.textContent.includes('Deep Explain'));
    const copyBtn = Array.from(shadowRoot.querySelectorAll('button')).find(b => b.textContent.includes('Copy'));

    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
             exportPDF(currentResultText);
        });
    }

    if (deepExplainBtn) {
        deepExplainBtn.addEventListener('click', () => {
            if (modal) {
                modal.style.maxWidth = '50vw';
                requestTranslation(currentSelection, 'explain');
            }
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(currentResultText);
            const originalText = copyBtn.innerHTML;
            copyBtn.textContent = "Copied!";
            setTimeout(() => copyBtn.innerHTML = originalText, 2000);
        });
    }
}

let currentResultText = "";

function requestTranslation(text, mode) {
    const contentArea = shadowRoot.querySelector('.flex-col.p-6.gap-3');
    if (contentArea) {
        contentArea.innerHTML = `<div class="text-white text-center">Thinking...</div>`;
    }

    chrome.runtime.sendMessage({
        action: "translate_text",
        text: text,
        mode: mode
    }, (response) => {
        if (response && response.success) {
            currentResultText = response.data.text;
            displayResult(response.data);
        } else {
            console.error("Translation failed", response ? response.error : "Unknown error");
            displayError(response ? response.error : "Unknown error");
        }
    });
}

function displayResult(data) {
    const contentArea = shadowRoot.querySelector('.flex-col.p-6.gap-3');
    if (contentArea) {
        const parsedHtml = parseContent(data.text);
        contentArea.innerHTML = `
            <div class="result-content text-white text-sm leading-relaxed overflow-y-auto max-h-[60vh] p-4">
                ${parsedHtml}
            </div>
            <div class="mt-2 text-xs text-gray-500 border-t border-gray-700 pt-2">Model used: ${data.model}</div>
        `;
    }
}

function displayError(msg) {
    const contentArea = shadowRoot.querySelector('.flex-col.p-6.gap-3');
    if (contentArea) {
        contentArea.innerHTML = `<div class="text-red-500 font-bold p-4">Error: ${msg}</div>`;
    }
}

// 4. Export Logic
async function exportPDF(content) {
    if (!content) {
        alert("No content to export.");
        return;
    }

    const parsedContent = parseContent(content);

    // Save content to storage
    chrome.storage.local.set({ printData: parsedContent }, () => {
        // Open the template
        const w = window.open(chrome.runtime.getURL('print_template.html'), '_blank');
        if (!w) {
            alert("Please allow popups for this website to export PDF.");
        }
    });
}

init();

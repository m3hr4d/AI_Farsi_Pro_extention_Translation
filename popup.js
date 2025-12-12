
document.addEventListener('DOMContentLoaded', () => {
    const apiKeyInput = document.getElementById('apikey');
    const logsBtn = document.querySelector('button:nth-of-type(1)'); // "Logs"
    const settingsBtn = document.querySelector('button:nth-of-type(2)'); // "Settings"
    const enterpriseToggle = document.getElementById('enterprise-toggle');

    // Load settings
    chrome.runtime.sendMessage({ action: "get_settings" }, (settings) => {
        if (settings.apiKey) {
            apiKeyInput.value = settings.apiKey;
        }
        // enterprise toggle might be "Deep Explain" default?
    });

    // Save API Key on change
    apiKeyInput.addEventListener('change', () => {
        const key = apiKeyInput.value.trim();
        saveSettings({ apiKey: key });
    });

    // Toggle visibility of API Key
    const visibilityBtn = apiKeyInput.nextElementSibling;
    if (visibilityBtn) {
        visibilityBtn.addEventListener('click', () => {
            if (apiKeyInput.type === 'password') {
                apiKeyInput.type = 'text';
            } else {
                apiKeyInput.type = 'password';
            }
        });
    }
    // Set initial type to password for security
    apiKeyInput.type = 'password';

    function saveSettings(data) {
        chrome.runtime.sendMessage({
            action: "save_settings",
            ...data
        }, (response) => {
            if (response && response.success) {
                // Show saved feedback?
                console.log("Settings saved");
            }
        });
    }

    // Handle Enterprise Toggle
    if (enterpriseToggle) {
        enterpriseToggle.addEventListener('change', (e) => {
            // Maybe save this preference?
            console.log("Enterprise mode:", e.target.checked);
        });
    }

    // Dark mode toggle is handled by inline script in HTML, but we should move it here for CSP compliance if inline scripts are blocked (they are).
    // We select the floating action button at the bottom right
    const darkModeBtn = document.querySelector('.fixed.bottom-4.right-4 button');
    if (darkModeBtn) {
        // Remove any leftover onclick if present (though we removed it in HTML)
        darkModeBtn.removeAttribute('onclick');
        darkModeBtn.addEventListener('click', () => {
            document.documentElement.classList.toggle('dark');
        });
    }
});

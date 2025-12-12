
document.addEventListener('DOMContentLoaded', () => {
    // 1. Load data from storage
    chrome.storage.local.get(['printData'], (result) => {
        if (result.printData) {
            renderReport(result.printData);
            // Optional: Clear data after rendering?
            // Better to keep it briefly in case of refresh, or clear it.
            // chrome.storage.local.remove('printData');
        } else {
            console.error("No print data found.");
        }
    });

    // 2. Setup Print Button
    const printBtn = document.getElementById('print-btn');
    if (printBtn) {
        printBtn.addEventListener('click', () => {
            window.print();
        });
    }

    // 3. Setup Close Button
    const closeBtn = document.querySelector('button.bg-gray-100'); // Weak selector, but matches template
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            window.close();
        });
    }
});

function renderReport(content) {
    // The content is already parsed HTML from content.js
    // We need to inject it into the correct place.

    // Find the article with Executive Summary
    const articles = document.querySelectorAll('article');
    if (articles.length > 0) {
        // Replace the first paragraph of first article
        const p = articles[0].querySelector('p');
        if (p) p.innerHTML = content;

        // Hide other articles if they are placeholders?
        // The template has placeholders. We might want to keep them or hide them.
        // The original logic was:
        /*
        for (let i = 1; i < articles.length; i++) {
            if (!articles[i].textContent.includes("Farsi Notes")) {
                articles[i].style.display = 'none';
            }
        }
        */
       // Let's replicate that logic
       for (let i = 1; i < articles.length; i++) {
            // Keep Farsi Notes (RTL section) if it exists, hide others (dummy charts etc)
            // But wait, the user might want the charts?
            // The original code hid them. I will follow original logic.
            const text = articles[i].textContent;
            if (!text.includes("Farsi Notes") && !text.includes("یادداشت‌های فنی")) {
                articles[i].style.display = 'none';
            }
       }
    }

    // Auto print?
    // setTimeout(() => window.print(), 1000);
}

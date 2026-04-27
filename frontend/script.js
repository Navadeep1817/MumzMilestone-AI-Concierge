document.addEventListener('DOMContentLoaded', () => {
    const chatWrapper = document.getElementById('chatWrapper');
    const userInput = document.getElementById('userInput');
    const sendBtn = document.getElementById('sendBtn');
    const toggleLang = document.getElementById('toggleLang');

    let currentLang = 'en';
    let messagesData = [];

    let currentMode = 'concierge';

    // Mode Switcher
    const modeBtns = document.querySelectorAll('.mode-btn');
    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentMode = btn.dataset.mode;
            
            // Update placeholders based on mode
            if (currentLang === 'en') {
                if (currentMode === 'gift_finder') userInput.placeholder = 'Search for a gift...';
                else if (currentMode === 'health_triage') userInput.placeholder = 'Describe a symptom...';
                else if (currentMode === 'pregnancy_timeline') userInput.placeholder = 'Enter due date or week...';
                else userInput.placeholder = 'Ask your concierge...';
            }
        });
    });

    // Toggle Night Mode
    const toggleNight = document.getElementById('toggleNight');
    toggleNight.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        const isDark = document.body.classList.contains('dark');
        toggleNight.innerHTML = isDark ? 
            '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96c.39-.39.39-1.03 0-1.41s-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36c.39-.39.39-1.03 0-1.41s-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/></svg>' :
            '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/></svg>';
    });

    // Toggle Language
    toggleLang.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'ar' : 'en';
        document.documentElement.lang = currentLang;
        toggleLang.textContent = currentLang === 'en' ? 'العربية' : 'English';
        userInput.placeholder = currentLang === 'en' ? 'Ask your concierge...' : 'اسأل دليلك الشخصي...';
        updateAllMessages();
    });

    // Restore Suggestion Buttons
    function initSuggestions() {
        document.querySelectorAll('.suggest-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                userInput.value = btn.textContent.replace(/"/g, '');
                sendMessage();
            });
        });

        document.querySelectorAll('.m-point').forEach(p => {
            p.addEventListener('click', () => {
                userInput.value = p.dataset.q;
                sendMessage();
            });
        });
    }

    initSuggestions();

    function updateAllMessages() {
        const messages = document.querySelectorAll('.message.bot-message:not(.typing-msg)');
        messages.forEach((msg, idx) => {
            const data = messagesData[idx];
            if (data) renderBotMessage(msg, data);
        });
    }

    async function sendMessage() {
        const query = userInput.value.trim();
        if (!query) return;

        userInput.value = '';
        addMessage(query, 'user');
        const loadingId = addLoading();
        const statusEl = document.getElementById('statusIndicator');
        
        const statuses = [
            currentLang === 'en' ? 'Connecting to Mumzworld servers...' : 'الاتصال بخوادم ممزورلد...',
            currentLang === 'en' ? 'Searching live catalog...' : 'البحث في الكتالوج المباشر...',
            currentLang === 'en' ? 'Fetching latest prices and reviews...' : 'جلب أحدث الأسعار والمراجعات...'
        ];
        
        let statusIdx = 0;
        statusEl.textContent = statuses[0];
        const statusInterval = setInterval(() => {
            statusIdx = (statusIdx + 1) % statuses.length;
            statusEl.textContent = statuses[statusIdx];
        }, 1500);

        try {
            const response = await fetch('http://localhost:8000/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query, intent: currentMode })
            });

            if (!response.ok) throw new Error('API Error');
            const data = await response.json();
            removeLoading(loadingId);
            messagesData.push(data);
            addBotResponse(data);
        } catch (error) {
            console.error(error);
            removeLoading(loadingId);
            addMessage(currentLang === 'en' ? 'Sorry, I am having trouble connecting.' : 'عذرا، أواجه مشكلة في الاتصال.', 'bot');
        } finally {
            clearInterval(statusInterval);
            statusEl.textContent = '';
        }
    }

    sendBtn.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    function addMessage(text, type) {
        const template = document.getElementById(type === 'user' ? 'userMessageTemplate' : 'botMessageTemplate');
        const clone = template.content.cloneNode(true);
        clone.querySelector('.content').textContent = text;
        chatWrapper.appendChild(clone);
        scrollToBottom();
    }

    function addLoading() {
        const template = document.getElementById('typingTemplate');
        const clone = template.content.cloneNode(true);
        const id = 'loading-' + Date.now();
        clone.querySelector('.message').id = id;
        chatWrapper.appendChild(clone);
        scrollToBottom();
        return id;
    }

    function removeLoading(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    function addBotResponse(data) {
        const template = document.getElementById('botMessageTemplate');
        const clone = template.content.cloneNode(true);
        const msgEl = clone.querySelector('.bot-message');
        renderBotMessage(msgEl, data);
        chatWrapper.appendChild(clone);
        scrollToBottom();
    }

    function renderBotMessage(msgEl, data) {
        const adviceText = currentLang === 'en' ? data.advice_en : data.advice_ar;
        msgEl.querySelector('.advice').textContent = adviceText;
        
        // Copy logic
        const copyBtn = msgEl.querySelector('.copy-btn');
        if (copyBtn) {
            copyBtn.onclick = () => {
                navigator.clipboard.writeText(adviceText);
                const originalSvg = copyBtn.innerHTML;
                copyBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';
                setTimeout(() => copyBtn.innerHTML = originalSvg, 2000);
            };
        }

        const recsContainer = msgEl.querySelector('.recommendations');
        recsContainer.innerHTML = '';
        const cardTemplate = document.getElementById('productCardTemplate');
        
        data.recommendations.forEach(product => {
            const card = cardTemplate.content.cloneNode(true);
            card.querySelector('.product-image img').src = product.image || 'https://via.placeholder.com/200?text=Mumzworld';
            card.querySelector('.category').textContent = product.category;
            card.querySelector('h3').textContent = currentLang === 'en' ? product.name_en : product.name_ar;
            card.querySelector('.desc').textContent = currentLang === 'en' ? product.description_en : product.description_ar;
            card.querySelector('.price').textContent = `${product.price} ${product.currency}`;
            card.querySelector('.verdict p').textContent = currentLang === 'en' ? product.reviews_summary_en : product.reviews_summary_ar;
            const buyBtn = card.querySelector('.buy-btn');
            buyBtn.textContent = currentLang === 'ar' ? 'عرض على ممزورلد' : 'View on Mumzworld';
            buyBtn.href = product.link || 'https://www.mumzworld.com';
            recsContainer.appendChild(card);
        });
    }

    function scrollToBottom() {
        chatWrapper.scrollTop = chatWrapper.scrollHeight;
    }
});

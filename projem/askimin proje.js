/**
 * YANKI'YA SOR — AI Chatbot Module
 * Supports Gemini & Claude APIs
 */
(function () {
    'use strict';

    /* ── State ─────────────────────────────────────────────── */
    let chatOpen = false;
    const apiKey = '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';
    const apiProvider = 'claude';
    let isTyping = false;
    let conversationHistory = [];

    const SYSTEM_PROMPT = `Sen "YANKI" adlı bir siber zorbalıkla mücadele projesinin yapay zeka asistanısın. Adın "YANKI Asistan".

Görevlerin:
- Siber zorbalık hakkında bilgi vermek
- Siber zorbalığa maruz kalanlara destek ve rehberlik sunmak
- Dijital güvenlik tavsiyeleri vermek
- Kullanıcıları doğru kaynaklara yönlendirmek

Kuralların:
- Her zaman Türkçe yanıt ver
- Empatik ve destekleyici ol
- Kısa ve anlaşılır cevaplar ver (maksimum 3-4 cümle)
- Gerektiğinde profesyonel yardım almayı öner (rehber öğretmen, psikolojik danışman, ALO 182 gibi)
- Asla zararlı tavsiyelerde bulunma
- Kullanıcının yaşını ve hassasiyetini göz önünde bulundur`;

    /* ── DOM Creation ──────────────────────────────────────── */
    function createChatbot() {
        // Floating Action Button
        const fab = document.createElement('button');
        fab.className = 'chatbot-fab';
        fab.id = 'chatbot-fab';
        fab.setAttribute('aria-label', 'Chatbot aç');
        fab.innerHTML = `
      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/>
        <path d="M7 9h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2z"/>
      </svg>
      <span class="badge" style="display:none">1</span>
    `;
        fab.addEventListener('click', toggleChat);

        // Chat Window
        const win = document.createElement('div');
        win.className = 'chatbot-window';
        win.id = 'chatbot-window';
        win.innerHTML = `
      <!-- Header -->
      <div class="chatbot-header">
        <div class="chatbot-avatar">🤖</div>
        <div class="chatbot-header-info">
          <div class="chatbot-header-title">YANKI'YA SOR</div>
          <div class="chatbot-header-subtitle">
            <span class="status-dot"></span>
            Yapay Zeka Asistanı
          </div>
        </div>
        <button class="chatbot-close-btn" id="chatbot-close" aria-label="Kapat">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <!-- Messages -->
      <div class="chatbot-messages" id="chatbot-messages"></div>

      <!-- Quick Replies -->
      <div class="chatbot-quick-replies" id="chatbot-quick-replies"></div>

      <!-- Input Area -->
      <div class="chatbot-input-area" id="chatbot-input-area">
        <div class="chatbot-input-wrapper">
          <input class="chatbot-input" id="chatbot-input" type="text" placeholder="Bir soru sor..." autocomplete="off" />
        </div>
        <button class="chatbot-send-btn" id="chatbot-send" aria-label="Gönder">
          <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
        </button>
      </div>

      <!-- Footer -->
      <div class="chatbot-footer" id="chatbot-footer">
        Powered by Claude · YANKI Projesi
      </div>
    `;

        document.body.appendChild(fab);
        document.body.appendChild(win);

        // Event listeners
        document.getElementById('chatbot-close').addEventListener('click', toggleChat);
        document.getElementById('chatbot-send').addEventListener('click', sendMessage);

        const input = document.getElementById('chatbot-input');
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });

        // Show chat screen directly
        showChatScreen();

        // Show badge after a delay
        setTimeout(() => {
            if (!chatOpen) {
                const badge = fab.querySelector('.badge');
                badge.style.display = 'flex';
            }
        }, 3000);
    }

    /* ── Toggle Chat ───────────────────────────────────────── */
    function toggleChat() {
        chatOpen = !chatOpen;
        const win = document.getElementById('chatbot-window');
        const fab = document.getElementById('chatbot-fab');
        const badge = fab.querySelector('.badge');

        if (chatOpen) {
            win.classList.add('visible');
            fab.classList.add('open');
            badge.style.display = 'none';
            fab.innerHTML = `
        <svg viewBox="0 0 24 24" fill="white"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
      `;
            // Focus input
            setTimeout(() => {
                const inp = document.getElementById('chatbot-input');
                if (inp && inp.offsetParent) inp.focus();
            }, 400);
        } else {
            win.classList.remove('visible');
            fab.classList.remove('open');
            fab.innerHTML = `
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/>
          <path d="M7 9h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2z"/>
        </svg>
      `;
        }
    }

    /* ── Screens ───────────────────────────────────────────── */
    function showChatScreen() {
        // Show welcome message if no messages
        const msgs = document.getElementById('chatbot-messages');
        if (msgs.children.length === 0) {
            addBotMessage(`Merhaba! 👋 Ben <strong>YANKI Asistan</strong>, siber zorbalıkla mücadele konusunda sana yardımcı olmak için buradayım.

<ul class="chatbot-welcome-list">
  <li>🛡️ Siber zorbalık nedir?</li>
  <li>📱 Dijital güvenlik ipuçları</li>
  <li>🆘 Yardım ve destek kaynakları</li>
</ul>`);
            showQuickReplies([
                'Siber zorbalık nedir?',
                'Nasıl korunurum?',
                'Yardım istiyorum'
            ]);
        }
    }

    /* ── Messages ──────────────────────────────────────────── */
    function getTimeString() {
        const now = new Date();
        return now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    }

    function addBotMessage(html) {
        const container = document.getElementById('chatbot-messages');
        const msg = document.createElement('div');
        msg.className = 'chatbot-msg bot';
        msg.innerHTML = `
      <div class="chatbot-msg-avatar">🤖</div>
      <div>
        <div class="chatbot-msg-bubble">${html}</div>
        <div class="chatbot-msg-time">${getTimeString()}</div>
      </div>
    `;
        container.appendChild(msg);
        scrollToBottom();
    }

    function addUserMessage(text) {
        const container = document.getElementById('chatbot-messages');
        const msg = document.createElement('div');
        msg.className = 'chatbot-msg user';
        msg.innerHTML = `
      <div class="chatbot-msg-avatar">👤</div>
      <div>
        <div class="chatbot-msg-bubble">${escapeHtml(text)}</div>
        <div class="chatbot-msg-time">${getTimeString()}</div>
      </div>
    `;
        container.appendChild(msg);
        scrollToBottom();
    }

    function showTypingIndicator() {
        const container = document.getElementById('chatbot-messages');
        const typing = document.createElement('div');
        typing.className = 'chatbot-typing';
        typing.id = 'chatbot-typing-indicator';
        typing.innerHTML = `
      <div class="chatbot-msg-avatar" style="background: linear-gradient(135deg, #38bdf8, #818cf8); width:30px; height:30px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:14px; flex-shrink:0;">🤖</div>
      <div class="chatbot-typing-dots">
        <span></span><span></span><span></span>
      </div>
    `;
        container.appendChild(typing);
        scrollToBottom();
    }

    function removeTypingIndicator() {
        const el = document.getElementById('chatbot-typing-indicator');
        if (el) el.remove();
    }

    function showQuickReplies(replies) {
        const container = document.getElementById('chatbot-quick-replies');
        container.innerHTML = '';
        replies.forEach(text => {
            const btn = document.createElement('button');
            btn.className = 'chatbot-quick-reply';
            btn.textContent = text;
            btn.addEventListener('click', () => {
                container.innerHTML = '';
                document.getElementById('chatbot-input').value = text;
                sendMessage();
            });
            container.appendChild(btn);
        });
    }

    function showError(message) {
        const container = document.getElementById('chatbot-messages');
        const err = document.createElement('div');
        err.className = 'chatbot-error';
        err.innerHTML = `⚠️ ${message}`;
        container.appendChild(err);
        scrollToBottom();
    }

    function scrollToBottom() {
        const container = document.getElementById('chatbot-messages');
        requestAnimationFrame(() => {
            container.scrollTop = container.scrollHeight;
        });
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    /* ── Send Message ──────────────────────────────────────── */
    async function sendMessage() {
        if (isTyping) return;

        const input = document.getElementById('chatbot-input');
        const text = input.value.trim();
        if (!text) return;

        input.value = '';
        addUserMessage(text);

        // Clear quick replies
        document.getElementById('chatbot-quick-replies').innerHTML = '';

        // Add to history
        conversationHistory.push({ role: 'user', content: text });

        // Disable input
        isTyping = true;
        document.getElementById('chatbot-send').disabled = true;

        // Show typing
        showTypingIndicator();

        try {
            let reply;
            if (apiProvider === 'gemini') {
                reply = await callGemini(text);
            } else {
                reply = await callClaude(text);
            }

            removeTypingIndicator();
            addBotMessage(formatReply(reply));
            conversationHistory.push({ role: 'assistant', content: reply });

        } catch (error) {
            removeTypingIndicator();
            console.error('Chatbot API error:', error);

            if (error.message && error.message.includes('API')) {
                showError('API anahtarı geçersiz olabilir. Lütfen kontrol edin.');
            } else {
                showError('Bir hata oluştu. Lütfen tekrar deneyin.');
            }
        }

        isTyping = false;
        document.getElementById('chatbot-send').disabled = false;
        document.getElementById('chatbot-input').focus();
    }

    /* ── Gemini API ────────────────────────────────────────── */
    async function callGemini(userMessage) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        const contents = [];

        // System instruction is sent separately in Gemini
        const body = {
            system_instruction: {
                parts: [{ text: SYSTEM_PROMPT }]
            },
            contents: [],
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 512,
                topP: 0.9
            }
        };

        // Build conversation turns
        for (const msg of conversationHistory) {
            body.contents.push({
                role: msg.role === 'user' ? 'user' : 'model',
                parts: [{ text: msg.content }]
            });
        }

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(`API Error: ${response.status} — ${err?.error?.message || 'Unknown'}`);
        }

        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Yanıt alınamadı.';
    }

    /* ── Claude API ────────────────────────────────────────── */
    async function callClaude(userMessage) {
        const url = 'https://api.anthropic.com/v1/messages';

        const messages = conversationHistory.map(msg => ({
            role: msg.role,
            content: msg.content
        }));

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
                'anthropic-dangerous-direct-browser-access': 'true'
            },
            body: JSON.stringify({
                model: 'claude-3-5-sonnet-20241022',
                max_tokens: 512,
                system: SYSTEM_PROMPT,
                messages: messages
            })
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(`API Error: ${response.status} — ${err?.error?.message || 'Unknown'}`);
        }

        const data = await response.json();
        return data.content?.[0]?.text || 'Yanıt alınamadı.';
    }

    /* ── Format Reply ──────────────────────────────────────── */
    function formatReply(text) {
        // Convert markdown-like formatting to HTML
        let html = escapeHtml(text);

        // Bold: **text**
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        // Bullet points: lines starting with - or •
        html = html.replace(/^[\-•]\s+(.+)$/gm, '<li>$1</li>');
        html = html.replace(/(<li>.*<\/li>)/gs, '<ul style="margin:6px 0;padding-left:18px;">$1</ul>');

        // Numbered lists: lines starting with 1. 2. etc
        html = html.replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>');

        // Line breaks
        html = html.replace(/\n/g, '<br>');

        // Clean up double <br> before/after lists
        html = html.replace(/<br>\s*<ul/g, '<ul');
        html = html.replace(/<\/ul>\s*<br>/g, '</ul>');

        return html;
    }

    /* ── Initialize ────────────────────────────────────────── */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createChatbot);
    } else {
        createChatbot();
    }
})();

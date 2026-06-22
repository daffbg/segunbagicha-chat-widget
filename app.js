// app.js — modular Segunbagicha chat widget
export default class SegunChatWidget {
  constructor(rootSelector = '#segunbot-root') {
    this.root = document.querySelector(rootSelector);
    if (!this.root) {
      this.root = document.createElement('div');
      this.root.id = 'segunbot-root';
      document.body.appendChild(this.root);
    }
    this.open = false;
    this.render();
    this.bind();
  }

  render() {
    const template = `
      <div class="segun-widget" aria-live="polite">
        <aside class="chat-card" role="dialog" aria-label="Segunbagicha Bot" aria-hidden="true">
          <header class="chat-header">
            <div class="avatar" aria-hidden="true">SB</div>
            <h3 class="chat-title">Segunbagicha Bot</h3>
            <button class="close-btn" aria-label="Close chat">&times;</button>
          </header>
          <main class="chat-body">
            <div class="message bot">
              <div class="bubble">সেগুনবাগিচা কনসালটেন্সিতে আপনাকে স্বাগতম। আপনি কোন সেবাটি চাচ্ছেন?</div>
            </div>
          </main>
          <footer class="chat-footer">
            <input class="chat-input" type="text" placeholder="Write a message…" aria-label="Message input">
            <button class="send-btn" aria-label="Send message">Send</button>
          </footer>
        </aside>

        <button class="cloud-bubble" aria-label="Open chat" aria-expanded="false" title="Open chat" style="display:flex !important; opacity:1 !important; visibility:visible !important;">
          <svg class="cloud-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="display:block;">
            <path d="M20 17.5A4.5 4.5 0 0015.5 13h-.7A5 5 0 007 8.6 3.5 3.5 0 004.5 15H20z" fill="white" opacity="0.95"/>
          </svg>
          <!-- Text fallback if icon/font fails to load -->
          <span class="cloud-emoji" aria-hidden="true" style="display:inline-block;">☁️</span>
        </button>
      </div>
    `;
    this.root.innerHTML = template;
    this.widgetEl = this.root.querySelector('.segun-widget');
    this.cardEl = this.root.querySelector('.chat-card');
    this.bubbleBtn = this.root.querySelector('.cloud-bubble');
    this.closeBtn = this.root.querySelector('.close-btn');
    this.inputEl = this.root.querySelector('.chat-input');
    this.sendBtn = this.root.querySelector('.send-btn');
    this.bodyEl = this.root.querySelector('.chat-body');

    // Force the bubble to be visible immediately (defensive runtime enforcement)
    if (this.bubbleBtn) {
      try {
        this.bubbleBtn.style.setProperty('display', 'flex', 'important');
        this.bubbleBtn.style.setProperty('opacity', '1', 'important');
        this.bubbleBtn.style.setProperty('visibility', 'visible', 'important');
        this.bubbleBtn.style.setProperty('pointer-events', 'auto', 'important');
        const svg = this.bubbleBtn.querySelector('svg');
        const emoji = this.bubbleBtn.querySelector('.cloud-emoji');
        if (svg) svg.style.display = 'block';
        if (emoji) emoji.style.display = 'inline-block';
      } catch (e) {
        // ignore
      }
    }
  }

  bind() {
    this.bubbleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });
    this.closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });
    this.sendBtn.addEventListener('click', () => this.handleSend());
    this.inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.handleSend();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.open) this.close();
    });
    document.addEventListener('click', (e) => {
      if (this.open && !this.widgetEl.contains(e.target)) {
        this.close();
      }
    });
  }

  toggle() { this.open ? this.close() : this.openChat(); }

  openChat() {
    this.open = true;
    this.cardEl.classList.add('open');
    this.bubbleBtn.setAttribute('aria-expanded', 'true');
    this.cardEl.setAttribute('aria-hidden', 'false');
    setTimeout(() => this.inputEl.focus(), 200);
  }

  close() {
    this.open = false;
    this.cardEl.classList.remove('open');
    this.bubbleBtn.setAttribute('aria-expanded', 'false');
    this.cardEl.setAttribute('aria-hidden', 'true');
  }

  async handleSend() {
    const text = this.inputEl.value.trim();
    if (!text) return;
    this.addMessage('user', text);
    this.inputEl.value = '';
    // send to backend
    try {
      const res = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      if (!res.ok) throw new Error('Network response was not ok');
      const data = await res.json();
      const reply = data && data.response ? data.response : 'দুঃখিত, সঠিক উত্তর পাওয়া যায়নি।';
      this.addMessage('bot', reply);
    } catch (err) {
      console.error(err);
      this.addMessage('bot', 'দুঃখিত, সার্ভারে সমস্যা হয়েছে। পরে পুনরায় চেষ্টা করুন।');
    }
  }

  addMessage(type, text) {
    const msg = document.createElement('div');
    msg.className = `message ${type}`;
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = text;
    msg.appendChild(bubble);
    this.bodyEl.appendChild(msg);
    this.bodyEl.scrollTop = this.bodyEl.scrollHeight;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new SegunChatWidget();
});

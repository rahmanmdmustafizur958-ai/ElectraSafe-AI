/**
 * ElectraSafe AI v2.0 — Frontend Application
 * Premium diagnostic chatbot with 8 integrated modules:
 *   1. Login System       5. Progress Tracker
 *   2. Device Vault       6. Voice Mode
 *   3. Scanner            7. Component ID
 *   4. Emergency Button   8. Parts Links
 */

const API = '';  // Same origin

/* ═══════════════════════════════════════════════════════════════════════
   CATEGORY ICONS — used by Component ID badges
   ═══════════════════════════════════════════════════════════════════════ */
const CATEGORY_ICONS = {
    'Television':       '🖥️',
    'Washing Machine':  '🧺',
    'Refrigerator':     '❄️',
    'Air Conditioner':  '🌡️',
    'Microwave Oven':   '📡',
    'Sound System':     '🔊',
    'Vacuum Cleaner':   '🧹',
    'Electric Kettle':  '☕',
};

/* ═══════════════════════════════════════════════════════════════════════
   MODULE 1: LOGIN MANAGER
   ═══════════════════════════════════════════════════════════════════════ */

/* LoginManager_BROKEN class removed — it contained broken syntax that prevented JS from loading */
class LoginManager {
    constructor(onLogin) {
        this.onLogin = onLogin;
        this.overlay = document.getElementById('login-overlay');
        this.usernameInput = document.getElementById('login-username');
        this.submitBtn = document.getElementById('login-submit');
        this.avatarGrid = document.getElementById('login-avatar-grid');
        this.headerUser = document.getElementById('header-user');
        this.userAvatar = document.getElementById('user-avatar');
        this.userName = document.getElementById('user-name');
        this.logoutBtn = document.getElementById('logout-btn');
        this.selectedAvatar = '👤';
        this.profile = null;
    }

    init() {
        const saved = localStorage.getItem('electrasafe_profile');
        if (saved) {
            this.profile = JSON.parse(saved);
            this.overlay.hidden = true;
            this._showHeader();
            this.onLogin(this.profile);
        } else {
            this._bindEvents();
            this._initGoogleSignIn();
        }
        
        // Always bind logout so the user can clear the session
        if (this.logoutBtn && !this.logoutBtn.dataset.bound) {
            this.logoutBtn.dataset.bound = 'true';
            this.logoutBtn.addEventListener('click', () => this.logout());
        }
    }

    logout() {
        if (!confirm("Are you sure you want to log out?")) return;
        localStorage.removeItem('electrasafe_profile');
        this.profile = null;
        this.headerUser.hidden = true;
        this.overlay.hidden = false;
        
        // Reset inputs
        if (this.usernameInput) this.usernameInput.value = '';
        if (this.submitBtn) this.submitBtn.disabled = true;
        
        // Re-bind fresh events
        this._bindEvents();
        this._initGoogleSignIn();
        
        // Reload page to clear chat state cleanly
        window.location.reload();
    }

    _initGoogleSignIn() {
        const btn = document.getElementById('custom-google-btn');
        if (!btn || btn.dataset.bound) return;
        btn.dataset.bound = 'true';
        
        btn.addEventListener('click', () => {
            // Realistic popup flow
            const width = 450;
            const height = 600;
            const left = (screen.width - width) / 2;
            const top = (screen.height - height) / 2;
            
            const popup = window.open('', 'google_signin', 
                `width=${width},height=${height},left=${left},top=${top},resizable=no,scrollbars=no`
            );
            
            if (!popup) {
                alert('Please allow popups for Google Sign-In.');
                return;
            }
            
            popup.document.write(`
                <!DOCTYPE html>
                <html><head><title>Sign in - Google Accounts</title>
                <style>
                    body { font-family: Arial, sans-serif; background: #f0f4f9; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
                    .card { background: white; padding: 40px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); width: 100%; max-width: 350px; text-align: center; }
                    h1 { font-size: 24px; font-weight: normal; margin-bottom: 10px; }
                    p { color: #5f6368; margin-bottom: 30px; }
                    input { width: 100%; padding: 12px; margin-bottom: 20px; border: 1px solid #dadce0; border-radius: 4px; box-sizing: border-box; }
                    button { background: #1a73e8; color: white; border: none; padding: 10px 24px; border-radius: 4px; cursor: pointer; float: right; font-weight: bold; }
                </style>
                </head><body>
                <div class="card">
                    <h2 style="color: #4285F4; margin-bottom: 5px;">Google</h2>
                    <h1>Sign in</h1>
                    <p>to continue to ElectraSafe AI</p>
                    <input type="email" id="email" placeholder="Email or phone" autofocus>
                    <button id="next">Next</button>
                </div>
                <script>
                    document.getElementById('next').onclick = function() {
                        const email = document.getElementById('email').value;
                        if (!email) return;
                        const namePart = email.split('@')[0];
                        const displayName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
                        window.opener.postMessage({ type: 'google-login', email, name: displayName }, '*');
                        window.close();
                    };
                </script>
                </body></html>
            `);
            popup.document.close();
            
            const messageHandler = (e) => {
                if (e.data && e.data.type === 'google-login') {
                    window.removeEventListener('message', messageHandler);
                    this.profile = {
                        username: e.data.name,
                        email: e.data.email,
                        avatar: '👤',
                        isGoogle: true,
                        createdAt: new Date().toISOString()
                    };
                    localStorage.setItem('electrasafe_profile', JSON.stringify(this.profile));
                    this.overlay.hidden = true;
                    this._showHeader();
                    this.onLogin(this.profile);
                }
            };
            window.addEventListener('message', messageHandler);
        });
    }

    _bindEvents() {
        // Prevent duplicate bindings
        if (this.usernameInput && !this.usernameInput.dataset.bound) {
            this.usernameInput.dataset.bound = 'true';
            this.usernameInput.addEventListener('input', () => {
                this.submitBtn.disabled = this.usernameInput.value.trim().length === 0;
            });
            this.usernameInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !this.submitBtn.disabled) this._submit();
            });
        }

        if (this.avatarGrid && !this.avatarGrid.dataset.bound) {
            this.avatarGrid.dataset.bound = 'true';
            this.avatarGrid.querySelectorAll('.avatar-option').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.avatarGrid.querySelector('.selected')?.classList.remove('selected');
                    btn.classList.add('selected');
                    this.selectedAvatar = btn.dataset.avatar;
                });
            });
        }

        if (this.submitBtn && !this.submitBtn.dataset.bound) {
            this.submitBtn.dataset.bound = 'true';
            this.submitBtn.addEventListener('click', () => this._submit());
        }
    }

    _submit() {
        const name = this.usernameInput.value.trim();
        if (!name) return;
        this.profile = {
            username: name,
            avatar: this.selectedAvatar,
            createdAt: new Date().toISOString(),
        };
        localStorage.setItem('electrasafe_profile', JSON.stringify(this.profile));
        this.overlay.hidden = true;
        this._showHeader();
        this.onLogin(this.profile);
    }

    _showHeader() {
        if (!this.profile) return;
        
        if (this.profile.isGoogle) {
            this.userAvatar.innerHTML = `<div style="width:100%;height:100%;background:#4285F4;color:white;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:bold;">${this.profile.username.charAt(0)}</div>`;
            this.userAvatar.style.background = 'none';
        } else if (this.profile.picture) {
            this.userAvatar.innerHTML = `<img src="${this.profile.picture}" alt="Avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
            this.userAvatar.style.background = 'none';
        } else {
            this.userAvatar.textContent = this.profile.avatar;
        }
        this.userName.textContent = this.profile.username;
        this.headerUser.hidden = false;
    }
}

/* ═══════════════════════════════════════════════════════════════════════
   MODULE 2: DEVICE VAULT
   ═══════════════════════════════════════════════════════════════════════ */

class DeviceVault {
    constructor(onReplay) {
        this.onReplay = onReplay;
        this.sidebar = document.getElementById('vault-sidebar');
        this.backdrop = document.getElementById('vault-backdrop');
        this.sessionsEl = document.getElementById('vault-sessions');
        this.countEl = document.getElementById('vault-count');
        this.toggleBtn = document.getElementById('vault-toggle');
        this.closeBtn = document.getElementById('vault-close');
        this.clearBtn = document.getElementById('vault-clear');
        this.sessions = [];
        this.STORAGE_KEY = 'electrasafe_vault';
    }

    init() {
        this.toggleBtn.addEventListener('click', () => this.open());
        this.closeBtn.addEventListener('click', () => this.close());
        this.backdrop.addEventListener('click', () => this.close());
        this.clearBtn.addEventListener('click', () => this.clear());
    }

    setProfile(profile) {
        this.STORAGE_KEY = `electrasafe_vault_${profile.username}`;
        this._load();
        this._updateCount();
    }

    save(session) {
        this.sessions.unshift({
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            timestamp: new Date().toISOString(),
            ...session,
        });
        // Keep last 50 sessions
        if (this.sessions.length > 50) this.sessions = this.sessions.slice(0, 50);
        this._persist();
        this._updateCount();
    }

    open() {
        this._renderSessions();
        this.sidebar.hidden = false;
        this.backdrop.hidden = false;
    }

    close() {
        this.sidebar.hidden = true;
        this.backdrop.hidden = true;
    }

    clear() {
        if (!confirm('Clear all diagnostic history?')) return;
        this.sessions = [];
        this._persist();
        this._updateCount();
        this._renderSessions();
    }

    _load() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            this.sessions = raw ? JSON.parse(raw) : [];
        } catch { this.sessions = []; }
    }

    _persist() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.sessions));
    }

    _updateCount() {
        const n = this.sessions.length;
        this.countEl.textContent = n;
        this.countEl.hidden = n === 0;
    }

    _renderSessions() {
        if (this.sessions.length === 0) {
            this.sessionsEl.innerHTML = '<div class="vault-empty">No sessions yet. Run a diagnosis to save results here.</div>';
            return;
        }
        this.sessionsEl.innerHTML = '';
        this.sessions.forEach(s => {
            const card = document.createElement('div');
            card.className = `vault-session-card${s.hasHighRisk ? ' high-risk' : ''}`;

            const highestRisk = s.hasHighRisk ? 'high' : (s.hasMediumRisk ? 'medium' : 'low');
            const riskLabel = s.hasHighRisk ? 'High Risk' : (s.hasMediumRisk ? 'Medium Risk' : 'Low Risk');

            card.innerHTML = `
                <div class="vault-card-header">
                    <div class="vault-card-brand">${this._esc(s.brand)}${s.model ? ' · ' + this._esc(s.model) : ''}</div>
                    <div class="vault-card-time">${this._timeAgo(s.timestamp)}</div>
                </div>
                <div class="vault-card-symptom">${this._esc(s.symptom)}</div>
                <div class="vault-card-risk ${highestRisk}">${riskLabel}</div>
            `;
            card.addEventListener('click', () => {
                this.close();
                this.onReplay(s);
            });
            this.sessionsEl.appendChild(card);
        });
    }

    _timeAgo(iso) {
        const diff = Date.now() - new Date(iso).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'Just now';
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        const days = Math.floor(hrs / 24);
        return `${days}d ago`;
    }

    _esc(str) {
        const d = document.createElement('div');
        d.textContent = str;
        return d.innerHTML;
    }
}

/* ═══════════════════════════════════════════════════════════════════════
   MODULE 6: VOICE MODE
   ═══════════════════════════════════════════════════════════════════════ */

class VoiceMode {
    constructor() {
        this.toggleBtn = document.getElementById('voice-toggle');
        this.micBtn = document.getElementById('mic-btn');
        this.indicator = document.getElementById('voice-indicator');
        this.chatInput = document.getElementById('chat-input');
        this.enabled = false;
        this.listening = false;
        this.recognition = null;
        this.supported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    }

    init() {
        if (!this.supported) {
            this.toggleBtn.classList.add('unsupported');
            this.toggleBtn.title = 'Voice not supported in this browser';
            this.micBtn.classList.add('unsupported');
            this.micBtn.title = 'Voice not supported';
            return;
        }

        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRec();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';

        this.recognition.onresult = (event) => {
            let transcript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            if (this.onCommand && this.onCommand(transcript)) {
                // Command was handled
                return;
            }
            this.chatInput.value = transcript;
            this.chatInput.dispatchEvent(new Event('input'));
        };

        this.recognition.onend = () => {
            this.listening = false;
            this.micBtn.classList.remove('listening');
            this.indicator.hidden = true;
        };

        this.recognition.onerror = () => {
            this.listening = false;
            this.micBtn.classList.remove('listening');
            this.indicator.hidden = true;
        };

        this.toggleBtn.addEventListener('click', () => this._toggleMode());
        this.micBtn.addEventListener('click', () => this._toggleListen());
    }

    _toggleMode() {
        if (!this.supported) return;
        this.enabled = !this.enabled;
        this.toggleBtn.classList.toggle('active', this.enabled);
    }

    _toggleListen() {
        if (!this.supported || !this.recognition) return;
        if (this.listening) {
            this.recognition.stop();
        } else {
            this.listening = true;
            this.micBtn.classList.add('listening');
            this.indicator.hidden = false;
            this.recognition.start();
        }
    }

    speak(text) {
        if (!this.enabled || !this.supported) return;
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.95;
        utter.pitch = 1;
        speechSynthesis.cancel();
        speechSynthesis.speak(utter);
    }
}

/* ═══════════════════════════════════════════════════════════════════════
   MODULE 5: PROGRESS TRACKER STATE
   ═══════════════════════════════════════════════════════════════════════ */

class ProgressTrackerState {
    constructor() {
        this.STORAGE_KEY = 'electrasafe_progress';
        this.data = {};
    }

    init() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            this.data = raw ? JSON.parse(raw) : {};
        } catch { this.data = {}; }
    }

    getChecked(diagId) {
        return this.data[diagId] || [];
    }

    toggle(diagId, stepIndex) {
        if (!this.data[diagId]) this.data[diagId] = [];
        const arr = this.data[diagId];
        const idx = arr.indexOf(stepIndex);
        if (idx >= 0) arr.splice(idx, 1);
        else arr.push(stepIndex);
        this._persist();
        return arr;
    }

    _persist() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
    }
}

/* ═══════════════════════════════════════════════════════════════════════
   MAIN APPLICATION CLASS
   ═══════════════════════════════════════════════════════════════════════ */

class ElectraSafeApp {
    constructor() {
        // Core elements
        this.brandSelect = document.getElementById('brand-select');
        this.modelSelect = document.getElementById('model-select');
        this.chatMessages = document.getElementById('chat-messages');
        this.chatInput = document.getElementById('chat-input');
        this.sendBtn = document.getElementById('send-btn');
        this.brandIndicator = document.getElementById('brand-indicator');
        this.statEntries = document.getElementById('stat-entries');
        this.statHighRisk = document.getElementById('stat-high-risk');
        this.scannerStatus = document.getElementById('scanner-status');

        // Emergency overlay
        this.emergencyOverlay = document.getElementById('emergency-overlay');
        this.emergencyDismiss = document.getElementById('emergency-dismiss');
        this._emergencyResolve = null;

        // State
        this.isLoading = false;
        this.diagCounter = 0;

        // Modules
        this.login = new LoginManager((profile) => {
            this.vault.setProfile(profile);
        });
        this.vault = new DeviceVault((session) => this.replaySession(session));
        this.voice = new VoiceMode();
        this.voice.onCommand = (text) => this.handleVoiceCommand(text);
        this.progressState = new ProgressTrackerState();

        this.init();
    }

    async init() {
        this.login.init();
        this.vault.init();
        this.voice.init();
        this.progressState.init();

        this.bindEvents();
        this.showWelcome();
        await this.loadBrands();
        await this.loadStats();
    }

    bindEvents() {
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        this.chatInput.addEventListener('input', () => this.updateSendButton());

        // Brand select → update Scanner model dropdown
        this.brandSelect.addEventListener('change', () => {
            const active = this.brandSelect.value !== '';
            this.brandIndicator.parentElement.classList.toggle('brand-active', active);
            this.updateSendButton();
            this.loadModels(this.brandSelect.value);
        });

        // Emergency dismiss
        this.emergencyDismiss.addEventListener('click', () => {
            this.emergencyOverlay.hidden = true;
            if (this.sirenAudio) {
                this.sirenAudio.pause();
                this.sirenAudio.currentTime = 0;
            }
            if (this._emergencyResolve) {
                this._emergencyResolve();
                this._emergencyResolve = null;
            }
        });
    }

    updateSendButton() {
        const hasText = this.chatInput.value.trim().length > 0;
        const hasBrand = this.brandSelect.value !== '';
        this.sendBtn.disabled = !hasText || !hasBrand || this.isLoading;
    }

    // ═══ API Calls ═══════════════════════════════════════════════════

    async loadBrands() {
        try {
            const res = await fetch(`${API}/api/brands`);
            const data = await res.json();
            data.brands.forEach(brand => {
                const opt = document.createElement('option');
                opt.value = brand;
                opt.textContent = brand;
                this.brandSelect.appendChild(opt);
            });
        } catch (e) {
            console.error('Failed to load brands:', e);
        }
    }

    async loadModels(brand) {
        // Reset model dropdown
        this.modelSelect.innerHTML = '<option value="">Any Model</option>';
        if (!brand) {
            this.modelSelect.disabled = true;
            return;
        }

        // Show scanner loading state
        this.scannerStatus.hidden = false;
        this.modelSelect.disabled = true;

        try {
            const res = await fetch(`${API}/api/models?brand=${encodeURIComponent(brand)}`);
            const data = await res.json();
            data.models.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m;
                opt.textContent = m;
                this.modelSelect.appendChild(opt);
            });
            this.modelSelect.disabled = false;
        } catch (e) {
            console.error('Failed to load models:', e);
        } finally {
            this.scannerStatus.hidden = true;
        }
    }

    async loadStats() {
        try {
            const res = await fetch(`${API}/api/stats`);
            const data = await res.json();
            this.statEntries.textContent = data.total_entries.toLocaleString();
            if (data.high_risk_entries !== undefined) {
                this.statHighRisk.textContent = data.high_risk_entries.toLocaleString();
            }
        } catch (e) {
            console.error('Failed to load stats:', e);
        }
    }

    async diagnose(brand, symptom, model) {
        const res = await fetch(`${API}/api/diagnose`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ brand, symptom, model: model || null }),
        });
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        return await res.json();
    }

    // ═══ Message Handling ════════════════════════════════════════════

    async sendMessage() {
        const text = this.chatInput.value.trim();
        const brand = this.brandSelect.value;
        if (!text || !brand || this.isLoading) return;

        const model = this.modelSelect.value;

        this.addMessage('user', text);
        this.chatInput.value = '';
        this.updateSendButton();

        this.isLoading = true;
        this.updateSendButton();
        const typingEl = this.showTyping();

        try {
            await new Promise(r => setTimeout(r, 600));
            const data = await this.diagnose(brand, text, model);
            typingEl.remove();

            if (!data.found) {
                this.addMessage('bot', this.renderNoResults(brand));
                // Save to vault even if no results
                this.vault.save({
                    brand, model, symptom: text,
                    results: [], hasHighRisk: false, hasMediumRisk: false,
                });
            } else {
                // Check for high risk — trigger Emergency Button (Module 4)
                const hasHighRisk = data.results.some(r => r.safety_level === 'High Risk');
                const hasMediumRisk = data.results.some(r => r.safety_level === 'Medium Risk');

                if (hasHighRisk) {
                    await this.showEmergency();
                }

                this.addMessage('bot', this.renderResults(data.results));

                // Voice readback (Module 6)
                if (hasHighRisk) {
                    this.voice.speak(`Critical safety alert! High risk fault detected. ${data.results[0].component}. Unplug the device immediately.`);
                } else {
                    this.voice.speak(`Diagnosis complete. Component at fault: ${data.results[0].component}. Safety level: ${data.results[0].safety_level}.`);
                }

                // Save to Device Vault (Module 2)
                this.vault.save({
                    brand, model, symptom: text,
                    results: data.results, hasHighRisk, hasMediumRisk,
                });
            }
        } catch (err) {
            typingEl.remove();
            this.addMessage('bot', this.renderError(err.message));
        } finally {
            this.isLoading = false;
            this.updateSendButton();
        }
    }

    addMessage(type, contentHTML) {
        const msg = document.createElement('div');
        msg.className = `message ${type}`;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';

        if (type === 'user' && this.login.profile) {
            if (this.login.profile.picture) {
                avatar.innerHTML = `<img src="${this.login.profile.picture}" alt="Avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
                avatar.style.background = 'none';
            } else {
                avatar.textContent = this.login.profile.avatar;
            }
        } else {
            avatar.textContent = type === 'user' ? '👤' : '⚡';
        }

        const content = document.createElement('div');
        content.className = 'message-content';

        if (typeof contentHTML === 'string') {
            content.innerHTML = contentHTML;
        } else {
            content.appendChild(contentHTML);
        }

        msg.appendChild(avatar);
        msg.appendChild(content);

        // Remove welcome card if present
        const welcome = this.chatMessages.querySelector('.welcome-card');
        if (welcome) welcome.remove();

        this.chatMessages.appendChild(msg);
        this.scrollToBottom();
    }

    showTyping() {
        const msg = document.createElement('div');
        msg.className = 'message bot';
        msg.innerHTML = `
            <div class="message-avatar">⚡</div>
            <div class="message-content">
                <div class="typing-indicator">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `;
        this.chatMessages.appendChild(msg);
        this.scrollToBottom();
        return msg;
    }

    scrollToBottom() {
        requestAnimationFrame(() => {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        });
    }

    // ═══ MODULE 4: Emergency Button ══════════════════════════════════

    showEmergency() {
        return new Promise(resolve => {
            this._emergencyResolve = resolve;
            this.emergencyOverlay.hidden = false;
            
            // Trigger physical siren/alarm sound for the emergency button
            this.sirenAudio = new Audio('https://actions.google.com/sounds/v1/alarms/bugle_tune.ogg');
            this.sirenAudio.loop = true;
            this.sirenAudio.play().catch(e => console.log('Audio play prevented', e));
        });
    }

    // ═══ Replay from Vault ═══════════════════════════════════════════

    replaySession(session) {
        // Remove welcome if present
        const welcome = this.chatMessages.querySelector('.welcome-card');
        if (welcome) welcome.remove();

        this.addMessage('user', `[Replayed] ${this.escapeHTML(session.symptom)}`);

        if (session.results && session.results.length > 0) {
            this.addMessage('bot', this.renderResults(session.results));
        } else {
            this.addMessage('bot', this.renderNoResults(session.brand));
        }
    }

    // ═══ Renderers ═══════════════════════════════════════════════════

    renderResults(results) {
        const frag = document.createDocumentFragment();

        results.forEach((r, idx) => {
            // Safety warning
            if (r.safety_level === 'High Risk') {
                const warn = document.createElement('div');
                warn.className = 'safety-warning';
                warn.innerHTML = `<span>🚨</span><span>${r.safety_warning || '⚠️ CRITICAL: UNPLUG DEVICE IMMEDIATELY. HIGH RISK OF ELECTRICAL SHOCK/FIRE.'}</span>`;
                frag.appendChild(warn);
            } else if (r.safety_level === 'Medium Risk') {
                const warn = document.createElement('div');
                warn.className = 'safety-warning medium';
                warn.innerHTML = `<span>⚠️</span><span>CAUTION: Medium risk detected. Exercise care during inspection.</span>`;
                frag.appendChild(warn);
            } else {
                const warn = document.createElement('div');
                warn.className = 'safety-warning low';
                warn.innerHTML = `<span>✅</span><span>Low risk — safe to inspect with basic precautions.</span>`;
                frag.appendChild(warn);
            }

            // Diagnosis card
            const card = document.createElement('div');
            card.className = 'diagnosis-card';

            // Unique ID for progress tracker persistence
            this.diagCounter++;
            const diagId = `diag-${Date.now()}-${this.diagCounter}`;

            // Parse solution steps for Progress Tracker (Module 5)
            const steps = r.solution.split('\n')
                .map(s => s.replace(/^\d+\.\s*/, '').trim())
                .filter(s => s.length > 0);

            // Category icon for Component ID (Module 7)
            const catIcon = CATEGORY_ICONS[r.category] || '🔧';

            // Build the card HTML
            card.innerHTML = `
                <div class="card-header">
                    <div class="card-title">${this.escapeHTML(r.category)} Diagnosis</div>
                    <div class="confidence-badge">Confidence: ${this.escapeHTML(r.confidence)}</div>
                </div>
                <div class="diagnosis-label">Fault Detected</div>
                <div class="diagnosis-value">${this.escapeHTML(r.symptom)}</div>
                <div class="diagnosis-label">Component Identified</div>
                <div class="component-id-wrapper">
                    <div class="component-badge">
                        <span class="cat-icon">${catIcon}</span>
                        ${this.escapeHTML(r.component)}
                    </div>
                    <span class="component-id-slug">#${this.escapeHTML(r.component_id || this._makeSlug(r.component))}</span>
                </div>
                <a class="parts-link-btn" href="${this.escapeHTML(r.parts_link || this._makePartsLink(r.brand, r.component))}" target="_blank" rel="noopener">
                    <span class="shop-icon">🛒</span> Find Replacement Part
                </a>
                <div class="diagnosis-label">Actionable Solution — Progress Tracker</div>
                <div class="progress-tracker" id="${diagId}">
                    ${this._renderProgressTracker(diagId, steps)}
                </div>
                <div class="match-info">
                    <div class="match-tag">Model: <span>${this.escapeHTML(r.model)}</span></div>
                    <div class="match-tag">Match: <span>${r.match_score}%</span></div>
                </div>
            `;

            // Track the first/primary diagnosis for voice navigation
            if (idx === 0) {
                this.activeDiagId = diagId;
                this.activeSteps = steps;
            }

            frag.appendChild(card);

            // Separator between results
            if (idx < results.length - 1) {
                const sep = document.createElement('div');
                sep.className = 'result-separator';
                sep.textContent = `Alternative Diagnosis ${idx + 2}`;
                frag.appendChild(sep);
            }
        });

        // Bind progress tracker events after appending
        requestAnimationFrame(() => this._bindProgressTrackers());

        return frag;
    }

    // ═══ MODULE 5: Progress Tracker Renderer ═════════════════════════

    _renderProgressTracker(diagId, steps) {
        const checked = this.progressState.getChecked(diagId);
        const completedCount = checked.length;
        const total = steps.length;
        const pct = total > 0 ? Math.round((completedCount / total) * 100) : 0;

        let html = `
            <div class="progress-bar-container">
                <div class="progress-bar-track">
                    <div class="progress-bar-fill" style="width: ${pct}%"></div>
                </div>
                <div class="progress-bar-label">${completedCount}/${total}</div>
            </div>
            <ul class="progress-step-list">
        `;

        steps.forEach((step, i) => {
            const done = checked.includes(i);
            html += `
                <li class="progress-step${done ? ' completed' : ''}" data-diag="${diagId}" data-step="${i}">
                    <div class="step-checkbox">${done ? '✓' : ''}</div>
                    <span class="step-number">${i + 1}.</span>
                    <span class="step-text">${this.escapeHTML(step)}</span>
                </li>
            `;
        });

        html += '</ul>';

        if (completedCount === total && total > 0) {
            html += '<div class="progress-complete-msg">✅ All steps complete! Repair process finished.</div>';
        }

        return html;
    }

    _bindProgressTrackers() {
        document.querySelectorAll('.progress-step').forEach(el => {
            if (el.dataset.bound) return;
            el.dataset.bound = '1';
            el.addEventListener('click', () => {
                const diagId = el.dataset.diag;
                const stepIdx = parseInt(el.dataset.step, 10);
                const checked = this.progressState.toggle(diagId, stepIdx);

                // Re-render the tracker
                const tracker = document.getElementById(diagId);
                if (tracker) {
                    const stepEls = tracker.querySelectorAll('.progress-step');
                    const total = stepEls.length;

                    // Update this step
                    el.classList.toggle('completed');
                    const checkbox = el.querySelector('.step-checkbox');
                    checkbox.textContent = el.classList.contains('completed') ? '✓' : '';

                    // Update progress bar
                    const completedCount = checked.length;
                    const pct = Math.round((completedCount / total) * 100);
                    const fill = tracker.querySelector('.progress-bar-fill');
                    const label = tracker.querySelector('.progress-bar-label');
                    if (fill) fill.style.width = `${pct}%`;
                    if (label) label.textContent = `${completedCount}/${total}`;

                    // Completion message
                    const existing = tracker.querySelector('.progress-complete-msg');
                    if (completedCount === total && total > 0 && !existing) {
                        const msg = document.createElement('div');
                        msg.className = 'progress-complete-msg';
                        msg.textContent = '✅ All steps complete! Repair process finished.';
                        tracker.appendChild(msg);
                        this.voice.speak('All repair steps completed. Great work!');
                    } else if (completedCount < total && existing) {
                        existing.remove();
                    }
                }
            });
        });
    }

    // ═══ Voice Commands ══════════════════════════════════════════════

    handleVoiceCommand(transcript) {
        const text = transcript.toLowerCase();
        if (text.includes('next step') || text.includes('step done') || text.includes('completed') || text.includes('finish step')) {
             this.advanceStep();
             return true;
        }
        if (text.includes('read step') || text.includes('current step') || text.includes('what to do')) {
             this.readCurrentStep();
             return true;
        }
        return false;
    }

    advanceStep() {
        if (!this.activeDiagId) return;
        const trackers = document.querySelectorAll(`.progress-step[data-diag="${this.activeDiagId}"]:not(.completed)`);
        if (trackers.length > 0) {
            trackers[0].click(); // this marks it complete
            // Read the next step after a short delay
            setTimeout(() => this.readCurrentStep(), 800);
        } else {
            this.voice.speak("All steps are already completed.");
        }
    }

    readCurrentStep() {
        if (!this.activeDiagId || !this.activeSteps) return;
        const trackers = document.querySelectorAll(`.progress-step[data-diag="${this.activeDiagId}"]:not(.completed)`);
        if (trackers.length > 0) {
            const stepIdx = parseInt(trackers[0].dataset.step, 10);
            this.voice.speak(`Step ${stepIdx + 1}: ${this.activeSteps[stepIdx]}`);
        } else {
            this.voice.speak("All steps are completed.");
        }
    }

    // ═══ Helpers ═════════════════════════════════════════════════════

    _makeSlug(name) {
        return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }

    _makePartsLink(brand, component) {
        const q = encodeURIComponent(`${brand} ${component} replacement part`);
        return `https://www.google.com/search?tbm=shop&q=${q}`;
    }

    renderNoResults(brand) {
        return `
            <div style="text-align:center; padding: 10px 0;">
                <div style="font-size: 28px; margin-bottom: 8px;">🔍</div>
                <div style="color: var(--text-secondary); font-size: 0.85rem;">
                    No matching faults found for <strong style="color: var(--accent-cyan);">${this.escapeHTML(brand)}</strong>.<br>
                    Try describing the symptom differently, e.g.:<br>
                    <em>"screen flickering"</em> or <em>"not cooling"</em>
                </div>
            </div>
        `;
    }

    renderError(msg) {
        return `
            <div style="color: #ff6b6b; font-size: 0.85rem;">
                ❌ Connection error: ${this.escapeHTML(msg)}<br>
                <span style="color: var(--text-muted);">Please ensure the backend is running.</span>
            </div>
        `;
    }

    showWelcome() {
        const tips = [
            '"My TV screen is flickering"',
            '"Washing machine not spinning"',
            '"Fridge making loud noise"',
            '"AC not cooling properly"',
            '"Microwave not heating"',
            '"No sound from speakers"',
        ];
        const tipsHTML = tips.map(t =>
            `<div class="welcome-tip" data-tip="${t.replace(/"/g, '')}">${t}</div>`
        ).join('');

        const card = document.createElement('div');
        card.className = 'welcome-card';
        card.innerHTML = `
            <div class="welcome-icon">⚡</div>
            <h2>Welcome to ElectraSafe AI</h2>
            <p>Your Lead Diagnostic Engineer for Samsung, LG, Haier, Sony, Panasonic, Philips, TCL, and Hisense products. Select a brand and describe the fault.</p>
            <div class="welcome-tips">${tipsHTML}</div>
        `;

        this.chatMessages.appendChild(card);

        card.querySelectorAll('.welcome-tip').forEach(tip => {
            tip.addEventListener('click', () => {
                this.chatInput.value = tip.dataset.tip;
                this.chatInput.focus();
                this.updateSendButton();
            });
        });
    }

    escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
}

// ═══ Initialize ════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
    window.app = new ElectraSafeApp();
});

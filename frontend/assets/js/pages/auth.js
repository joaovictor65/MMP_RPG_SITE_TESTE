const AuthPage = {
  mode: 'login', // 'login' | 'register'

  init() {
    if (Storage.isLoggedIn()) { window.location.href = '/index.html'; return; }
    this.mode = window.location.pathname.includes('register') ? 'register' : 'login';
    this.mode === 'login' ? this.bindLogin() : this.bindRegister();
  },

  bindLogin() {
    const form = document.getElementById('login-form');
    const btn  = document.getElementById('login-btn');
    if (!form) return;

    // Toggle password visibility
    document.getElementById('toggle-password')?.addEventListener('click', () => {
      const inp = document.getElementById('password');
      const isText = inp.type === 'text';
      inp.type = isText ? 'password' : 'text';
      document.getElementById('toggle-password').textContent = isText ? '👁️' : '🙈';
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email    = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      this.clearErrors();
      if (!email)    { this.showError('email-error', 'E-mail obrigatório.'); return; }
      if (!password) { this.showError('password-error', 'Senha obrigatória.'); return; }

      btn.disabled = true; btn.textContent = 'Entrando…';
      try {
        await AuthService.login({ email, password });
        Toast.show('Bem-vindo de volta! ⚔️', 'success');
        setTimeout(() => { window.location.href = '/index.html'; }, 800);
      } catch (e) {
        Toast.show(e.message, 'error');
        btn.disabled = false; btn.textContent = 'Entrar';
      }
    });
  },

  bindRegister() {
    const form = document.getElementById('register-form');
    const btn  = document.getElementById('register-btn');
    if (!form) return;

    // Toggle password visibility
    document.getElementById('toggle-password')?.addEventListener('click', () => {
      const inp = document.getElementById('password');
      const isText = inp.type === 'text';
      inp.type = isText ? 'password' : 'text';
      document.getElementById('toggle-password').textContent = isText ? '👁️' : '🙈';
    });

    // Live password validation
    document.getElementById('password')?.addEventListener('input', (e) => {
      const val = e.target.value;
      this.updateRule('rule-length', val.length >= 8);
      this.updateRule('rule-upper',  /[A-Z]/.test(val));
      this.updateRule('rule-number', /[0-9]/.test(val));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('username').value.trim();
      const email    = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const confirm  = document.getElementById('confirm-password').value;
      this.clearErrors();

      if (!username) { this.showError('username-error', 'Nome de usuário obrigatório.'); return; }
      if (!email)    { this.showError('email-error', 'E-mail obrigatório.'); return; }
      if (password !== confirm) { this.showError('confirm-error', 'As senhas não coincidem.'); return; }

      btn.disabled = true; btn.textContent = 'Criando conta…';
      try {
        await AuthService.register({ username, email, password });
        Toast.show('Conta criada! Bem-vindo à guilda! ⚔️', 'success');
        setTimeout(() => { window.location.href = '/index.html'; }, 900);
      } catch (e) {
        Toast.show(e.message, 'error');
        btn.disabled = false; btn.textContent = 'Criar Conta';
      }
    });
  },

  showError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  },
  clearErrors() {
    document.querySelectorAll('.form-error').forEach(el => { el.textContent = ''; });
  },
  updateRule(id, valid) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('valid', valid);
    el.innerHTML = `${valid ? '✅' : '○'} ${el.dataset.label}`;
  },
};

document.addEventListener('DOMContentLoaded', () => AuthPage.init());

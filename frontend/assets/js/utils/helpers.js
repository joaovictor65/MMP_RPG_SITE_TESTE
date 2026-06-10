// ── Path resolver — funciona de qualquer pasta ─────────────────────────────
const Path = (() => {
  const inPages = window.location.pathname.includes('/pages/');
  const pre  = inPages ? '' : 'pages/';   // prefixo para /pages/*
  const root = inPages ? '../' : '';      // prefixo para index.html
  return {
    home:     ()   => `${root}index.html`,
    forum:    (q)  => `${pre}forum.html${q ? '?' + q : ''}`,
    post:     (id) => `${pre}post.html?id=${id}`,
    profile:  (u)  => `${pre}profile.html?username=${encodeURIComponent(u)}`,
    login:    ()   => `${pre}login.html`,
    register: ()   => `${pre}register.html`,
  };
})();

// ── Toast notifications ────────────────────────────────────────────────────
const Toast = {
  show(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  },
};

// ── Date formatting ────────────────────────────────────────────────────────
const Helpers = {
  formatDate(dateStr) {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = (now - d) / 1000;
    if (diff < 60)     return 'agora mesmo';
    if (diff < 3600)   return `${Math.floor(diff / 60)}min atrás`;
    if (diff < 86400)  return `${Math.floor(diff / 3600)}h atrás`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d atrás`;
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  },

  escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
              .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  },

  getAvatarUrl(path) {
    if (!path) return Path.root + 'assets/images/default-avatar.svg';
    if (path.startsWith('http')) return path;
    return `http://localhost:3000${path}`;
  },

  getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  },

  roleBadge(role) {
    const map = { admin: ['admin','Admin'], moderator: ['moderator','Mod'], member: ['member','Player'] };
    const [cls, label] = map[role] || map.member;
    return `<span class="badge badge-${cls}">${label}</span>`;
  },

  mediaTypeBadge(type) {
    if (!type) return '';
    const map = { image: ['🖼️','Imagem'], gif: ['🎞️','GIF'], youtube: ['▶️','Vídeo'] };
    const [icon, label] = map[type] || ['📎', type];
    return `<span class="post-card-media-badge">${icon} ${label}</span>`;
  },

  truncate(str, len = 160) {
    if (!str || str.length <= len) return str;
    return str.slice(0, len).trimEnd() + '…';
  },
};

window.Path    = Path;
window.Toast   = Toast;
window.Helpers = Helpers;

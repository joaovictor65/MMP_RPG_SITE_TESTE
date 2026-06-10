const Navbar = {
  init() {
    this.renderTopbar();
    this.renderSidebar();
    this.bindMobile();
    this.setActivePage();
  },

  renderTopbar() {
    const user = Storage.getUser();
    const topbar = document.getElementById('topbar');
    if (!topbar) return;

    topbar.innerHTML = `
      <button class="sidebar-toggle" id="sidebar-toggle">☰</button>
      <div class="topbar-search">
        <span class="search-icon">🔍</span>
        <input type="text" id="search-input" placeholder="Pesquisar posts..." />
      </div>
      <div class="topbar-actions">
        ${user
          ? `<a href="/pages/forum.html" class="btn btn-gold btn-sm">+ Novo Post</a>
             <div class="topbar-user" id="user-menu-trigger">
               <img src="${Helpers.getAvatarUrl(user.avatar)}" class="topbar-user-avatar" alt="${Helpers.escapeHtml(user.username)}">
               <span class="topbar-user-name">${Helpers.escapeHtml(user.username)}</span>
             </div>`
          : `<a href="/pages/login.html"    class="btn btn-ghost btn-sm">Entrar</a>
             <a href="/pages/register.html" class="btn btn-primary btn-sm">Criar Conta</a>`
        }
      </div>
    `;

    // Search
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const q = searchInput.value.trim();
          if (q) window.location.href = `/pages/forum.html?search=${encodeURIComponent(q)}`;
        }
      });
    }

    // User menu
    const trigger = document.getElementById('user-menu-trigger');
    if (trigger) {
      trigger.addEventListener('click', () => {
        const u = Storage.getUser();
        window.location.href = `/pages/profile.html?username=${u.username}`;
      });
    }
  },

  renderSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    sidebar.innerHTML = `
      <a href="/index.html" class="sidebar-logo">
        <span class="logo-icon">⚔️</span>
        <span class="logo-title">MMORPGBrasil</span>
        <span class="logo-sub">Comunidade</span>
      </a>

      <div class="sidebar-section">
        <div class="sidebar-section-label">Navegação</div>
        <a href="/index.html"        class="sidebar-nav-item" data-page="home">
          <span class="sidebar-nav-icon">🏰</span> Início
        </a>
        <a href="/pages/forum.html"  class="sidebar-nav-item" data-page="forum">
          <span class="sidebar-nav-icon">📜</span> Fórum
        </a>
      </div>

      <div class="sidebar-section" id="sidebar-categories">
        <div class="sidebar-section-label">Categorias</div>
        <div class="spinner" style="width:20px;height:20px;margin:8px auto;"></div>
      </div>

      ${Storage.isLoggedIn() ? `
      <div class="sidebar-section">
        <div class="sidebar-section-label">Minha Conta</div>
        <a href="/pages/profile.html?username=${Storage.getUser()?.username}" class="sidebar-nav-item" data-page="profile">
          <span class="sidebar-nav-icon">👤</span> Meu Perfil
        </a>
        <a href="#" class="sidebar-nav-item" id="logout-btn">
          <span class="sidebar-nav-icon">🚪</span> Sair
        </a>
      </div>` : ''}

      <div class="sidebar-footer">
        <div style="font-size:0.7rem;color:var(--text-dim);text-align:center;">MMORPGBrasil &copy; 2025</div>
      </div>
    `;

    // Load categories dynamically
    this.loadSidebarCategories();

    // Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        AuthService.logout();
      });
    }
  },

  async loadSidebarCategories() {
    try {
      const { categories } = await UserService.getCategories();
      const container = document.getElementById('sidebar-categories');
      if (!container) return;
      container.innerHTML = `
        <div class="sidebar-section-label">Categorias</div>
        ${categories.map(c => `
          <a href="/pages/forum.html?category=${c.slug}" class="sidebar-nav-item" data-page="category-${c.slug}">
            <span class="sidebar-nav-icon">${c.icon}</span>
            <span>${c.name}</span>
            <span class="sidebar-nav-count">${c.post_count}</span>
          </a>
        `).join('')}
      `;
      this.setActivePage();
    } catch {}
  },

  setActivePage() {
    const path = window.location.pathname;
    const params = new URLSearchParams(window.location.search);
    document.querySelectorAll('.sidebar-nav-item').forEach(el => {
      el.classList.remove('active');
    });

    if (path === '/' || path.endsWith('/index.html')) {
      document.querySelector('[data-page="home"]')?.classList.add('active');
    } else if (path.includes('forum')) {
      const cat = params.get('category');
      if (cat) {
        document.querySelector(`[data-page="category-${cat}"]`)?.classList.add('active');
      } else {
        document.querySelector('[data-page="forum"]')?.classList.add('active');
      }
    } else if (path.includes('profile')) {
      document.querySelector('[data-page="profile"]')?.classList.add('active');
    }
  },

  bindMobile() {
    const toggle   = document.getElementById('sidebar-toggle');
    const sidebar  = document.getElementById('sidebar');
    const overlay  = document.getElementById('sidebar-overlay');

    const open  = () => { sidebar?.classList.add('open');  overlay?.classList.add('open'); };
    const close = () => { sidebar?.classList.remove('open'); overlay?.classList.remove('open'); };

    toggle?.addEventListener('click', open);
    overlay?.addEventListener('click', close);
  },
};

window.Navbar = Navbar;

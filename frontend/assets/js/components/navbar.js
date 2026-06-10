const Navbar = {
  init() {
    this.renderTopbar();
    this.renderSidebar();
    this.bindMobile();
    this.setActivePage();
  },

  renderTopbar() {
    const user   = Storage.getUser();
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
          ? `<a href="${Path.forum()}" class="btn btn-gold btn-sm">+ Novo Post</a>
             <div class="topbar-user" id="user-menu-trigger">
               <img src="${Helpers.getAvatarUrl(user.avatar)}" class="topbar-user-avatar" alt="${Helpers.escapeHtml(user.username)}">
               <span class="topbar-user-name">${Helpers.escapeHtml(user.username)}</span>
             </div>`
          : `<a href="${Path.login()}"    class="btn btn-ghost btn-sm">Entrar</a>
             <a href="${Path.register()}" class="btn btn-primary btn-sm">Criar Conta</a>`
        }
      </div>
    `;

    document.getElementById('search-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = e.target.value.trim();
        if (q) window.location.href = Path.forum(`search=${encodeURIComponent(q)}`);
      }
    });

    document.getElementById('user-menu-trigger')?.addEventListener('click', () => {
      window.location.href = Path.profile(Storage.getUser().username);
    });
  },

  renderSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    const user = Storage.getUser();

    sidebar.innerHTML = `
      <a href="${Path.home()}" class="sidebar-logo">
        <span class="logo-icon">⚔️</span>
        <span class="logo-title">MMORPGBrasil</span>
        <span class="logo-sub">Comunidade</span>
      </a>

      <div class="sidebar-section">
        <div class="sidebar-section-label">Navegação</div>
        <a href="${Path.home()}"  class="sidebar-nav-item" data-page="home">
          <span class="sidebar-nav-icon">🏰</span> Início
        </a>
        <a href="${Path.forum()}" class="sidebar-nav-item" data-page="forum">
          <span class="sidebar-nav-icon">📜</span> Fórum
        </a>
      </div>

      <div class="sidebar-section" id="sidebar-categories">
        <div class="sidebar-section-label">Categorias</div>
        <div class="spinner" style="width:20px;height:20px;margin:8px auto;"></div>
      </div>

      ${user ? `
      <div class="sidebar-section">
        <div class="sidebar-section-label">Minha Conta</div>
        <a href="${Path.profile(user.username)}" class="sidebar-nav-item" data-page="profile">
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

    this.loadSidebarCategories();

    document.getElementById('logout-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      AuthService.logout();
    });
  },

  async loadSidebarCategories() {
    try {
      const { categories } = await UserService.getCategories();
      const container = document.getElementById('sidebar-categories');
      if (!container) return;
      container.innerHTML = `
        <div class="sidebar-section-label">Categorias</div>
        ${categories.map(c => `
          <a href="${Path.forum(`category=${c.slug}`)}" class="sidebar-nav-item" data-page="category-${c.slug}">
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
    const path   = window.location.pathname;
    const params = new URLSearchParams(window.location.search);
    document.querySelectorAll('.sidebar-nav-item').forEach(el => el.classList.remove('active'));

    if (path.endsWith('index.html') || path.endsWith('/')) {
      document.querySelector('[data-page="home"]')?.classList.add('active');
    } else if (path.includes('forum')) {
      const cat = params.get('category');
      if (cat) document.querySelector(`[data-page="category-${cat}"]`)?.classList.add('active');
      else     document.querySelector('[data-page="forum"]')?.classList.add('active');
    } else if (path.includes('profile')) {
      document.querySelector('[data-page="profile"]')?.classList.add('active');
    }
  },

  bindMobile() {
    const toggle  = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const open  = () => { sidebar?.classList.add('open');    overlay?.classList.add('open'); };
    const close = () => { sidebar?.classList.remove('open'); overlay?.classList.remove('open'); };
    toggle?.addEventListener('click', open);
    overlay?.addEventListener('click', close);
  },
};

window.Navbar = Navbar;

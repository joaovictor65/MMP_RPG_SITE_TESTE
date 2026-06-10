const HomePage = {
  async init() {
    Navbar.init();
    await Promise.all([this.loadCategories(), this.loadLatestPosts()]);
  },

  async loadCategories() {
    const grid = document.getElementById('categories-grid');
    if (!grid) return;
    try {
      const { categories } = await UserService.getCategories();
      grid.innerHTML = categories.map(c => `
        <a href="/pages/forum.html?category=${c.slug}" class="category-card">
          <span class="category-icon">${c.icon}</span>
          <div class="category-name">${Helpers.escapeHtml(c.name)}</div>
          <div class="category-desc">${Helpers.escapeHtml(c.description)}</div>
          <div class="category-footer">
            <span class="category-count">📜 ${c.post_count} posts</span>
          </div>
        </a>
      `).join('');
    } catch {
      grid.innerHTML = `<p style="color:var(--text-dim);font-size:0.85rem;">Erro ao carregar categorias.</p>`;
    }
  },

  async loadLatestPosts() {
    const container = document.getElementById('latest-posts');
    if (!container) return;
    container.innerHTML = '<div class="spinner"></div>';
    try {
      const { rows } = await PostService.getAll({ limit: 8 });
      PostCard.renderList(rows, container);
    } catch {
      container.innerHTML = `<p style="color:var(--text-dim);font-size:0.85rem;">Erro ao carregar posts.</p>`;
    }
  },
};

document.addEventListener('DOMContentLoaded', () => HomePage.init());

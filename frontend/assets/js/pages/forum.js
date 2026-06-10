const ForumPage = {
  page: 1,
  category: null,
  search: null,
  categories: [],

  async init() {
    Navbar.init();
    this.category = Helpers.getQueryParam('category');
    this.search   = Helpers.getQueryParam('search');
    if (this.search) {
      const el = document.getElementById('search-input');
      if (el) el.value = this.search;
    }
    await Promise.all([this.loadCategories(), this.loadPosts()]);
    this.bindNewPostForm();
    this.bindFilters();
  },

  async loadCategories() {
    try {
      const { categories } = await UserService.getCategories();
      this.categories = categories;

      const sel = document.getElementById('post-category-select');
      if (sel) {
        sel.innerHTML = `<option value="">Selecione uma categoria</option>` +
          categories.map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('');
      }

      const heading = document.getElementById('forum-heading');
      if (heading && this.category) {
        const cat = categories.find(c => c.slug === this.category);
        if (cat) heading.textContent = `${cat.icon} ${cat.name}`;
      }
    } catch {}
  },

  async loadPosts() {
    const container  = document.getElementById('posts-container');
    const pagination = document.getElementById('pagination');
    if (!container) return;
    container.innerHTML = '<div class="spinner"></div>';
    try {
      const data = await PostService.getAll({
        category: this.category || undefined,
        search:   this.search   || undefined,
        page:     this.page,
        limit:    15,
      });
      PostCard.renderList(data.rows, container);
      PostCard.renderPagination(pagination, data, (p) => {
        this.page = p;
        this.loadPosts();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } catch (e) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚠️</span><h3>${e.message}</h3></div>`;
    }
  },

  bindFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.category = btn.dataset.cat || null;
        this.page = 1;
        this.loadPosts();
        const url = new URL(window.location);
        this.category
          ? url.searchParams.set('category', this.category)
          : url.searchParams.delete('category');
        history.replaceState({}, '', url);
        Navbar.setActivePage();
      });
    });
  },

  bindNewPostForm() {
    const form    = document.getElementById('new-post-form');
    const section = document.getElementById('new-post-section');
    const toggle  = document.getElementById('toggle-new-post');

    if (!Storage.isLoggedIn()) {
      if (toggle) { toggle.textContent = 'Entrar para postar'; toggle.href = Path.login(); }
      if (section) section.style.display = 'none';
      return;
    }

    toggle?.addEventListener('click', (e) => {
      e.preventDefault();
      section.style.display = section.style.display === 'none' ? 'block' : 'none';
      if (section.style.display === 'block') section.scrollIntoView({ behavior: 'smooth' });
    });

    // Media type tabs
    let mediaType = null;
    document.querySelectorAll('.media-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.media-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        mediaType = btn.dataset.type;
        const fileGroup = document.getElementById('media-file-group');
        const ytGroup   = document.getElementById('media-yt-group');
        if (fileGroup) fileGroup.style.display = (mediaType === 'image' || mediaType === 'gif') ? 'flex' : 'none';
        if (ytGroup)   ytGroup.style.display   = mediaType === 'youtube' ? 'flex' : 'none';
      });
    });

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Publicando…';
      try {
        const formData = new FormData();
        formData.append('title',       document.getElementById('post-title').value.trim());
        formData.append('content',     document.getElementById('post-content').value.trim());
        formData.append('category_id', document.getElementById('post-category-select').value);

        const ytUrl     = document.getElementById('post-yt-url')?.value.trim();
        const fileInput = document.getElementById('post-media-file');
        if (ytUrl)                         formData.append('youtube_url', ytUrl);
        else if (fileInput?.files?.length) formData.append('media', fileInput.files[0]);

        await PostService.create(formData);
        Toast.show('Post publicado com sucesso! 🎉', 'success');
        form.reset();
        section.style.display = 'none';
        this.page = 1;
        await this.loadPosts();
      } catch (err) {
        Toast.show(err.message, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Publicar Post';
      }
    });
  },
};

document.addEventListener('DOMContentLoaded', () => ForumPage.init());

const PostPage = {
  postId: null,
  post:   null,

  async init() {
    Navbar.init();
    this.postId = Helpers.getQueryParam('id');
    if (!this.postId) { window.location.href = '/pages/forum.html'; return; }
    await this.loadPost();
  },

  async loadPost() {
    const main = document.getElementById('post-main');
    main.innerHTML = '<div class="spinner"></div>';
    try {
      const { post, comments, liked } = await PostService.getOne(this.postId);
      this.post = post;
      this.renderPost(post, liked);
      CommentSection.init(this.postId);
      CommentSection.mount(comments, 'comments-container');
    } catch (e) {
      main.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">⚔️</span>
          <h3>Post não encontrado</h3>
          <p>${Helpers.escapeHtml(e.message)}</p>
          <a href="/pages/forum.html" class="btn btn-primary" style="margin-top:16px;">Voltar ao Fórum</a>
        </div>`;
    }
  },

  renderPost(post, liked) {
    const user     = Storage.getUser();
    const isOwner  = user && (user.id === post.user_id || user.role !== 'member');
    const main     = document.getElementById('post-main');

    let mediaHTML = '';
    if (post.media_type === 'youtube' && post.youtube_id) {
      mediaHTML = `
        <div class="post-yt-embed">
          <iframe src="https://www.youtube.com/embed/${Helpers.escapeHtml(post.youtube_id)}"
            title="YouTube video" frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen loading="lazy"></iframe>
        </div>`;
    } else if ((post.media_type === 'image' || post.media_type === 'gif') && post.media_url) {
      mediaHTML = `<img src="http://localhost:3000${post.media_url}" class="post-media-img" alt="Mídia do post" loading="lazy">`;
    }

    main.innerHTML = `
      <div class="post-detail-header">
        <div class="post-detail-breadcrumb">
          <a href="/index.html">Início</a> /
          <a href="/pages/forum.html">Fórum</a> /
          <a href="/pages/forum.html?category=${post.category_slug}">${post.category_icon} ${Helpers.escapeHtml(post.category_name)}</a>
        </div>
        <div class="post-author-row">
          <a href="/pages/profile.html?username=${Helpers.escapeHtml(post.username)}">
            <img src="${Helpers.getAvatarUrl(post.avatar)}" class="post-author-avatar" alt="${Helpers.escapeHtml(post.username)}">
          </a>
          <div>
            <a class="post-author-name" href="/pages/profile.html?username=${Helpers.escapeHtml(post.username)}">
              ${Helpers.escapeHtml(post.username)}
            </a>
            ${Helpers.roleBadge(post.user_role)}
            <div class="post-author-date">${Helpers.formatDate(post.created_at)}</div>
          </div>
          ${isOwner ? `
            <div style="margin-left:auto;display:flex;gap:8px;">
              <button class="btn btn-ghost btn-sm" id="edit-post-btn">✏️ Editar</button>
              <button class="btn btn-danger btn-sm" id="delete-post-btn">🗑️ Excluir</button>
            </div>` : ''}
        </div>

        <h1 class="post-detail-title">${Helpers.escapeHtml(post.title)}</h1>
        <div class="post-detail-content">${Helpers.escapeHtml(post.content)}</div>
        ${mediaHTML}

        <div class="post-detail-actions">
          <button class="like-btn ${liked ? 'liked' : ''}" id="like-btn">
            ❤️ <span id="like-count">${post.like_count}</span>
          </button>
          <span class="post-views-count">👁️ ${post.views} visualizações</span>
          <span class="post-views-count">💬 ${post.comment_count} comentários</span>
        </div>
      </div>

      <div id="comments-container"></div>
    `;

    // Like
    document.getElementById('like-btn')?.addEventListener('click', async () => {
      if (!Storage.isLoggedIn()) { Toast.show('Faça login para curtir.', 'info'); return; }
      try {
        const { liked: newLiked, like_count } = await PostService.toggleLike(this.postId);
        const btn = document.getElementById('like-btn');
        btn?.classList.toggle('liked', newLiked);
        const countEl = document.getElementById('like-count');
        if (countEl) countEl.textContent = like_count;
      } catch (e) { Toast.show(e.message, 'error'); }
    });

    // Delete post
    document.getElementById('delete-post-btn')?.addEventListener('click', async () => {
      if (!confirm('Tem certeza que deseja excluir este post? Esta ação não pode ser desfeita.')) return;
      try {
        await PostService.delete(this.postId);
        Toast.show('Post excluído.', 'info');
        setTimeout(() => { window.location.href = '/pages/forum.html'; }, 1200);
      } catch (e) { Toast.show(e.message, 'error'); }
    });

    // Edit post (inline toggle)
    document.getElementById('edit-post-btn')?.addEventListener('click', () => {
      const titleEl   = main.querySelector('.post-detail-title');
      const contentEl = main.querySelector('.post-detail-content');
      const editing   = titleEl.dataset.editing === 'true';
      if (!editing) {
        const origTitle   = titleEl.textContent;
        const origContent = contentEl.textContent;
        titleEl.innerHTML = `<input class="form-input" id="edit-title" value="${Helpers.escapeHtml(origTitle)}" style="width:100%;font-size:1rem;">`;
        contentEl.innerHTML = `<textarea class="form-input" id="edit-content" style="width:100%;min-height:180px">${Helpers.escapeHtml(origContent)}</textarea>`;
        titleEl.dataset.editing = 'true';
        document.getElementById('edit-post-btn').textContent = '💾 Salvar';
      } else {
        const title   = document.getElementById('edit-title')?.value.trim();
        const content = document.getElementById('edit-content')?.value.trim();
        PostService.update(this.postId, { title, content })
          .then(() => { Toast.show('Post atualizado!', 'success'); this.loadPost(); })
          .catch(e => Toast.show(e.message, 'error'));
      }
    });
  },
};

document.addEventListener('DOMContentLoaded', () => PostPage.init());

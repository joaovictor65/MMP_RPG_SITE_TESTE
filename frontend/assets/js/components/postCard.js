const PostCard = {
  render(post) {
    return `
      <a class="post-card ${post.is_pinned ? 'pinned' : ''}" href="post.html?id=${post.id}">
        <div class="post-card-avatar">
          <img src="${Helpers.getAvatarUrl(post.avatar)}" alt="${Helpers.escapeHtml(post.username)}" loading="lazy">
        </div>
        <div class="post-card-body">
          <div class="post-card-meta">
            <a class="post-card-username" href="/pages/profile.html?username=${Helpers.escapeHtml(post.username)}"
               onclick="event.stopPropagation()">
              ${Helpers.escapeHtml(post.username)}
            </a>
            ${Helpers.roleBadge(post.user_role)}
            <span class="post-card-category">${post.category_icon || ''} ${Helpers.escapeHtml(post.category_name)}</span>
            <span class="post-card-date">${Helpers.formatDate(post.created_at)}</span>
          </div>
          <div class="post-card-title">${Helpers.escapeHtml(post.title)}</div>
          ${post.media_type ? Helpers.mediaTypeBadge(post.media_type) : ''}
          <div class="post-card-excerpt">${Helpers.escapeHtml(Helpers.truncate(post.content))}</div>
          <div class="post-card-footer">
            <span class="post-card-stat">
              <span class="stat-icon">💬</span> ${post.comment_count}
            </span>
            <span class="post-card-stat">
              <span class="stat-icon">❤️</span> ${post.like_count}
            </span>
            <span class="post-card-stat">
              <span class="stat-icon">👁️</span> ${post.views}
            </span>
          </div>
        </div>
      </a>
    `;
  },

  renderList(posts, container) {
    if (!posts.length) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">📜</span>
          <h3>Nenhum post encontrado</h3>
          <p>Seja o primeiro a criar um post nesta categoria!</p>
        </div>`;
      return;
    }
    container.innerHTML = `<div class="posts-list">${posts.map(p => this.render(p)).join('')}</div>`;
  },

  renderPagination(container, { page, pages }, onPageChange) {
    if (pages <= 1) { container.innerHTML = ''; return; }
    const btns = [];
    btns.push(`<button class="pagination-btn" ${page <= 1 ? 'disabled' : ''} data-page="${page-1}">← Anterior</button>`);
    for (let i = 1; i <= pages; i++) {
      btns.push(`<button class="pagination-btn ${i === page ? 'active' : ''}" data-page="${i}">${i}</button>`);
    }
    btns.push(`<button class="pagination-btn" ${page >= pages ? 'disabled' : ''} data-page="${page+1}">Próxima →</button>`);
    container.innerHTML = `<div class="pagination">${btns.join('')}</div>`;
    container.querySelectorAll('.pagination-btn:not([disabled])').forEach(btn => {
      btn.addEventListener('click', () => onPageChange(parseInt(btn.dataset.page)));
    });
  },
};

window.PostCard = PostCard;

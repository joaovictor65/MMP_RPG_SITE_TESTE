const CommentSection = {
  postId: null,

  init(postId) { this.postId = postId; },

  renderComment(c, isReply = false) {
    const user    = Storage.getUser();
    const canEdit = user && (user.id === c.user_id || user.role !== 'member');
    return `
      <div class="comment-item ${isReply ? 'reply' : ''}" data-id="${c.id}">
        <div class="comment-avatar">
          <a href="${Path.profile(c.username)}">
            <img src="${Helpers.getAvatarUrl(c.avatar)}" alt="${Helpers.escapeHtml(c.username)}" loading="lazy">
          </a>
        </div>
        <div class="comment-body">
          <div class="comment-header">
            <a class="comment-username" href="${Path.profile(c.username)}">${Helpers.escapeHtml(c.username)}</a>
            ${Helpers.roleBadge(c.user_role)}
            <span class="comment-date">${Helpers.formatDate(c.created_at)}</span>
          </div>
          <div class="comment-content" id="comment-content-${c.id}">${Helpers.escapeHtml(c.content)}</div>
          <div class="comment-actions">
            ${user && !isReply ? `<button class="comment-action-btn reply-btn" data-id="${c.id}">↩ Responder</button>` : ''}
            ${canEdit ? `
              <button class="comment-action-btn edit-btn"           data-id="${c.id}">✏️ Editar</button>
              <button class="comment-action-btn delete delete-btn"  data-id="${c.id}">🗑️ Excluir</button>
            ` : ''}
          </div>
          <div class="reply-form-inline" id="reply-form-${c.id}" style="display:none;margin-top:var(--space-3);"></div>
          ${c.replies?.length ? `
            <div class="reply-thread" style="margin-top:var(--space-3);">
              ${c.replies.map(r => this.renderComment(r, true)).join('')}
            </div>` : ''}
        </div>
      </div>
    `;
  },

  renderForm(compact = false) {
    const user = Storage.getUser();
    if (!user) {
      return `<div class="comment-form" style="justify-content:center;">
        <p style="color:var(--text-muted);font-size:0.875rem;">
          <a href="${Path.login()}">Faça login</a> para comentar.
        </p>
      </div>`;
    }
    return `
      <div class="comment-form" id="${compact ? 'reply-form-inner' : 'main-comment-form'}">
        <div class="comment-form-avatar">
          <img src="${Helpers.getAvatarUrl(user.avatar)}" alt="${Helpers.escapeHtml(user.username)}">
        </div>
        <div class="comment-form-body">
          <textarea class="form-input" id="${compact ? 'reply-content' : 'comment-content'}"
            placeholder="${compact ? 'Escreva uma resposta…' : 'Deixe seu comentário…'}"
            rows="3"></textarea>
          <div class="comment-form-actions">
            ${compact ? `<button class="btn btn-ghost btn-sm" id="cancel-reply">Cancelar</button>` : ''}
            <button class="btn btn-primary btn-sm" id="${compact ? 'submit-reply' : 'submit-comment'}">
              ${compact ? 'Responder' : 'Comentar'}
            </button>
          </div>
        </div>
      </div>`;
  },

  mount(comments, containerId) {
    const section = document.getElementById(containerId);
    if (!section) return;
    section.innerHTML = `
      <div class="comments-section">
        <div class="comments-header">
          <h3>Comentários</h3>
          <span class="comments-count">${comments.length}</span>
        </div>
        ${this.renderForm()}
        <div class="comment-thread" id="comment-thread">
          ${comments.length
            ? comments.map(c => this.renderComment(c)).join('')
            : `<div class="empty-state" style="padding:var(--space-10) 0;">
                <span class="empty-icon">💬</span>
                <h3>Sem comentários ainda</h3>
                <p>Seja o primeiro a comentar!</p>
              </div>`}
        </div>
      </div>
    `;
    this.bindEvents();
  },

  bindEvents() {
    // Submit comment
    document.getElementById('submit-comment')?.addEventListener('click', async () => {
      const textarea = document.getElementById('comment-content');
      const content  = textarea?.value.trim();
      if (!content) { Toast.show('Escreva algo antes de comentar.', 'error'); return; }
      try {
        await CommentService.create(this.postId, { content });
        Toast.show('Comentário adicionado!', 'success');
        this.reload();
      } catch (e) { Toast.show(e.message, 'error'); }
    });

    // Reply buttons
    document.querySelectorAll('.reply-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        document.querySelectorAll('.reply-form-inline').forEach(f => { f.style.display = 'none'; f.innerHTML = ''; });
        const container = document.getElementById(`reply-form-${id}`);
        container.style.display = 'block';
        container.innerHTML = this.renderForm(true);
        document.getElementById('cancel-reply')?.addEventListener('click', () => {
          container.style.display = 'none'; container.innerHTML = '';
        });
        document.getElementById('submit-reply')?.addEventListener('click', async () => {
          const content = document.getElementById('reply-content')?.value.trim();
          if (!content) { Toast.show('Escreva algo antes de responder.', 'error'); return; }
          try {
            await CommentService.create(this.postId, { content, parent_id: id });
            Toast.show('Resposta enviada!', 'success');
            this.reload();
          } catch (e) { Toast.show(e.message, 'error'); }
        });
      });
    });

    // Delete buttons
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Excluir comentário?')) return;
        try {
          await CommentService.delete(btn.dataset.id);
          Toast.show('Comentário excluído.', 'info');
          this.reload();
        } catch (e) { Toast.show(e.message, 'error'); }
      });
    });

    // Edit buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id      = btn.dataset.id;
        const content = document.getElementById(`comment-content-${id}`).textContent;
        document.getElementById(`comment-content-${id}`).innerHTML = `
          <textarea class="form-input" id="edit-textarea-${id}" style="width:100%">${Helpers.escapeHtml(content)}</textarea>
          <div style="display:flex;gap:8px;margin-top:8px;">
            <button class="btn btn-primary btn-sm" id="save-edit-${id}">Salvar</button>
            <button class="btn btn-ghost   btn-sm" id="cancel-edit-${id}">Cancelar</button>
          </div>`;
        document.getElementById(`cancel-edit-${id}`)?.addEventListener('click', () => this.reload());
        document.getElementById(`save-edit-${id}`)?.addEventListener('click', async () => {
          const newContent = document.getElementById(`edit-textarea-${id}`)?.value.trim();
          try {
            await CommentService.update(id, newContent);
            Toast.show('Comentário atualizado!', 'success');
            this.reload();
          } catch (e) { Toast.show(e.message, 'error'); }
        });
      });
    });
  },

  async reload() {
    try {
      const { comments } = await PostService.getOne(this.postId);
      this.mount(comments, 'comments-container');
    } catch {}
  },
};

window.CommentSection = CommentSection;

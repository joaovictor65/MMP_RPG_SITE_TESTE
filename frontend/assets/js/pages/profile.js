const ProfilePage = {
  username: null,
  isSelf:   false,

  async init() {
    Navbar.init();
    this.username = Helpers.getQueryParam('username');
    if (!this.username) { window.location.href = Path.home(); return; }
    const me = Storage.getUser();
    this.isSelf = me?.username === this.username;
    await Promise.all([this.loadProfile(), this.loadUserPosts()]);
    if (this.isSelf) this.bindEditForm();
  },

  async loadProfile() {
    try {
      const { user } = await UserService.getProfile(this.username);
      this.renderProfile(user);
    } catch {
      document.getElementById('profile-hero').innerHTML =
        `<div class="empty-state"><span class="empty-icon">👤</span><h3>Usuário não encontrado.</h3></div>`;
    }
  },

  renderProfile(user) {
    const hero = document.getElementById('profile-hero');
    if (!hero) return;

    hero.innerHTML = `
      <div class="profile-hero-top">
        <div class="profile-avatar-wrap">
          <img src="${Helpers.getAvatarUrl(user.avatar)}" class="profile-avatar" id="profile-avatar-img" alt="Avatar">
          ${this.isSelf ? `
            <label class="profile-avatar-edit" for="avatar-input" title="Trocar foto">✏️</label>
            <input type="file" id="avatar-input" accept="image/*" style="display:none">
          ` : ''}
        </div>
        <div class="profile-info">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
            <h1 class="profile-username">${Helpers.escapeHtml(user.username)}</h1>
            ${Helpers.roleBadge(user.role)}
          </div>
          <p class="profile-bio">${user.bio ? Helpers.escapeHtml(user.bio) : '<em style="color:var(--text-dim)">Sem bio ainda.</em>'}</p>
          <div class="profile-joined">🗓️ Membro desde ${Helpers.formatDate(user.created_at)}</div>
        </div>
        ${this.isSelf ? `
          <div style="margin-left:auto;flex-shrink:0;">
            <button class="btn btn-ghost btn-sm" id="edit-profile-toggle">⚙️ Editar Perfil</button>
          </div>` : ''}
      </div>
      <div class="profile-stats">
        <div class="profile-stat">
          <div class="profile-stat-val">${user.post_count ?? 0}</div>
          <div class="profile-stat-label">Posts</div>
        </div>
        <div class="profile-stat">
          <div class="profile-stat-val">${user.comment_count ?? 0}</div>
          <div class="profile-stat-label">Comentários</div>
        </div>
      </div>
    `;

    if (this.isSelf) {
      document.getElementById('edit-profile-toggle')?.addEventListener('click', () => {
        document.getElementById('profile-edit-form')?.classList.toggle('open');
      });

      document.getElementById('avatar-input')?.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const fd = new FormData();
        fd.append('avatar', file);
        try {
          const { user: updated } = await UserService.updateProfile(fd);
          Storage.setUser(updated);
          document.getElementById('profile-avatar-img').src = Helpers.getAvatarUrl(updated.avatar);
          Toast.show('Foto atualizada!', 'success');
          Navbar.renderTopbar();
        } catch (e) { Toast.show(e.message, 'error'); }
      });
    }
  },

  async loadUserPosts(page = 1) {
    const container  = document.getElementById('user-posts-container');
    const pagination = document.getElementById('user-posts-pagination');
    if (!container) return;
    container.innerHTML = '<div class="spinner"></div>';
    try {
      const data = await UserService.getUserPosts(this.username, { page, limit: 10 });
      PostCard.renderList(data.rows, container);
      PostCard.renderPagination(pagination, data, (p) => this.loadUserPosts(p));
    } catch {
      container.innerHTML = `<p style="color:var(--text-dim);font-size:0.875rem;">Erro ao carregar posts.</p>`;
    }
  },

  bindEditForm() {
    const user = Storage.getUser();
    const form = document.getElementById('profile-edit-form');
    if (!form || !user) return;

    form.innerHTML = `
      <h3>✏️ Editar Perfil</h3>
      <div class="profile-edit-grid">
        <div class="form-group">
          <label class="form-label">Nome de usuário</label>
          <input class="form-input" id="edit-username" value="${Helpers.escapeHtml(user.username)}">
        </div>
        <div class="form-group">
          <label class="form-label">Bio</label>
          <textarea class="form-input" id="edit-bio" rows="2">${Helpers.escapeHtml(user.bio || '')}</textarea>
        </div>
      </div>
      <div style="margin-top:16px;display:flex;gap:8px;">
        <button class="btn btn-primary btn-sm" id="save-profile-btn">💾 Salvar</button>
        <button class="btn btn-ghost   btn-sm" id="cancel-profile-btn">Cancelar</button>
      </div>
      <div class="divider"></div>
      <h3 style="margin-bottom:16px;">🔑 Alterar Senha</h3>
      <div class="profile-edit-grid">
        <div class="form-group">
          <label class="form-label">Senha atual</label>
          <input class="form-input" type="password" id="cur-password">
        </div>
        <div class="form-group">
          <label class="form-label">Nova senha</label>
          <input class="form-input" type="password" id="new-password">
        </div>
      </div>
      <div style="margin-top:16px;">
        <button class="btn btn-gold btn-sm" id="change-password-btn">🔑 Alterar Senha</button>
      </div>
    `;

    document.getElementById('cancel-profile-btn')?.addEventListener('click', () => {
      form.classList.remove('open');
    });

    document.getElementById('save-profile-btn')?.addEventListener('click', async () => {
      const fd = new FormData();
      fd.append('username', document.getElementById('edit-username').value.trim());
      fd.append('bio',      document.getElementById('edit-bio').value.trim());
      try {
        const { user: updated } = await UserService.updateProfile(fd);
        Storage.setUser(updated);
        Toast.show('Perfil atualizado!', 'success');
        this.username = updated.username;
        history.replaceState({}, '', `?username=${updated.username}`);
        await this.loadProfile();
        form.classList.remove('open');
        this.bindEditForm();
        Navbar.renderTopbar();
      } catch (e) { Toast.show(e.message, 'error'); }
    });

    document.getElementById('change-password-btn')?.addEventListener('click', async () => {
      const cur = document.getElementById('cur-password').value;
      const nw  = document.getElementById('new-password').value;
      if (!cur || !nw) { Toast.show('Preencha ambos os campos.', 'error'); return; }
      try {
        await UserService.changePassword({ current_password: cur, new_password: nw });
        Toast.show('Senha alterada com sucesso!', 'success');
        document.getElementById('cur-password').value = '';
        document.getElementById('new-password').value = '';
      } catch (e) { Toast.show(e.message, 'error'); }
    });
  },
};

document.addEventListener('DOMContentLoaded', () => ProfilePage.init());

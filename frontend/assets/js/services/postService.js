const PostService = {
  async getAll(params = {}) {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k,v]) => { if (v !== undefined && v !== '') q.set(k, v); });
    return API.get(`/posts?${q}`);
  },

  async getOne(id) {
    return API.get(`/posts/${id}`);
  },

  async create(formData) {
    return API.upload('/posts', formData, 'POST');
  },

  async update(id, data) {
    return API.put(`/posts/${id}`, data);
  },

  async delete(id) {
    return API.delete(`/posts/${id}`);
  },

  async toggleLike(id) {
    return API.post(`/posts/${id}/like`);
  },
};

window.PostService = PostService;

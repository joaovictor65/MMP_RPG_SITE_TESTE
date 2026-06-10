const CommentService = {
  async create(postId, data) {
    return API.post(`/posts/${postId}/comments`, data);
  },

  async update(id, content) {
    return API.put(`/comments/${id}`, { content });
  },

  async delete(id) {
    return API.delete(`/comments/${id}`);
  },
};

window.CommentService = CommentService;

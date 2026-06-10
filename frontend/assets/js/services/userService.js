const UserService = {
  async getProfile(username) {
    return API.get(`/users/${username}`);
  },

  async getUserPosts(username, params = {}) {
    const q = new URLSearchParams(params);
    return API.get(`/users/${username}/posts?${q}`);
  },

  async updateProfile(formData) {
    return API.upload('/users/profile', formData, 'PUT');
  },

  async changePassword(data) {
    return API.put('/users/password', data);
  },

  async getCategories() {
    return API.get('/categories');
  },
};

window.UserService = UserService;

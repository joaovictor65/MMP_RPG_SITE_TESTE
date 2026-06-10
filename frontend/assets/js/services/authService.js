const AuthService = {
  async register(data) {
    const res = await API.post('/auth/register', data);
    Storage.setToken(res.token);
    Storage.setUser(res.user);
    return res;
  },

  async login(data) {
    const res = await API.post('/auth/login', data);
    Storage.setToken(res.token);
    Storage.setUser(res.user);
    return res;
  },

  async me() {
    const res = await API.get('/auth/me');
    Storage.setUser(res.user);
    return res.user;
  },

  logout() {
    Storage.clearAuth();
    window.location.href = '/index.html';
  },
};

window.AuthService = AuthService;

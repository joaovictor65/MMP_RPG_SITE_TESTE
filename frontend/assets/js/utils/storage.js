const Storage = {
  getToken:   ()      => localStorage.getItem('mmorpg_token'),
  setToken:   (t)     => localStorage.setItem('mmorpg_token', t),
  getUser:    ()      => { try { return JSON.parse(localStorage.getItem('mmorpg_user')); } catch { return null; } },
  setUser:    (u)     => localStorage.setItem('mmorpg_user', JSON.stringify(u)),
  clearAuth:  ()      => { localStorage.removeItem('mmorpg_token'); localStorage.removeItem('mmorpg_user'); },
  isLoggedIn: ()      => !!localStorage.getItem('mmorpg_token'),
};

window.Storage = Storage;

import apiService from './apiService';

export const authService = {
  async login(username, password) {
    try {
      const result = await apiService.login(username, password);
      if (result.success) {
        // Store current user in session storage
        sessionStorage.setItem('currentUser', JSON.stringify(result.user));
        return { success: true, user: result.user };
      }
      return result;
    } catch (error) {
      return { success: false, error: 'Network error. Please try again.' };
    }
  },

  logout() {
    sessionStorage.removeItem('currentUser');
  },

  getCurrentUser() {
    const user = sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated() {
    return !!this.getCurrentUser();
  }
};
import CONFIG from '../config';
import { unsubscribe } from '../utils/push-notification';

const ENDPOINTS = {
  LOGIN: `${CONFIG.BASE_URL}/login`,
  REGISTER: `${CONFIG.BASE_URL}/register`,
  GET_STORIES: `${CONFIG.BASE_URL}/stories`,
  GET_STORY_DETAIL: (id) => `${CONFIG.BASE_URL}/stories/${id}`,
  ADD_STORY: `${CONFIG.BASE_URL}/stories`,
  NOTIFICATIONS_SUBSCRIBE: `${CONFIG.BASE_URL}/notifications/subscribe`,
  NOTIFICATIONS_UNSUBSCRIBE: `${CONFIG.BASE_URL}/notifications/subscribe`,
};

// Simpan token di variabel global (atau bisa gunakan localStorage)
let authToken = null;

class StoryApiService {
  static async register({ name, email, password }) {
    try {
      const response = await fetch(ENDPOINTS.REGISTER, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) {
        const responseJson = await response.json();
        const error = new Error(responseJson.message || 'Gagal registrasi');
        error.status = response.status; // Attach status code
        throw error;
      }

      return await response.json();
    } catch (error) {
      console.error('Error during registration:', error);
      throw error;
    }
  }

  static async login({ email, password }) {
    try {
      const response = await fetch(ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const responseJson = await response.json();
        const error = new Error(responseJson.message || 'Gagal login');
        error.status = response.status;
        throw error;
      }

      const responseJson = await response.json();
      // Simpan token ke variabel
      authToken = responseJson.loginResult.token;
      // Simpan ke localStorage untuk persistensi
      localStorage.setItem('authToken', authToken);
      return authToken;
    } catch (error) {
      console.error('Error during login:', error);
      throw error;
    }
  }

  static async getStories() {
    try {
      // Pastikan token tersedia
      if (!authToken) {
        // Coba ambil dari localStorage
        authToken = localStorage.getItem('authToken');
        if (!authToken) {
          throw new Error('UNAUTHORIZED: Token autentikasi tidak ditemukan. Silakan login terlebih dahulu.');
        }
      }

      const response = await fetch(ENDPOINTS.GET_STORIES, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        const responseJson = await response.json();
        const error = new Error(responseJson.message || 'Gagal mengambil data cerita');
        error.status = response.status;
        throw error;
      }

      const responseJson = await response.json();
      return responseJson.listStory;
    } catch (error) {
      console.error('Error getting stories:', error);
      throw error;
    }
  }

  static async getStoryDetail(id) {
    try {
      // Pastikan token tersedia
      if (!authToken) {
        // Coba ambil dari localStorage
        authToken = localStorage.getItem('authToken');
        if (!authToken) {
          throw new Error('UNAUTHORIZED: Token autentikasi tidak ditemukan. Silakan login terlebih dahulu.');
        }
      }

      const response = await fetch(ENDPOINTS.GET_STORY_DETAIL(id), {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        const responseJson = await response.json().catch(() => ({}));
        const error = new Error(responseJson.message || 'Gagal mengambil detail cerita');
        error.status = response.status;
        throw error;
      }

      const responseJson = await response.json();
      return responseJson.story;
    } catch (error) {
      console.error('Error getting story detail:', error);
      throw error;
    }
  }

  static async addStory({ photo, description, lat, lon }) {
    try {
      // Pastikan token tersedia
      if (!authToken) {
        // Coba ambil dari localStorage jika ada
        authToken = localStorage.getItem('authToken');
        if (!authToken) {
          throw new Error('Token autentikasi tidak ditemukan. Silakan login terlebih dahulu.');
        }
      }

      // Buat form data
      const formData = new FormData();
      formData.append('photo', photo);
      formData.append('description', description);

      // Tambah data lokasi jika tersedia
      if (lat && lon) {
        formData.append('lat', lat);
        formData.append('lon', lon);
      }

      const response = await fetch(ENDPOINTS.ADD_STORY, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const responseJson = await response.json();
        const error = new Error(responseJson.message || 'Gagal menambahkan cerita');
        error.status = response.status;
        throw error;
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding story:', error);
      throw error;
    }
  }

  static async subscribeNotification({ endpoint, keys: { p256dh, auth } }) {
    try {
      // Pastikan token tersedia
      if (!authToken) {
        authToken = localStorage.getItem('authToken');
        if (!authToken) {
          throw new Error('Token autentikasi tidak ditemukan.');
        }
      }

      const subscription = JSON.stringify({
        endpoint,
        keys: { p256dh, auth }
      })

      console.log(subscription);

      const response = await fetch(ENDPOINTS.NOTIFICATIONS_SUBSCRIBE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: subscription,
      });

      if (!response.ok) {
        const responseJson = await response.json();
        const error = new Error(responseJson.message || 'Gagal subscribe notifikasi');
        error.status = response.status;
        throw error;
      }

      const json = await response.json();

      return {
        ...json,
        ok: response.ok,
      };
    } catch (error) {
      console.error('Error subscribing to notifications:', error);
      throw error;
    }
  }

  static async unsubscribeNotification({ endpoint }) {
    try {
      if (!authToken) {
        authToken = localStorage.getItem('authToken');
        if (!authToken) {
          throw new Error('Token autentikasi tidak ditemukan.');
        }
      }

      const response = await fetch(ENDPOINTS.NOTIFICATIONS_UNSUBSCRIBE, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          endpoint: endpoint,
        }),
      });

      if (!response.ok) {
        const responseJson = await response.json();
        const error = new Error(responseJson.message || 'Gagal unsubscribe notifikasi');
        error.status = response.status;
        throw error;
      }

      const json = await response.json();

      return {
        ...json,
        ok: response.ok,
      };
    } catch (error) {
      console.error('Error unsubscribing from notifications:', error);
      throw error;
    }
  }

  static async logout() {
    try {
      // Unsubscribe dari push notification
      await unsubscribe();
    } catch (error) {
      console.warn('Failed to unsubscribe from push notifications during logout:', error);
    } finally {
      authToken = null;
      localStorage.removeItem('authToken');
      window.alert('Logout berhasil');
    }
  }

  static getToken() {
    return authToken || localStorage.getItem('authToken');
  }
}

export default StoryApiService;
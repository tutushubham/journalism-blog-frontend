import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle 401 unauthorized errors
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');
      // Only redirect if not already on auth pages
      if (!window.location.pathname.includes('/auth/')) {
        window.location.href = '/auth/login';
      }
    }
    
    // Handle network errors
    if (!error.response) {
      error.message = 'Network error. Please check your connection.';
    }
    
    return Promise.reject(error);
  }
);

// Helper function to handle API responses
const handleResponse = (response) => {
  return response.data;
};

// Helper function to handle API errors
const handleError = (error) => {
  const message = error.response?.data?.message || error.message || 'An error occurred';
  throw new Error(message);
};

// Auth API endpoints
export const authAPI = {
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getProfile: async () => {
    try {
      const response = await api.get('/auth/profile');
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  updateProfile: async (userData) => {
    try {
      const response = await api.put('/auth/profile', userData);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  changePassword: async (passwordData) => {
    try {
      const response = await api.put('/auth/change-password', passwordData);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  deleteAccount: async (password) => {
    try {
      const response = await api.delete('/auth/account', { data: { password } });
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getUserById: async (userId) => {
    try {
      const response = await api.get(`/auth/user/${userId}`);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },
};

// Posts API endpoints
export const postsAPI = {
  getPosts: async (params = {}) => {
    try {
      const response = await api.get('/posts', { params });
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getPost: async (identifier) => {
    try {
      const response = await api.get(`/posts/${identifier}`);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getById: async (postId) => {
    try {
      const response = await api.get(`/posts/${postId}`);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  create: async (postData) => {
    try {
      const response = await api.post('/posts', postData);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  createPost: async (postData) => {
    try {
      const response = await api.post('/posts', postData);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  update: async (postId, postData) => {
    try {
      const response = await api.put(`/posts/${postId}`, postData);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  updatePost: async (postId, postData) => {
    try {
      const response = await api.put(`/posts/${postId}`, postData);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  delete: async (postId) => {
    try {
      const response = await api.delete(`/posts/${postId}`);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  deletePost: async (postId) => {
    try {
      const response = await api.delete(`/posts/${postId}`);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getMyPosts: async (params = {}) => {
    try {
      const response = await api.get('/posts/user/my-posts', { params });
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getUserPosts: async (params = {}) => {
    try {
      const response = await api.get('/posts/user/my-posts', { params });
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getTrendingPosts: async (params = {}) => {
    try {
      const response = await api.get('/posts/trending', { params });
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  togglePublish: async (postId) => {
    try {
      const response = await api.patch(`/posts/${postId}/publish`);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getPostStats: async (postId) => {
    try {
      const response = await api.get(`/posts/${postId}/stats`);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },
};

// Comments API endpoints
export const commentsAPI = {
  getComments: async (postId, params = {}) => {
    try {
      const response = await api.get(`/comments/post/${postId}`, { params });
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  createComment: async (postId, commentData) => {
    try {
      const response = await api.post(`/comments/post/${postId}`, commentData);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  updateComment: async (commentId, commentData) => {
    try {
      const response = await api.put(`/comments/${commentId}`, commentData);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  deleteComment: async (commentId) => {
    try {
      const response = await api.delete(`/comments/${commentId}`);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getUserComments: async (params = {}) => {
    try {
      const response = await api.get('/comments/user/my-comments', { params });
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getRecentComments: async (params = {}) => {
    try {
      const response = await api.get('/comments/recent', { params });
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },
};

// Likes API endpoints
export const likesAPI = {
  toggleLike: async (postId) => {
    try {
      const response = await api.post(`/likes/post/${postId}/toggle`);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getLikeCount: async (postId) => {
    try {
      const response = await api.get(`/likes/post/${postId}/count`);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  checkUserLike: async (postId) => {
    try {
      const response = await api.get(`/likes/post/${postId}/check`);
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getPostLikes: async (postId, params = {}) => {
    try {
      const response = await api.get(`/likes/post/${postId}/users`, { params });
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getUserLikedPosts: async (params = {}) => {
    try {
      const response = await api.get('/likes/user/liked-posts', { params });
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getUserLikeStats: async () => {
    try {
      const response = await api.get('/likes/user/stats');
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },
};

// Upload API endpoints
export const uploadAPI = {
  uploadImage: async (file) => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      
      const response = await api.post('/uploads/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  uploadImages: async (files) => {
    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('images', file);
      });
      
      const response = await api.post('/uploads/images', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  deleteImage: async (imageUrl) => {
    try {
      const response = await api.delete('/uploads/image', { data: { imageUrl } });
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  getUploadConfig: async () => {
    try {
      const response = await api.get('/uploads/config');
      return handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },
};

export default api; 
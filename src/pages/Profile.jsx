import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { authAPI, postsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const Profile = () => {
  const { userId } = useParams();
  const { user: currentUser, isAuthenticated } = useAuth();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('posts');

  const isOwnProfile = isAuthenticated && currentUser && (!userId || userId === currentUser.id.toString());

  useEffect(() => {
    fetchProfileData();
  }, [userId]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      
      let profileUser;
      if (isOwnProfile) {
        profileUser = currentUser;
      } else if (userId) {
        const response = await authAPI.getUserById(userId);
        profileUser = response.data.user;
      } else {
        profileUser = currentUser;
      }

      setUser(profileUser);

      // Fetch user's posts
      const postsResponse = await postsAPI.getPosts({ 
        author: profileUser.id, 
        published: !isOwnProfile 
      });
      setPosts(postsResponse.data.posts);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">User not found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Profile Header */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center space-x-6">
            <img
              src={user.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=3b82f6&color=fff&size=120`}
              alt={user.name}
              className="w-24 h-24 rounded-full"
            />
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{user.name}</h1>
              {user.bio && (
                <p className="text-gray-600 mt-2 max-w-2xl">{user.bio}</p>
              )}
              <div className="flex items-center mt-4 text-sm text-gray-500">
                <span>📅 Joined {formatDate(user.created_at)}</span>
                <span className="mx-3">•</span>
                <span>📝 {posts.length} posts</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('posts')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'posts'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Posts ({posts.length})
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'about'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              About
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'posts' && (
          <div>
            {posts.length > 0 ? (
              <div className="space-y-6">
                {posts.map((post) => (
                  <article key={post.id} className="bg-white rounded-lg border p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start space-x-4">
                      {post.featured_image && (
                        <img
                          src={post.featured_image}
                          alt={post.title}
                          className="w-24 h-24 object-cover rounded-lg"
                        />
                      )}
                      <div className="flex-1">
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">
                          <a 
                            href={`/post/${post.slug || post.id}`}
                            className="hover:text-primary-600 transition-colors"
                          >
                            {post.title}
                          </a>
                        </h2>
                        {post.excerpt && (
                          <p className="text-gray-600 mb-3">{post.excerpt}</p>
                        )}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-sm text-gray-500">
                            <span>{formatDate(post.created_at)}</span>
                            {post.tags && post.tags.length > 0 && (
                              <>
                                <span className="mx-2">•</span>
                                <span>{post.tags.slice(0, 2).join(', ')}</span>
                              </>
                            )}
                          </div>
                          <div className="flex items-center text-sm text-gray-500">
                            <span>👁️ {post.views || 0}</span>
                            <span className="mx-3">❤️ {parseInt(post.likes_count) || 0}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📝</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {isOwnProfile ? "You haven't written any posts yet" : "No posts yet"}
                </h3>
                <p className="text-gray-600 mb-6">
                  {isOwnProfile 
                    ? "Start sharing your thoughts and ideas with the world."
                    : "Check back later for new content."
                  }
                </p>
                {isOwnProfile && (
                  <a href="/dashboard/posts/new" className="btn-primary">
                    Write Your First Post
                  </a>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'about' && (
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">About {user.name}</h3>
            {user.bio ? (
              <div>
                <p className="text-gray-700 leading-relaxed mb-6">{user.bio}</p>
              </div>
            ) : (
              <p className="text-gray-500">
                {isOwnProfile 
                  ? "Add a bio to tell people more about yourself."
                  : "This user hasn't added a bio yet."
                }
              </p>
            )}
            
            <div className="border-t border-gray-200 pt-6">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Member since</dt>
                  <dd className="text-sm text-gray-900">{formatDate(user.created_at)}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Total posts</dt>
                  <dd className="text-sm text-gray-900">{posts.length}</dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile; 
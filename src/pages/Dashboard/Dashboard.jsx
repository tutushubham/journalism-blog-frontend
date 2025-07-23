import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postsAPI, commentsAPI, likesAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    posts: 0,
    views: 0,
    likes: 0,
    comments: 0,
  });
  const [recentPosts, setRecentPosts] = useState([]);
  const [recentComments, setRecentComments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch user posts
      const postsResponse = await postsAPI.getUserPosts({ limit: 5 });
      const posts = postsResponse.data.posts;
      setRecentPosts(posts);

      // Calculate stats
      const totalPosts = postsResponse.data.pagination.total;
      const totalViews = posts.reduce((sum, post) => sum + (post.views || 0), 0);
      const totalLikes = posts.reduce((sum, post) => sum + (parseInt(post.likes_count) || 0), 0);

      // Fetch recent comments on user's posts
      const commentsResponse = await commentsAPI.getUserComments({ limit: 5 });
      const comments = commentsResponse.data.comments;
      setRecentComments(comments);

      setStats({
        posts: totalPosts,
        views: totalViews,
        likes: totalLikes,
        comments: comments.length,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {getGreeting()}, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-2">
            Here's what's happening with your blog today.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Link
            to="/dashboard/posts/new"
            className="bg-primary-600 text-white p-6 rounded-lg hover:bg-primary-700 transition-colors text-center"
          >
            <div className="text-2xl mb-2">✍️</div>
            <div className="font-medium">Write New Post</div>
          </Link>
          <Link
            to="/dashboard/posts"
            className="bg-white p-6 rounded-lg border hover:shadow-md transition-shadow text-center"
          >
            <div className="text-2xl mb-2">📄</div>
            <div className="font-medium">Manage Posts</div>
          </Link>
          <Link
            to="/dashboard/profile"
            className="bg-white p-6 rounded-lg border hover:shadow-md transition-shadow text-center"
          >
            <div className="text-2xl mb-2">👤</div>
            <div className="font-medium">Edit Profile</div>
          </Link>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white p-6 rounded-lg border hover:shadow-md transition-shadow text-center"
          >
            <div className="text-2xl mb-2">👁️</div>
            <div className="font-medium">View Blog</div>
          </a>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg border">
            <div className="flex items-center">
              <div className="text-3xl text-blue-600">📝</div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{stats.posts}</p>
                <p className="text-gray-600">Published Posts</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border">
            <div className="flex items-center">
              <div className="text-3xl text-green-600">👁️</div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{stats.views.toLocaleString()}</p>
                <p className="text-gray-600">Total Views</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border">
            <div className="flex items-center">
              <div className="text-3xl text-red-600">❤️</div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{stats.likes}</p>
                <p className="text-gray-600">Total Likes</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border">
            <div className="flex items-center">
              <div className="text-3xl text-purple-600">💬</div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900">{stats.comments}</p>
                <p className="text-gray-600">Comments</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Posts */}
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Recent Posts</h2>
              <Link
                to="/dashboard/posts"
                className="text-primary-600 hover:text-primary-800 text-sm font-medium"
              >
                View all →
              </Link>
            </div>

            <div className="space-y-4">
              {recentPosts.length > 0 ? (
                recentPosts.map((post) => (
                  <div key={post.id} className="flex items-start space-x-4 p-4 hover:bg-gray-50 rounded-lg">
                    {post.featured_image && (
                      <img
                        src={post.featured_image}
                        alt={post.title}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">
                        <Link 
                          to={`/post/${post.slug || post.id}`}
                          className="hover:text-primary-600"
                        >
                          {post.title}
                        </Link>
                      </h3>
                      <div className="flex items-center text-sm text-gray-500 mt-1">
                        <span className={`inline-block w-2 h-2 rounded-full mr-2 ${
                          post.is_published ? 'bg-green-500' : 'bg-yellow-500'
                        }`}></span>
                        <span>{post.is_published ? 'Published' : 'Draft'}</span>
                        <span className="mx-2">•</span>
                        <span>{formatDate(post.created_at)}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500 mt-1">
                        <span>👁️ {post.views || 0}</span>
                        <span className="mx-2">❤️ {parseInt(post.likes_count) || 0}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">No posts yet</p>
                  <Link
                    to="/dashboard/posts/new"
                    className="btn-primary"
                  >
                    Write your first post
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Recent Comments */}
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Recent Comments</h2>
              <Link
                to="/dashboard/comments"
                className="text-primary-600 hover:text-primary-800 text-sm font-medium"
              >
                View all →
              </Link>
            </div>

            <div className="space-y-4">
              {recentComments.length > 0 ? (
                recentComments.map((comment) => (
                  <div key={comment.id} className="p-4 hover:bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <img
                          src={comment.author_avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.author_name || 'User')}&background=3b82f6&color=fff`}
                          alt={comment.author_name}
                          className="w-8 h-8 rounded-full mr-3"
                        />
                        <span className="font-medium text-gray-900">{comment.author_name}</span>
                      </div>
                      <span className="text-sm text-gray-500">{formatDate(comment.created_at)}</span>
                    </div>
                    <p className="text-gray-700 text-sm mb-2">{comment.content}</p>
                    <p className="text-xs text-gray-500">
                      On: <Link to={`/post/${comment.post_slug || comment.post_id}`} className="text-primary-600 hover:underline">
                        {comment.post_title}
                      </Link>
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No comments yet</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tips Section */}
        <div className="mt-8 bg-primary-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">💡 Writing Tips</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-sm">
              <h4 className="font-medium text-gray-900 mb-1">Engage Your Readers</h4>
              <p className="text-gray-600">Start with a compelling hook and maintain reader interest throughout your article.</p>
            </div>
            <div className="text-sm">
              <h4 className="font-medium text-gray-900 mb-1">Use Visual Elements</h4>
              <p className="text-gray-600">Include images, quotes, and formatting to break up text and enhance readability.</p>
            </div>
            <div className="text-sm">
              <h4 className="font-medium text-gray-900 mb-1">Be Consistent</h4>
              <p className="text-gray-600">Regular posting schedule helps build audience and improves engagement.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 
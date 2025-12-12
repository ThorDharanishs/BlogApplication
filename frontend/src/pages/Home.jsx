import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { postsAPI } from '../services/api';
import './Home.css';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const { user, logout } = useAuth();

  useEffect(() => {
    loadPosts();
  }, [page]);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const data = await postsAPI.getAll(page, 10);
      setPosts(data);
    } catch (error) {
      console.error('Failed to load posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="home-container">
      <nav className="navbar">
        <h1>Blog Website</h1>
        <div className="nav-links">
          {user && (
            <>
              <span>Welcome, {user.name}!</span>
              <Link to="/post/new" className="btn-primary">
                Create Post
              </Link>
              <button onClick={logout} className="btn-secondary">
                Logout
              </button>
            </>
          )}
          {!user && (
            <>
              <Link to="/login" className="btn-secondary">
                Login
              </Link>
              <Link to="/signup" className="btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </nav>

      <div className="posts-container">
        <h2>All Posts</h2>
        {loading ? (
          <div className="loading">Loading posts...</div>
        ) : posts.length === 0 ? (
          <div className="no-posts">No posts found. Be the first to create one!</div>
        ) : (
          <div className="posts-list">
            {posts.map((post) => (
              <div key={post._id} className="post-card">
                <Link to={`/post/${post._id}`} className="post-link">
                  <h3>{post.title}</h3>
                  <p className="post-preview">
                    {post.body.length > 150
                      ? `${post.body.substring(0, 150)}...`
                      : post.body}
                  </p>
                  <div className="post-meta">
                    <span>By {post.author?.name || 'Unknown'}</span>
                    <span>{formatDate(post.createdAt)}</span>
                  </div>
                  {post.tags && post.tags.length > 0 && (
                    <div className="tags">
                      {post.tags.map((tag, idx) => (
                        <span key={idx} className="tag">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              </div>
            ))}
          </div>
        )}

        <div className="pagination">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="page-btn"
          >
            Previous
          </button>
          <span>Page {page}</span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={posts.length < 10}
            className="page-btn"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;


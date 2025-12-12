import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { postsAPI } from '../services/api';
import './Post.css';

const Post = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const isNewPost = location.pathname === '/post/new' || id === 'new';

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(isNewPost);
  const [isDeleting, setIsDeleting] = useState(false);

  // Ensure isEditing is true for new posts
  useEffect(() => {
    if (isNewPost) {
      setIsEditing(true);
      setLoading(false);
    }
  }, [isNewPost]);

  const [formData, setFormData] = useState({
    title: '',
    body: '',
    tags: '',
  });

  useEffect(() => {
    if (!isNewPost && id && id !== 'new') {
      setLoading(true);
      loadPost();
    } else if (isNewPost) {
      setLoading(false);
      setIsEditing(true);
    }
  }, [id, isNewPost]);

  useEffect(() => {
    if (isEditing && !isNewPost && post) {
      const authorId = typeof post.author === 'object' ? post.author._id : post.author;
      if (!user || authorId !== user._id) {
        setIsEditing(false);
        if (!user) {
          navigate('/login');
        } else {
          setError('You are not authorized to edit this post');
        }
      }
    }
  }, [isEditing, user, post, isNewPost, navigate]);

  const loadPost = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await postsAPI.getById(id);
      if (data) {
        setPost(data);
        setFormData({
          title: data.title,
          body: data.body,
          tags: data.tags ? data.tags.join(', ') : '',
        });
        setIsEditing(false);
      } else {
        setError('Post not found');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load post';
      setError(errorMessage);
      console.error('Error loading post:', error);
      if (error.response?.status === 404) {
        setError('Post not found');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isNewPost && !user) {
      navigate('/login');
      return;
    }

    const tagsArray = formData.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    try {
      setSubmitting(true);
      if (isNewPost) {
        const result = await postsAPI.create(formData.title, formData.body, tagsArray);
        if (result && result.post && result.post._id) {
          // Clear form and navigate to the new post
          setFormData({ title: '', body: '', tags: '' });
          navigate(`/post/${result.post._id}`, { replace: true });
        } else {
          setError('Post created but failed to get post ID');
          setSubmitting(false);
        }
      } else {
        await postsAPI.update(id, formData.title, formData.body, tagsArray);
        setSubmitting(false);
        setIsEditing(false);
        await loadPost();
      }
    } catch (error) {
      setSubmitting(false);
      if (error.response?.status === 401) {
        navigate('/login');
      } else {
        setError(error.response?.data?.message || error.message || 'Failed to save post');
        console.error('Error saving post:', error);
      }
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      setIsDeleting(true);
      await postsAPI.delete(id);
      navigate('/');
    } catch (error) {
      if (error.response?.status === 401) {
        navigate('/login');
      } else {
        setError(error.response?.data?.message || 'Failed to delete post');
        setIsDeleting(false);
      }
    }
  };

  const isAuthor = post && user && (
    (post.author._id === user._id) || 
    (post.author === user._id) || 
    (typeof post.author === 'object' && post.author._id === user._id) ||
    (typeof post.author === 'string' && post.author === user._id)
  );

  // Show form immediately for new posts, or if editing
  // Always show form for new posts
  if (isNewPost) {
    return (
      <div className="post-container">
        <nav className="navbar">
          <Link to="/" className="nav-link">
            ← Back to Home
          </Link>
        </nav>
        <div className="post-form-container">
          <h2>Create New Post</h2>
          <form onSubmit={handleSubmit} className="post-form">
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                placeholder="Enter post title"
              />
            </div>
            <div className="form-group">
              <label>Content</label>
              <textarea
                name="body"
                value={formData.body}
                onChange={handleInputChange}
                required
                rows="15"
                placeholder="Write your post content here..."
              />
            </div>
            <div className="form-group">
              <label>Tags (comma-separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleInputChange}
                placeholder="e.g., react, javascript, web"
              />
            </div>
            {error && <div className="error-message">{error}</div>}
            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Post'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Show edit form if editing existing post
  if (isEditing) {
    return (
      <div className="post-container">
        <nav className="navbar">
          <Link to="/" className="nav-link">
            ← Back to Home
          </Link>
        </nav>
        <div className="post-form-container">
          <h2>Edit Post</h2>
          <form onSubmit={handleSubmit} className="post-form">
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                placeholder="Enter post title"
              />
            </div>
            <div className="form-group">
              <label>Content</label>
              <textarea
                name="body"
                value={formData.body}
                onChange={handleInputChange}
                required
                rows="15"
                placeholder="Write your post content here..."
              />
            </div>
            <div className="form-group">
              <label>Tags (comma-separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleInputChange}
                placeholder="e.g., react, javascript, web"
              />
            </div>
            {error && <div className="error-message">{error}</div>}
            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Updating...' : 'Update Post'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  loadPost();
                }}
                className="btn-secondary"
                disabled={submitting}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="post-container">
      <nav className="navbar">
        <Link to="/" className="nav-link">
          ← Back to Home
        </Link>
        {isAuthor && (
          <div className="post-actions">
            <button onClick={() => setIsEditing(true)} className="btn-primary">
              Edit
            </button>
            <button onClick={handleDelete} disabled={isDeleting} className="btn-danger">
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        )}
      </nav>

      {error && <div className="error-message">{error}</div>}

      {loading && (
        <div className="loading">Loading post...</div>
      )}

      {!loading && !post && !error && (
        <div className="loading">Post not found</div>
      )}

      {!loading && post && (
        <div className="post-content">
          <h1>{post.title}</h1>
          <div className="post-meta">
            <span>By {typeof post.author === 'object' && post.author ? post.author.name : 'Unknown'}</span>
            <span>{new Date(post.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}</span>
            {post.updatedAt && (
              <span className="updated">Updated: {new Date(post.updatedAt).toLocaleDateString()}</span>
            )}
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
          <div className="post-body">{post.body}</div>
        </div>
      )}
    </div>
  );
};

export default Post;


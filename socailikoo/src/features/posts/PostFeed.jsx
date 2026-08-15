import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../../services/axiosInstance';

const REACTION_ICONS = {
  like: { label: 'Like', icon: '👍', color: 'text-primary' },
  love: { label: 'Love', icon: '❤️', color: 'text-danger' },
  haha: { label: 'Haha', icon: '😂', color: 'text-warning' },
  wow: { label: 'Wow', icon: '😮', color: 'text-warning' },
  sad: { label: 'Sad', icon: '😢', color: 'text-warning' },
  angry: { label: 'Angry', icon: '😡', color: 'text-danger' },
};

const PostFeed = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openCommentId, setOpenCommentId] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});
  const [activeReactionMenu, setActiveReactionMenu] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchPosts = async () => {
    try {
      const res = await axiosInstance.get('/posts');
      setPosts(res.data);
    } catch (err) {
      alert('Error fetching posts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

 
  const handleReaction = async (postId, reactionType) => {
    const targetPost = posts.find((p) => p.id === postId);
    if (!targetPost) return;

    const currentReactions = { ...(targetPost.reactions || {}) };

    
    if (currentReactions[user.id] === reactionType) {
      delete currentReactions[user.id];
    } else {
      currentReactions[user.id] = reactionType;
    }

    try {
      await axiosInstance.patch(`/posts/${postId}`, {
        reactions: currentReactions,
      });

      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, reactions: currentReactions } : p))
      );
      setActiveReactionMenu(null);
    } catch (err) {
      alert('Failed to update reaction.');
    }
  };

  
  const handleAddComment = async (postId, e) => {
    e.preventDefault();
    const commentText = (commentInputs[postId] || '').trim();
    if (!commentText) return;

    const targetPost = posts.find((p) => p.id === postId);
    if (!targetPost) return;

    const newComment = {
      id: Date.now(),
      userId: user.id,
      userName: user.name || user.email,
      userAvatar: user.avatar || '',
      text: commentText,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedComments = [...(targetPost.comments || []), newComment];

    try {
      await axiosInstance.patch(`/posts/${postId}`, {
        comments: updatedComments,
      });

      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, comments: updatedComments } : p))
      );
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) {
      alert('Failed to add comment.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await axiosInstance.delete(`/posts/${id}`);
        setPosts((prevPosts) => prevPosts.filter((post) => post.id !== id));
      } catch (err) {
        alert('Failed to delete the post.');
      }
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  return (
    <div className="container py-4 position-relative">
      <div className="text-center mb-4">
        <h2 className="fw-bold">Community Feed</h2>
      </div>

      {posts.length === 0 ? (
        <div className="text-center text-muted py-5">No posts available yet. Be the first to create one!</div>
      ) : (
        <div className="row g-4">
          {posts.map((post) => {
            const isOwner = Number(user.id) === Number(post.userId);
            const userReaction = post.reactions?.[user.id];
            const reactionCount = Object.keys(post.reactions || {}).length;
            const commentsList = post.comments || [];
            const isCommentsOpen = openCommentId === post.id;

            return (
              <div className="col-md-6 col-lg-6 mx-auto" key={post.id}>
                <div className="card shadow-sm border-0 rounded-3 mb-3">
                  {post.image && (
                    <img
                      src={post.image}
                      className="card-img-top"
                      alt={post.title}
                      style={{ maxHeight: '350px', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://placehold.co/600x400?text=Image+Not+Found';
                      }}
                    />
                  )}

                  <div className="card-body">
                    <h5 className="card-title fw-bold">{post.title}</h5>
                    <p className="card-text text-muted">{post.description}</p>

                    <div className="d-flex justify-content-between text-muted small py-2 border-bottom">
                      <span>
                        {reactionCount > 0 && (
                          <>
                            <span className="me-1">👍❤️</span>
                            {reactionCount} {reactionCount === 1 ? 'Reaction' : 'Reactions'}
                          </>
                        )}
                      </span>
                      <span>{commentsList.length} Comments</span>
                    </div>

                    <div className="d-flex justify-content-between align-items-center pt-2 position-relative">
                      <div className="position-relative">
                        <button
                          type="button"
                          className="btn btn-light btn-sm fw-semibold d-flex align-items-center gap-1"
                          onClick={() =>
                            setActiveReactionMenu(activeReactionMenu === post.id ? null : post.id)
                          }
                        >
                          {userReaction ? (
                            <>
                              <span>{REACTION_ICONS[userReaction].icon}</span>
                              <span className={REACTION_ICONS[userReaction].color}>
                                {REACTION_ICONS[userReaction].label}
                              </span>
                            </>
                          ) : (
                            <>
                              <i className="bi bi-hand-thumbs-up"></i>
                              <span>Like</span>
                            </>
                          )}
                        </button>

                        {activeReactionMenu === post.id && (
                          <div
                            className="position-absolute bg-white shadow-lg rounded-pill p-2 d-flex gap-2 border"
                            style={{ bottom: '110%', left: '0', zIndex: 100 }}
                          >
                            {Object.entries(REACTION_ICONS).map(([key, item]) => (
                              <button
                                key={key}
                                type="button"
                                className="btn btn-link p-0 fs-4 text-decoration-none"
                                style={{ transition: 'transform 0.1s' }}
                                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.3)')}
                                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                                onClick={() => handleReaction(post.id, key)}
                              >
                                {item.icon}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        className="btn btn-light btn-sm text-secondary fw-semibold d-flex align-items-center gap-1"
                        onClick={() => setOpenCommentId(isCommentsOpen ? null : post.id)}
                      >
                        <i className="bi bi-chat-text"></i>
                        <span>Comment</span>
                      </button>

                      {isOwner && (
                        <div className="d-flex gap-1">
                          <Link to={`/edit-post/${post.id}`} className="btn btn-outline-secondary btn-sm">
                            <i className="bi bi-pencil"></i>
                          </Link>
                          <button
                            onClick={() => handleDelete(post.id)}
                            className="btn btn-outline-danger btn-sm"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      )}
                    </div>

                    {isCommentsOpen && (
                      <div className="mt-3 pt-3 border-top">
                        <form
                          onSubmit={(e) => handleAddComment(post.id, e)}
                          className="d-flex gap-2 mb-3"
                        >
                          <input
                            type="text"
                            placeholder="Write a comment..."
                            className="form-control form-control-sm rounded-pill"
                            value={commentInputs[post.id] || ''}
                            onChange={(e) =>
                              setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                            }
                          />
                          <button type="submit" className="btn btn-primary btn-sm rounded-pill px-3">
                            <i className="bi bi-send-fill"></i>
                          </button>
                        </form>

                        <div className="d-flex flex-column gap-2">
                          {commentsList.length === 0 ? (
                            <div className="text-muted small text-center py-2">
                              No comments yet. Write the first comment!
                            </div>
                          ) : (
                            commentsList.map((comment) => (
                              <div key={comment.id} className="d-flex gap-2 align-items-start">
                                {comment.userAvatar ? (
                                  <img
                                    src={comment.userAvatar}
                                    alt={comment.userName}
                                    className="rounded-circle"
                                    style={{ width: '32px', height: '32px', objectFit: 'cover' }}
                                  />
                                ) : (
                                  <i className="bi bi-person-circle fs-4 text-secondary"></i>
                                )}
                                <div className="bg-light p-2 rounded-3 flex-grow-1">
                                  <div className="d-flex justify-content-between align-items-center">
                                    <span className="fw-bold small">{comment.userName}</span>
                                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                                      {comment.createdAt}
                                    </span>
                                  </div>
                                  <div className="small text-dark mt-1">{comment.text}</div>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Link
        to="/add-post"
        title="Add New Post"
        className="btn btn-primary rounded-circle shadow-lg position-fixed d-flex align-items-center justify-content-center"
        style={{
          bottom: '30px',
          right: '30px',
          width: '60px',
          height: '60px',
          zIndex: 1050,
        }}
      >
        <i className="bi bi-plus-lg fs-2 text-white"></i>
      </Link>
    </div>
  );
};

export default PostFeed;
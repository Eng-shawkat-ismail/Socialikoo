import React from 'react';
import { useFormik } from 'formik';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../services/axiosInstance';

const AddPost = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const formik = useFormik({
    initialValues: {
      title: '',
      description: '',
      image: '',
    },
    validate: (values) => {
      const errors = {};
      if (!values.title) errors.title = 'Title is required';
      if (!values.description) errors.description = 'Description is required';
      if (!values.image) errors.image = 'Image URL is required';
      return errors;
    },
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const payload = {
          ...values,
          userId: user.id,
          authorName: user.name || user.email,
          authorAvatar: user.avatar || '',
          reactions: {}, // { userId: reactionType }
          comments: [],  // [{ id, userId, userName, userAvatar, text, createdAt }]
          createdAt: new Date().toISOString(),
        };
        await axiosInstance.post('/posts', payload);
        navigate('/home');
      } catch (err) {
        alert('Failed to create post. Try again.');
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm p-4">
            <h3 className="fw-bold mb-3">Create New Post</h3>
            <form onSubmit={formik.handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  name="title"
                  className={`form-control ${formik.touched.title && formik.errors.title ? 'is-invalid' : ''}`}
                  {...formik.getFieldProps('title')}
                />
                {formik.touched.title && formik.errors.title && (
                  <div className="invalid-feedback">{formik.errors.title}</div>
                )}
              </div>

              <div className="mb-3">
                <label className="form-label">Image URL</label>
                <input
                  type="url"
                  name="image"
                  placeholder="https://example.com/image.jpg"
                  className={`form-control ${formik.touched.image && formik.errors.image ? 'is-invalid' : ''}`}
                  {...formik.getFieldProps('image')}
                />
                {formik.touched.image && formik.errors.image && (
                  <div className="invalid-feedback">{formik.errors.image}</div>
                )}
              </div>

              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea
                  rows="4"
                  name="description"
                  className={`form-control ${formik.touched.description && formik.errors.description ? 'is-invalid' : ''}`}
                  {...formik.getFieldProps('description')}
                />
                {formik.touched.description && formik.errors.description && (
                  <div className="invalid-feedback">{formik.errors.description}</div>
                )}
              </div>

              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary" disabled={formik.isSubmitting}>
                  {formik.isSubmitting ? 'Publishing...' : 'Publish Post'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => navigate('/home')}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddPost;
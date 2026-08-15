import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import axiosInstance from '../../services/axiosInstance';

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const formik = useFormik({
    initialValues: {
      title: '',
      description: '',
      image: '',
      userId: null,
    },
    enableReinitialize: true,
    validate: (values) => {
      const errors = {};
      if (!values.title) errors.title = 'Title is required';
      if (!values.description) errors.description = 'Description is required';
      if (!values.image) errors.image = 'Image URL is required';
      return errors;
    },
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await axiosInstance.put(`/posts/${id}`, values);
        navigate('/home');
      } catch (err) {
        alert('Failed to update post.');
      } finally {
        setSubmitting(false);
      }
    },
  });

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await axiosInstance.get(`/posts/${id}`);
        if (Number(res.data.userId) !== Number(user.id)) {
          alert('Unauthorized access: You cannot edit this post.');
          navigate('/home');
          return;
        }
        formik.setValues({
          title: res.data.title,
          description: res.data.description,
          image: res.data.image,
          userId: res.data.userId,
        });
      } catch (err) {
        alert('Failed to load post data.');
        navigate('/home');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm p-4">
            <h3 className="fw-bold mb-3">Edit Post</h3>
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
                <button type="submit" className="btn btn-success" disabled={formik.isSubmitting}>
                  {formik.isSubmitting ? 'Updating...' : 'Save Changes'}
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

export default EditPost;

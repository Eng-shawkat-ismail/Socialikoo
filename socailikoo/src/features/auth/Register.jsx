import React, { useState } from 'react';
import { useFormik } from 'formik';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import axiosInstance from '../../services/axiosInstance';

const Register = () => {
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');
  const [uploading, setUploading] = useState(false);

  const CLOUD_NAME = 'lmoebd0q';       
  const UPLOAD_PRESET = 'yzpwltha'; 

  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      password: '',
      avatar: '', 
    },
    validate: (values) => {
      const errors = {};
      if (!values.name) {
        errors.name = 'Name is required';
      } else if (values.name.trim().length < 2) {
        errors.name = 'Name must be at least 2 characters';
      }

      if (!values.email) {
        errors.email = 'Email is required';
      } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i.test(values.email)) {
        errors.email = 'Invalid email address';
      }

      if (!values.password) {
        errors.password = 'Password is required';
      } else if (values.password.length < 6) {
        errors.password = 'Must be at least 6 characters';
      }

      return errors;
    },
    onSubmit: async (values, { setSubmitting }) => {
      try {
        setErrorMsg('');
        const res = await axiosInstance.post('/register', values);
        localStorage.setItem('token', res.data.accessToken);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        navigate('/home');
      } catch (err) {
        setErrorMsg(err.response?.data || 'Registration failed. Please try again.');
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleCloudinaryUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = new FormData();
    data.append('file', file);
    data.append('upload_preset', UPLOAD_PRESET);

    try {
      setUploading(true);
      const res = await axios.post(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        data
      );
      formik.setFieldValue('avatar', res.data.secure_url);
    } catch (err) {
      alert('Cloudinary upload failed. Check your Cloud Name & Preset.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow-sm p-4 border-0">
            <h3 className="text-center mb-4 fw-bold">Create Account</h3>
            {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}

            <form onSubmit={formik.handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. John Doe"
                  className={`form-control ${formik.touched.name && formik.errors.name ? 'is-invalid' : ''}`}
                  {...formik.getFieldProps('name')}
                />
                {formik.touched.name && formik.errors.name && (
                  <div className="invalid-feedback">{formik.errors.name}</div>
                )}
              </div>

              <div className="mb-3 p-3 bg-light rounded border">
                <label className="form-label fw-bold">Profile Picture</label>
                
                <div className="mb-2">
                  <label className="small text-muted mb-1 d-block">Option A: Upload from your device</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control form-control-sm"
                    onChange={handleCloudinaryUpload}
                    disabled={uploading}
                  />
                  {uploading && <small className="text-primary mt-1 d-block">Uploading to Cloudinary...</small>}
                </div>

                <div className="mt-2">
                  <label className="small text-muted mb-1 d-block">Option B: Or paste an Image URL</label>
                  <input
                    type="url"
                    name="avatar"
                    placeholder="https://example.com/avatar.jpg"
                    className="form-control form-control-sm"
                    {...formik.getFieldProps('avatar')}
                  />
                </div>

                {formik.values.avatar && (
                  <div className="mt-3 text-center">
                    <img
                      src={formik.values.avatar}
                      alt="Preview"
                      className="rounded-circle border"
                      style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://placehold.co/100x100?text=Invalid';
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="mb-3">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  className={`form-control ${formik.touched.email && formik.errors.email ? 'is-invalid' : ''}`}
                  {...formik.getFieldProps('email')}
                />
                {formik.touched.email && formik.errors.email && (
                  <div className="invalid-feedback">{formik.errors.email}</div>
                )}
              </div>

              <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  className={`form-control ${formik.touched.password && formik.errors.password ? 'is-invalid' : ''}`}
                  {...formik.getFieldProps('password')}
                />
                {formik.touched.password && formik.errors.password && (
                  <div className="invalid-feedback">{formik.errors.password}</div>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 py-2"
                disabled={formik.isSubmitting || uploading}
              >
                {formik.isSubmitting ? 'Registering...' : 'Register'}
              </button>
            </form>

            <p className="text-center mt-3 text-muted">
              Already have an account? <Link to="/login">Login here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
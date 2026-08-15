import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top px-3 shadow-sm border-bottom border-secondary border-opacity-25">
      <div className="container">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/home">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 512 512"
            width="32"
            height="32"
            className="d-inline-block align-text-top"
          >
            <defs>
              <linearGradient id="navBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0d6efd" />
                <stop offset="50%" stopColor="#6610f2" />
                <stop offset="100%" stopColor="#d63384" />
              </linearGradient>
            </defs>
            <rect width="512" height="512" rx="128" fill="url(#navBgGrad)" />
            <g stroke="#ffffff" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 350 160 C 270 120, 180 200, 256 256 C 332 312, 242 392, 162 352" fill="none" />
              <line x1="256" y1="256" x2="360" y2="340" />
              <line x1="256" y1="256" x2="152" y2="172" />
            </g>
            <circle cx="350" cy="160" r="26" fill="#ffffff" />
            <circle cx="256" cy="256" r="32" fill="#ffffff" />
            <circle cx="162" cy="352" r="26" fill="#ffffff" />
          </svg>
          <span className="fs-4 text-white">Socialikoo</span>
        </Link>

        <div className="ms-auto d-flex align-items-center">
          {token ? (
            <div className="dropdown">
              <button
                className="btn btn-outline-light dropdown-toggle d-flex align-items-center gap-2 px-3 py-1 rounded-pill"
                type="button"
                id="userDropdownMenu"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt="Avatar"
                    className="rounded-circle"
                    style={{ width: '28px', height: '28px', objectFit: 'cover' }}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://placehold.co/100x100?text=U';
                    }}
                  />
                ) : (
                  <i className="bi bi-person-circle fs-5 text-primary"></i>
                )}
                <span className="fw-semibold">{user.name || user.email || 'User'}</span>
              </button>

              <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0 mt-2" aria-labelledby="userDropdownMenu">
                <li className="px-3 py-2 border-bottom d-flex align-items-center gap-2">
                  {user.avatar && (
                    <img
                      src={user.avatar}
                      alt="Avatar"
                      className="rounded-circle"
                      style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                    />
                  )}
                  <div>
                    <div className="fw-bold text-dark">{user.name || 'User'}</div>
                    <div className="text-muted small">{user.email}</div>
                  </div>
                </li>
                <li>
                  <button className="dropdown-item text-danger d-flex align-items-center gap-2 py-2" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right"></i>
                    <span>Logout</span>
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <div className="d-flex gap-2">
              <Link to="/login" className="btn btn-outline-primary btn-sm px-3">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm px-3">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
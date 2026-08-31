import { Link, useLocation, useNavigate } from 'react-router';
import { useEffect, useState } from 'react';
import { getCurrentSession, logoutUser } from '../api/session';

export default function Menu() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const loadSession = async () => {
    setIsLoading(true);
    try {
      const session = await getCurrentSession();
      if (session.loggedIn) {
        setUser(session.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Failed to load session: ", error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }
  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    navigate('/login');
  }

  useEffect(() => {
    loadSession();
  }, [location.pathname]);

  if (isLoading) {
     return <nav className="navbar bg-dark" data-bs-theme="dark"></nav>
  }


  if (!user) {
    return (
      <nav className="navbar navbar-expand bg-dark" data-bs-theme="dark">
        <div className="container">
          <Link className="navbar-brand" to="/">Sport Court Booking</Link>
          <ul className="navbar-nav ms-auto">
            <li className="nav-item"><Link className="nav-link" to="/courts">Courts</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/login">Login</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/register">Register</Link></li>
          </ul>
        </div>
      </nav>
    )
  }
    return (
    <nav className="navbar navbar-expand bg-dark" data-bs-theme="dark">
      <div className="container">
        <Link className="navbar-brand" to="/">Sport Court Booking</Link>
        <ul className="navbar-nav ms-auto">
          <li className="nav-item"><Link className="nav-link" to="/courts">Courts</Link></li>
          <li className="nav-item"><Link className="nav-link" to="/bookings">Bookings</Link></li>

          {user.role === "owner" && (
            <li className="nav-item"><Link className="nav-link" to="/owner">My Facilities</Link></li>
          )}

          <li className="nav-item">
            <span className="navbar-text mx-2">{user.firstName}</span>
          </li>

          <li className="nav-item">
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Logout</button>
          </li>
        </ul>
      </div>
    </nav>
)}

// src/components/PrivateRoute.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';

const roleRouteMap = {
  customer: '/customer-dashboard',
  technician: '/technician-dashboard',
  admin: '/admin-dashboard',
};

const PrivateRoute = ({ children }) => {
  const location = useLocation();
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const access = localStorage.getItem('access');
        if (!access) {
          setIsAuthorized(false);
          setAuthChecked(true);
          return;
        }

        const res = await axios.get('http://127.0.0.1:8000/auth/users/me/', {
          headers: {
            Authorization: `Bearer ${access}`,
          },
        });

        const role = res.data.role;
        const allowedPath = roleRouteMap[role];

        if (location.pathname === allowedPath) {
          setIsAuthorized(true);
        } else {
          setIsAuthorized(false);
        }

      } catch (error) {
        setIsAuthorized(false);
      } finally {
        setAuthChecked(true);
      }
    };

    checkAuth();
  }, [location.pathname]);

  if (!authChecked) return <div>Loading...</div>;

  return isAuthorized ? children : <Navigate to="/auth" replace />;
};

export default PrivateRoute;

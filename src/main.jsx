import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from 'react-router-dom';
import './index.css';

import { Outlet } from 'react-router-dom';
import MovieModalProvider from './context/MovieModalContext';

import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import MyList from './pages/MyList';
import Profile from './pages/Profile';
import BrowsePage from './pages/BrowsePage';
import WatchPage from './pages/WatchPage';
import SubscriptionPage from './pages/SubscriptionPage';
import PaymentPage from './pages/PaymentPage';

const router = createBrowserRouter([
  {
    element: (
      <MovieModalProvider>
        <Outlet />
      </MovieModalProvider>
    ),
    children: [
      {
        path: '/',
        element: <Home />,
      },
      {
        path: '/series',
        element: <BrowsePage />,
      },
      {
        path: '/film',
        element: <BrowsePage />,
      },
      {
        path: '/genre/:genre',
        element: <BrowsePage />,
      },
      {
        path: '/watch/:id',
        element: <WatchPage />,
      },
      {
        path: '/langganan',
        element: <SubscriptionPage />,
      },
      {
        path: '/pembayaran',
        element: <PaymentPage />,
      },
      {
        path: '/login',
        element: <Login />,
      },
      {
        path: '/register',
        element: <Register />,
      },
      {
        path: '/daftar-saya',
        element: <MyList />,
      },
      {
        path: '/profile',
        element: <Profile />,
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);

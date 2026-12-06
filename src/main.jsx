import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from 'react-router-dom';
import './index.css';
import { store } from './store/store';
import { runDiagnostics } from './services/api';

import { Outlet } from 'react-router-dom';
import MovieModalProvider from './context/MovieModalContext';
import ScrollToTop from './components/common/ScrollToTop';
import ProtectedRoute from './components/routes/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import MyList from './pages/MyList';
import Profile from './pages/Profile';
import BrowsePage from './pages/BrowsePage';
import MoviesPage from './pages/MoviesPage';
import SeriesPage from './pages/SeriesPage';
import WatchPage from './pages/WatchPage';
import SubscriptionPage from './pages/SubscriptionPage';
import PaymentPage from './pages/PaymentPage';
import PaymentDetailPage from './pages/PaymentDetailPage';

const router = createBrowserRouter([
  {
    element: (
      <MovieModalProvider>
        <ScrollToTop />
        <Outlet />
      </MovieModalProvider>
    ),
    children: [
      {
        path: '/login',
        element: <Login />,
      },
      {
        path: '/register',
        element: <Register />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/',
            element: <Home />,
          },
          {
            path: '/series',
            element: <SeriesPage />,
          },
          {
            path: '/film',
            element: <MoviesPage />,
          },
          {
            path: '/movies',
            element: <Navigate to="/film" replace />,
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
            path: '/payment',
            element: <PaymentPage />,
          },
          {
            path: '/payment/detail/:transactionId',
            element: <PaymentDetailPage />,
          },
          {
            path: '/my-list',
            element: <Navigate to="/daftar-saya" replace />,
          },
          {
            path: '/subscription',
            element: <Navigate to="/langganan" replace />,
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
    ],
  },
]);

if (import.meta.env.DEV) {
  runDiagnostics();
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>,
);

import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import Button from '../common/Button';
import Input from '../common/Input';
import GoogleIcon from '../icons/GoogleIcon';
import { loginUser } from '../../store/authSlice';

const LoginForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { authLoading, authError } = useSelector((state) => state.auth);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const isSubmitting = loading || authLoading;

  const validateForm = () => {
    const newErrors = {};
    if (!username.trim()) {
      newErrors.username = 'Username wajib diisi';
    }

    if (!password) {
      newErrors.password = 'Kata sandi wajib diisi';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});

    try {
      await dispatch(loginUser({ email: username, password })).unwrap();
      const redirectTo = location.state?.from?.pathname || '/';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrors({
        username: err || 'Email atau password salah',
        password: err || 'Email atau password salah',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full flex-col gap-5 lg:gap-8"
      noValidate
    >
      <div className="flex flex-col gap-1">
        <Input
          id="username"
          label="Username"
          placeholder="Masukkan username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        {authError && !errors.username && (
          <span className="text-error-default pl-1 text-xs">{authError}</span>
        )}
        {errors.username && (
          <span className="text-error-default pl-1 text-xs">
            {errors.username}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          <Input
            id="password"
            label="Kata Sandi"
            type="password"
            placeholder="Masukkan kata sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {errors.password && (
            <span className="text-error-default pl-1 text-xs">
              {errors.password}
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between text-[10px] text-white lg:text-sm">
          <span className="text-text-light-secondary flex gap-1">
            Belum punya akun?
            <Link
              to="/register"
              className="font-medium text-white hover:underline"
            >
              Daftar
            </Link>
          </span>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              alert('Fitur Lupa Kata Sandi belum tersedia.');
            }}
            className="text-text-light-secondary font-medium transition-colors hover:text-white hover:underline"
          >
            Lupa kata sandi?
          </a>
        </div>
      </div>

      <div className="mt-2 flex flex-col items-center gap-2 lg:gap-3">
        <Button type="submit" variant="outline" isFullWidth disabled={isSubmitting}>
          {isSubmitting ? 'Memproses...' : 'Masuk'}
        </Button>

        <div className="text-text-light-secondary my-1 text-xs lg:text-sm">
          <span>Atau</span>
        </div>

        <Button
          type="button"
          variant="outline"
          isFullWidth
          onClick={() => alert('Login dengan Google sedang dialihkan...')}
          icon={GoogleIcon}
        >
          Masuk dengan Google
        </Button>
      </div>
    </form>
  );
};

export default LoginForm;

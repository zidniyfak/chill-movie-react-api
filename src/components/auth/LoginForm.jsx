import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import Button from '../common/Button';
import Input from '../common/Input';
import GoogleIcon from '../icons/GoogleIcon';
import { safeGetJSON, safeSetJSON } from '../../utils/storage';

const LoginForm = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    setTimeout(() => {
      // 1. Ambil daftar user dari localStorage
      const usersList = safeGetJSON('users_list', []) || [];

      // 2. Cari user yang cocok berdasarkan username (case-insensitive) dan password
      const foundUser = usersList.find(
        (u) =>
          (u.username || '').toLowerCase() === username.trim().toLowerCase() &&
          u.password === password,
      );

      if (foundUser) {
        // 3. Simpan data user yang cocok ke current_user
        safeSetJSON('current_user', foundUser);
        setLoading(false);
        navigate('/');
      } else {
        setLoading(false);
        setErrors({
          username: 'Username atau kata sandi salah',
          password: 'Username atau kata sandi salah',
        });
      }
    }, 800);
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
        <Button type="submit" variant="outline" isFullWidth disabled={loading}>
          {loading ? 'Memproses...' : 'Masuk'}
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

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import avatar from '../../assets/images/avatars/avatar-profile.png';
import logoIcon from '../../assets/images/brands/logo-icon.png';
import logoFull from '../../assets/images/brands/logo-full.png';

import {
  MdPerson,
  MdStar,
  MdExitToApp,
  MdExpandMore,
  MdExpandLess,
} from 'react-icons/md';

const NAV_LINKS = [
  { name: 'Series', path: '/series' },
  { name: 'Film', path: '/film' },
  { name: 'Daftar Saya', path: '/daftar-saya' },
];

const DROPDOWN_MENU = [
  { name: 'Profil Saya', path: '/profile', icon: MdPerson },
  { name: 'Ubah Premium', path: '/langganan', icon: MdStar },
];

const Navbar = () => {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('current_user');
    setIsExpanded(false);
    navigate('/login');
  };

  const closeAll = () => {
    setIsExpanded(false);
  };

  return (
    <nav className="flex items-center justify-between p-5 lg:px-20 lg:py-7">
      <div className="flex items-center gap-4 lg:gap-20">
        <Link to="/" className="navbar__brand" onClick={closeAll}>
          <picture>
            <source media="(min-width: 768px)" srcSet={logoFull} />
            <img
              src={logoIcon}
              alt="CHILL Logo"
              className="h-auto w-5 md:w-20 lg:w-25"
              aria-label="CHILL Logo"
            />
          </picture>
        </Link>

        {/* Nav */}
        <ul className="flex items-center gap-3 lg:gap-20">
          {NAV_LINKS.map((link) => (
            <li key={link.name}>
              <Link
                to={link.path}
                onClick={closeAll}
                className="text-text-light-secondary text-xs font-medium hover:text-white lg:text-lg"
              >
                {link.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center gap-2">
        <img
          src={avatar}
          alt="Profile"
          className="block w-5 rounded-full lg:w-10"
          aria-label="Profile"
        />

        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          aria-haspopup="true"
          className="focus:outline-none"
        >
          {isExpanded ? (
            <MdExpandLess className="h-auto w-4 cursor-pointer lg:w-7" />
          ) : (
            <MdExpandMore className="h-auto w-4 cursor-pointer lg:w-7" />
          )}
        </button>

        {/* Dropdown Profil */}
        {isExpanded && (
          <div className="bg-body-background border-outline-border absolute top-14 right-4 z-999 h-auto w-36 rounded-sm border lg:top-16 lg:right-20 lg:w-40">
            <ul className="list-none">
              {DROPDOWN_MENU.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.name}>
                    <Link
                      to={item.path}
                      onClick={closeAll}
                      className="hover:bg-outline-border hover:text-primary-200 flex items-center gap-2 px-3 py-2"
                    >
                      <Icon className="h-auto w-4 lg:w-6" />
                      <span className="text-2xs font-medium whitespace-nowrap lg:text-sm">
                        {item.name}
                      </span>
                    </Link>
                  </li>
                );
              })}
              <li className="border-outline-border/50 mt-1 border-t pt-1">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="hover:bg-outline-border flex w-full items-center gap-2 px-3 py-2 text-red-500 transition-colors"
                >
                  <MdExitToApp className="h-auto w-4 lg:w-6" />
                  <span className="text-2xs font-medium whitespace-nowrap lg:text-sm">
                    Keluar
                  </span>
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>

    </nav>
  );
};

export default Navbar;

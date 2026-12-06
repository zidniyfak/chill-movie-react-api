import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  MdPerson,
  MdStar,
  MdExitToApp,
  MdExpandMore,
  MdExpandLess,
} from 'react-icons/md';

import avatar from '../../assets/images/avatars/avatar-profile.png';
import logoIcon from '../../assets/images/brands/logo-icon.png';
import logoFull from '../../assets/images/brands/logo-full.png';

import { logoutUser } from '../../store/authSlice';
import { getCurrentUser } from '../../utils/watchlist';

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
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [isExpanded, setIsExpanded] = useState(false);
  const [prevPathname, setPrevPathname] = useState(location.pathname);
  const dropdownRef = useRef(null);

  if (prevPathname !== location.pathname) {
    setPrevPathname(location.pathname);
    setIsExpanded(false);
  }

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsExpanded(false);
      }
    };
    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isExpanded]);

  const handleLogout = () => {
    dispatch(logoutUser());
    setIsExpanded(false);
    navigate('/login');
  };

  const displayUser = user || getCurrentUser();
  const userName = displayUser?.username || 'User';
  const isSubscribed = Boolean(displayUser?.isSubscribed);
  const subscriptionPlan = displayUser?.subscriptionPlan || '';

  return (
    <nav className="bg-page-header-background/90 sticky top-0 z-40 flex items-center justify-between p-5 backdrop-blur-sm lg:px-20 lg:py-7">
      <div className="flex items-center gap-4 lg:gap-20">
        <Link to="/" className="navbar__brand shrink-0">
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

        {/* Nav Links - selalu tampil, scroll horizontal di mobile */}
        <ul className="scrollbar-none flex items-center gap-4 overflow-x-auto whitespace-nowrap px-1 md:gap-20">
          {NAV_LINKS.map((link) => (
            <li key={link.name} className="shrink-0">
              <Link
                to={link.path}
                className="text-text-light-secondary text-xs font-medium transition-colors hover:text-white md:text-lg"
              >
                {link.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative flex items-center gap-2" ref={dropdownRef}>
        <div className="hidden flex-col items-end sm:flex">
          {isSubscribed && (
            <span className="bg-primary-300 rounded-full px-2 py-0.5 text-[10px] font-bold text-white">
              {subscriptionPlan || 'Premium'}
            </span>
          )}
        </div>

        <img
          src={avatar}
          alt="Profile"
          className="block h-8 w-8 rounded-full object-cover lg:h-8 lg:w-8"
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
          <div className="bg-body-background border-outline-border absolute top-14 right-0 z-50 h-auto w-44 rounded-sm border shadow-xl sm:right-0 lg:top-16 lg:w-48">
            <div className="border-outline-border/50 border-b px-3 py-2 sm:hidden">
              <p className="text-xs font-bold">{userName}</p>
              {isSubscribed && (
                <span className="bg-primary-300 mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold text-white">
                  {subscriptionPlan || 'Premium'}
                </span>
              )}
            </div>
            <ul className="list-none">
              {DROPDOWN_MENU.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.name}>
                    <Link
                      to={item.path}
                      onClick={() => setIsExpanded(false)}
                      className="hover:bg-outline-border hover:text-primary-200 flex items-center gap-2 px-3 py-2.5"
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
                  className="hover:bg-outline-border flex w-full items-center gap-2 px-3 py-2.5 text-red-500 transition-colors"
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

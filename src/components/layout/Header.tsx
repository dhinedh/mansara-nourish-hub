import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, User, ShoppingCart, Menu, X, LayoutDashboard, Package, MapPin, Settings, LogIn, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/input';

import logo from '@/assets/logo.png';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'Products', path: '/products' },
  { name: 'Combos', path: '/combos' },
  { name: 'Offers', path: '/offers' },
  { name: 'New Arrivals', path: '/new-arrivals' },
  { name: 'Blog', path: '/blog' },
  { name: 'About', path: '/about' },
  { name: 'Contact', path: '/contact' },
];

const Header: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { getCartCount } = useCart();
  const { isAuthenticated, user, logout } = useAuth();

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setIsSearchOpen(false);
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out`}
      style={{
        background: isScrolled
          ? 'rgba(250, 248, 244, 0.92)' /* Creamy transparent */
          : 'rgba(250, 248, 244, 0.95)',
        backdropFilter: 'blur(12px)',
        boxShadow: isScrolled ? '0 4px 20px -5px rgba(0, 0, 0, 0.05)' : 'none',
        borderBottom: isScrolled ? '1px solid rgba(0, 0, 0, 0.05)' : 'none',
        padding: '0'
      }}
    >
      <div className="container mx-auto flex items-center justify-between">
        {/* Logo with hover animation */}
        <Link to="/" className="flex items-center gap-2 transform transition-transform duration-300 hover:scale-105 ml-2">
          <img
            src={logo}
            alt="Mansara Foods - Traditional Health Mix & Porridge Mixes"
            className="h-16 md:h-20 w-auto object-contain transition-all duration-300 hover:rotate-3"
            loading="eager"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link, index) => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-4 py-2 font-medium text-sm transition-all duration-300 relative group`}
              style={{
                color: isActive(link.path) ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
                animationDelay: `${index * 50}ms`
              }}
            >
              {link.name}

              {/* Animated underline */}
              <span
                className={`absolute bottom-0 left-4 right-4 h-0.5 rounded-full transition-all duration-300 ${isActive(link.path) ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                style={{ backgroundColor: 'hsl(var(--primary))' }}
              />

              {/* Hover background effect */}
              <span
                className="absolute inset-0 bg-black/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              />
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {isSearchOpen ? (
            <div className="flex items-center animate-in slide-in-from-right duration-300">
              <Input
                autoFocus
                placeholder="Search products..."
                className="h-9 w-[200px] mr-2 bg-white/50 border-gray-200 transition-all duration-300 focus:w-[250px]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
                onBlur={() => setTimeout(() => setIsSearchOpen(false), 200)}
              />
            </div>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Search products"
              className="hidden sm:flex text-foreground hover:bg-black/5 transition-all duration-300 hover:scale-110 hover:rotate-12 min-h-[48px] min-w-[48px]"
              onClick={() => setIsSearchOpen(true)}
            >
              <Search className="h-5 w-5" />
            </Button>
          )}

          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={isAuthenticated ? `Account (${user?.name || 'My Account'})` : 'Account menu'}
                className="text-foreground hover:bg-black/5 transition-all duration-300 hover:scale-110 min-h-[48px] min-w-[48px]"
              >
                <User className={`h-5 w-5 transition-all duration-300 ${isAuthenticated ? 'text-primary' : ''}`} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 z-[100]">
              <DropdownMenuLabel className="truncate font-medium">
                {isAuthenticated ? (user?.name || 'My Account') : 'Account Menu'}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => navigate('/account?tab=overview')} className="cursor-pointer">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                <span>Overview</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => navigate('/account?tab=orders')} className="cursor-pointer">
                <Package className="mr-2 h-4 w-4" />
                <span>Orders</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => navigate('/account?tab=addresses')} className="cursor-pointer">
                <MapPin className="mr-2 h-4 w-4" />
                <span>Addresses</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => navigate('/account?tab=settings')} className="cursor-pointer">
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {isAuthenticated ? (
                <DropdownMenuItem
                  onSelect={() => {
                    logout();
                    navigate('/');
                  }}
                  className="cursor-pointer text-red-600 focus:text-red-600"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onSelect={() => navigate('/login')} className="cursor-pointer font-medium text-primary">
                  <LogIn className="mr-2 h-4 w-4" />
                  <span>Sign In / Register</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <Link to="/cart">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Shopping cart${getCartCount() > 0 ? `, ${getCartCount()} items` : ''}`}
              className="relative text-foreground hover:bg-black/5 transition-all duration-300 hover:scale-110 min-h-[48px] min-w-[48px]"
            >
              <ShoppingCart className="h-5 w-5 transition-transform duration-300 hover:rotate-12" />
              {getCartCount() > 0 && (
                <span
                  className="absolute -top-1 -right-1 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-in zoom-in duration-300 shadow-sm"
                  style={{ backgroundColor: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }}
                >
                  {getCartCount()}
                </span>
              )}
            </Button>
          </Link>

          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            size="icon"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav"
            className="lg:hidden text-foreground hover:bg-black/5 transition-all duration-300 min-h-[48px] min-w-[48px]"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <div className="relative w-5 h-5">
              <Menu
                className={`h-5 w-5 absolute transition-all duration-300 ${isMobileMenuOpen ? 'rotate-90 opacity-0' : 'rotate-0 opacity-100'
                  }`}
              />
              <X
                className={`h-5 w-5 absolute transition-all duration-300 ${isMobileMenuOpen ? 'rotate-0 opacity-100' : '-rotate-90 opacity-0'
                  }`}
              />
            </div>
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        id="mobile-nav"
        className={`lg:hidden absolute top-full left-0 right-0 shadow-lg border-t overflow-hidden transition-all duration-500 ease-in-out ${isMobileMenuOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
          }`}
        style={{
          backgroundColor: 'rgba(250, 248, 244, 0.98)',
          borderTopColor: 'rgba(0, 0, 0, 0.05)'
        }}
      >
        <nav className="container py-4 flex flex-col gap-1">
          {navLinks.map((link, index) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`px-4 py-3 font-medium transition-all duration-300 rounded-lg transform hover:translate-x-2 ${isActive(link.path)
                ? 'text-primary bg-primary/5'
                : 'text-foreground/80 hover:text-foreground hover:bg-black/5'
                }`}
              style={{
                animationDelay: `${index * 50}ms`,
                animation: isMobileMenuOpen ? `slideInLeft 0.3s ease-out ${index * 50}ms both` : 'none'
              }}
            >
              {link.name}
            </Link>
          ))}
        </nav>
      </div>

      {/* Add keyframe animation */}
      <style>{`
        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        
        @keyframes bounceIn {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          50% {
            transform: scale(1.1);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </header>
  );
};

export default Header;
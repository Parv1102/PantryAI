import { Link } from "react-router-dom";
import { ChefHat, Bookmark, Sparkles, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-lg border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group" data-testid="logo-link">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ChefHat className="w-6 h-6 text-black" />
            </div>
            <span className="text-xl font-bold text-white">
              Smart<span className="gradient-text">Pantry</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            <Link
              to="/"
              className="px-4 py-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all"
              data-testid="home-nav-link"
            >
              Home
            </Link>
            <Link
              to="/generate"
              className="px-4 py-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all flex items-center gap-2"
              data-testid="generate-nav-link"
            >
              <Sparkles className="w-4 h-4" />
              Generate Recipe
            </Link>
            <Link
              to="/saved"
              className="px-4 py-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all flex items-center gap-2"
              data-testid="saved-nav-link"
            >
              <Bookmark className="w-4 h-4" />
              Saved
            </Link>
          </div>

          {/* CTA Button */}
          <Link
            to="/generate"
            className="hidden md:flex btn-primary text-sm"
            data-testid="generate-cta-button"
          >
            Start Cooking
          </Link>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-button"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-white/10 pt-4 space-y-2">
            <Link
              to="/"
              className="block px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/generate"
              className="block px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              Generate Recipe
            </Link>
            <Link
              to="/saved"
              className="block px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-lg"
              onClick={() => setMobileMenuOpen(false)}
            >
              Saved Recipes
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}

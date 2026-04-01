import { ChefHat, Github, Heart } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-black/50 border-t border-white/5 py-12 mt-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                <ChefHat className="w-6 h-6 text-black" />
              </div>
              <span className="text-xl font-bold text-white">
                Smart<span className="gradient-text">Pantry</span>
              </span>
            </div>
            <p className="text-gray-400 text-sm">
              Your AI-powered kitchen companion. Turn your ingredients into delicious recipes in seconds.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <div className="space-y-2">
              <Link to="/" className="block text-gray-400 hover:text-amber-400 text-sm transition-colors">
                Home
              </Link>
              <Link to="/generate" className="block text-gray-400 hover:text-amber-400 text-sm transition-colors">
                Generate Recipe
              </Link>
              <Link to="/saved" className="block text-gray-400 hover:text-amber-400 text-sm transition-colors">
                Saved Recipes
              </Link>
            </div>
          </div>

          {/* About */}
          <div>
            <h4 className="text-white font-semibold mb-4">About</h4>
            <p className="text-gray-400 text-sm mb-4">
              Built as a college project to demonstrate AI integration in web applications.
            </p>
            <a
              href="https://github.com/Parv1102/smartpantry-ai"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors"
            >
              <Github className="w-4 h-4" />
              View on GitHub
            </a>
          </div>
        </div>

        <div className="border-t border-white/5 mt-8 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            © 2024 SmartPantry AI. Made with <Heart className="w-4 h-4 inline text-red-500" /> for IT Project
          </p>
          <p className="text-gray-500 text-sm">
            Powered by OpenAI GPT-4
          </p>
        </div>
      </div>
    </footer>
  );
}

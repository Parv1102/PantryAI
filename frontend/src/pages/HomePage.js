import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import RecipeCard from "../components/RecipeCard";
import Footer from "../components/Footer";
import { Sparkles, ChefHat, Clock, Utensils, ArrowRight, Zap } from "lucide-react";

window.addEventListener("unhandledrejection", (event) => {
  console.error("Unhandled Promise:", event.reason);
});

const API = "http://127.0.0.1:8000/api";

export default function HomePage() {
  const [featuredRecipes, setFeaturedRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedRecipes();
  }, []);

  const fetchFeaturedRecipes = async () => {
    try {
      const response = await axios.get(`${API}/featured-recipes`);

      if (!response || !response.data) {
        throw new Error("Invalid response from server");
      }

      setFeaturedRecipes(response.data);

    } catch (error) {
      console.error("Error fetching featured recipes:", error);

      // prevent crash
      setFeaturedRecipes([]);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-b from-amber-500/20 via-orange-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-5xl mx-auto text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-400 text-sm mb-8 fade-in">
            <Sparkles className="w-4 h-4" />
            AI-Powered Recipe Generator
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight fade-in">
            Turn Your{" "}
            <span className="gradient-text">Ingredients</span>
            <br />
            Into Delicious Meals
          </h1>

          {/* Subtitle */}
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 fade-in">
            Enter what's in your pantry and let our AI chef create personalized recipes 
            just for you. No more food waste, no more boring meals!
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 fade-in">
            <Link
              to="/generate"
              className="btn-primary flex items-center gap-2 text-lg px-8 py-4"
              data-testid="hero-generate-button"
            >
              <ChefHat className="w-5 h-5" />
              Generate Recipe
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="#featured"
              className="btn-secondary flex items-center gap-2 text-lg px-8 py-4"
              data-testid="hero-explore-button"
            >
              Explore Recipes
            </a>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap items-center justify-center gap-8 mt-16 fade-in">
            <div className="text-center">
              <p className="text-3xl font-bold gradient-text">1000+</p>
              <p className="text-gray-500 text-sm">Recipes Generated</p>
            </div>
            <div className="w-px h-12 bg-white/10 hidden sm:block" />
            <div className="text-center">
              <p className="text-3xl font-bold gradient-text">30s</p>
              <p className="text-gray-500 text-sm">Average Generation</p>
            </div>
            <div className="w-px h-12 bg-white/10 hidden sm:block" />
            <div className="text-center">
              <p className="text-3xl font-bold gradient-text">AI</p>
              <p className="text-gray-500 text-sm">Powered by GPT-4</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-6 bg-gradient-to-b from-transparent via-amber-500/5 to-transparent">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              How It Works
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Three simple steps to transform your ingredients into a delicious meal
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 stagger-children">
            {/* Step 1 */}
            <div className="glass-card p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-6">
                <Utensils className="w-8 h-8 text-black" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">
                1. Add Ingredients
              </h3>
              <p className="text-gray-400">
                Enter the ingredients you have available in your kitchen
              </p>
            </div>

            {/* Step 2 */}
            <div className="glass-card p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-6">
                <Zap className="w-8 h-8 text-black" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">
                2. AI Magic
              </h3>
              <p className="text-gray-400">
                Our AI analyzes your ingredients and creates the perfect recipe
              </p>
            </div>

            {/* Step 3 */}
            <div className="glass-card p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-6">
                <ChefHat className="w-8 h-8 text-black" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">
                3. Start Cooking
              </h3>
              <p className="text-gray-400">
                Follow the step-by-step instructions and enjoy your meal!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Recipes Section */}
      <section id="featured" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
                Featured Recipes
              </h2>
              <p className="text-gray-400">
                Explore our handpicked collection of delicious recipes
              </p>
            </div>
            <Link
              to="/generate"
              className="hidden md:flex items-center gap-2 text-amber-400 hover:text-amber-300 transition-colors"
              data-testid="view-all-recipes-link"
            >
              Create Your Own
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="spinner" />
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
              {featuredRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-12 text-center relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-amber-500/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-orange-500/20 rounded-full blur-3xl" />
            
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Ready to Cook Something Amazing?
              </h2>
              <p className="text-gray-400 mb-8 max-w-xl mx-auto">
                Stop wondering what to cook. Enter your ingredients and let AI create 
                the perfect recipe for you in seconds.
              </p>
              <Link
                to="/generate"
                className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4"
                data-testid="cta-generate-button"
              >
                <Sparkles className="w-5 h-5" />
                Generate My Recipe
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

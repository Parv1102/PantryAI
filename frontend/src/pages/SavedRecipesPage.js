import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import RecipeCard from "../components/RecipeCard";
import { Bookmark, Trash2, ChefHat, Sparkles } from "lucide-react";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function SavedRecipesPage() {
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSavedRecipes();
  }, []);

  const fetchSavedRecipes = async () => {
    try {
      const response = await axios.get(`${API}/saved-recipes`);
      setSavedRecipes(response.data);
    } catch (error) {
      console.error("Error fetching saved recipes:", error);
      toast.error("Failed to load saved recipes");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, recipeId) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      await axios.delete(`${API}/saved-recipes/${recipeId}`);
      setSavedRecipes(savedRecipes.filter(r => r.id !== recipeId));
      toast.success("Recipe removed from saved");
    } catch (error) {
      toast.error("Failed to remove recipe");
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />

      <main className="pt-28 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-400 text-sm mb-6">
              <Bookmark className="w-4 h-4" />
              Your Collection
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Saved <span className="gradient-text">Recipes</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              Your personal cookbook. All your favorite recipes in one place.
            </p>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="spinner" />
            </div>
          ) : savedRecipes.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6">
                <ChefHat className="w-12 h-12 text-gray-600" />
              </div>
              <h2 className="text-2xl font-semibold text-white mb-3">
                No Saved Recipes Yet
              </h2>
              <p className="text-gray-400 mb-8 max-w-md mx-auto">
                Start saving your favorite recipes to build your personal cookbook!
              </p>
              <Link
                to="/generate"
                className="btn-primary inline-flex items-center gap-2"
                data-testid="generate-first-recipe"
              >
                <Sparkles className="w-5 h-5" />
                Generate Your First Recipe
              </Link>
            </div>
          ) : (
            <>
              <p className="text-gray-400 mb-8">
                {savedRecipes.length} recipe{savedRecipes.length !== 1 ? 's' : ''} saved
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedRecipes.map((recipe) => (
                  <div key={recipe.id} className="relative group">
                    <RecipeCard recipe={recipe} />
                    {/* Delete Button */}
                    <button
                      onClick={(e) => handleDelete(e, recipe.id)}
                      className="absolute top-4 left-4 p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Remove from saved"
                      data-testid={`delete-recipe-${recipe.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

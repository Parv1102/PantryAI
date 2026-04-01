import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Plus, X, Sparkles, Clock, Leaf } from "lucide-react";
import { toast } from "sonner";

// ✅ GLOBAL UNHANDLED PROMISE FIX
window.addEventListener("unhandledrejection", (event) => {
  console.error("Unhandled Promise:", event.reason);
});

const API = "http://127.0.0.1:8000/api";

export default function GeneratePage() {
  const navigate = useNavigate();
  const [ingredient, setIngredient] = useState("");
  const [ingredients, setIngredients] = useState([]);
  const [dietaryPrefs, setDietaryPrefs] = useState([]);
  const [maxTime, setMaxTime] = useState("");
  const [loading, setLoading] = useState(false);

  const dietaryOptions = [
    "Vegetarian",
    "Vegan",
    "Gluten-Free",
    "Low-Carb",
    "Dairy-Free",
    "Keto"
  ];

  const addIngredient = () => {
    const trimmed = ingredient.trim().toLowerCase();
    if (!trimmed) return;
    if (ingredients.includes(trimmed)) {
      toast.error("Ingredient already added!");
      return;
    }
    setIngredients([...ingredients, trimmed]);
    setIngredient("");
  };

  const removeIngredient = (indexToRemove) => {
    setIngredients(ingredients.filter((_, index) => index !== indexToRemove));
  };

  const toggleDietaryPref = (pref) => {
    if (dietaryPrefs.includes(pref)) {
      setDietaryPrefs(dietaryPrefs.filter((p) => p !== pref));
    } else {
      setDietaryPrefs([...dietaryPrefs, pref]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addIngredient();
    }
  };

  // ✅ FIXED FUNCTION
  const generateRecipe = async () => {
    if (ingredients.length === 0) {
      toast.error("Please add at least one ingredient!");
      return;
    }

    setLoading(true);

    try {
      const requestData = {
        ingredients: ingredients,
        dietary_preferences: dietaryPrefs.length > 0 ? dietaryPrefs : null,
        max_prep_time: maxTime ? parseInt(maxTime) : null
      };

      const response = await axios.post(`${API}/generate-recipe`, requestData);

      // ✅ SAFETY CHECK
      if (!response || !response.data) {
        throw new Error("Invalid response from server");
      }

      toast.success("Recipe generated successfully!");

      navigate(`/recipe/${response.data.id}`, {
        state: { recipe: response.data }
      });

    } catch (error) {
      console.error("Generate Recipe Error:", error);

      let message = "Failed to generate recipe. Please try again.";

      if (error.response?.data?.detail) {
        message = error.response.data.detail;
      } else if (error.message) {
        message = error.message;
      }

      toast.error(message);

    } finally {
      setLoading(false);
    }
  };

  const suggestions = ["chicken", "rice", "tomato", "onion", "garlic", "eggs", "pasta", "cheese"];

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />

      <main className="pt-28 pb-20 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Generate Your <span className="gradient-text">Recipe</span>
            </h1>
            <p className="text-gray-400 text-lg">
              Add your ingredients and let AI create the perfect recipe for you
            </p>
          </div>

          <div className="glass-card p-8">
            <div className="mb-8">
              <label className="block text-white font-medium mb-3">
                What ingredients do you have?
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={ingredient}
                  onChange={(e) => setIngredient(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter an ingredient (e.g., chicken)"
                  className="input-field flex-1"
                />
                <button
                  onClick={addIngredient}
                  className="btn-primary px-6 flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Add
                </button>
              </div>

              <div className="mt-4">
                <p className="text-gray-500 text-sm mb-2">Quick add:</p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        if (!ingredients.includes(suggestion)) {
                          setIngredients([...ingredients, suggestion]);
                        }
                      }}
                      className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-sm text-gray-400 hover:text-white transition-all"
                    >
                      + {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {ingredients.length > 0 && (
              <div className="mb-8">
                <label className="block text-white font-medium mb-3">
                  Your ingredients ({ingredients.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {ingredients.map((ing, index) => (
                    <div key={index} className="ingredient-chip">
                      {ing}
                      <button onClick={() => removeIngredient(index)}>
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-8">
              <label className="block text-white font-medium mb-3 flex items-center gap-2">
                <Leaf className="w-4 h-4 text-green-400" />
                Dietary Preferences (optional)
              </label>
              <div className="flex flex-wrap gap-2">
                {dietaryOptions.map((pref) => (
                  <button
                    key={pref}
                    onClick={() => toggleDietaryPref(pref)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      dietaryPrefs.includes(pref)
                        ? "bg-amber-500 text-black"
                        : "bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10"
                    }`}
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <label className="block text-white font-medium mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-400" />
                Max Total Time (optional)
              </label>
              <select
                value={maxTime}
                onChange={(e) => setMaxTime(e.target.value)}
                className="input-field w-full md:w-64"
              >
                <option value="">Any time</option>
                <option value="15">Under 15 minutes</option>
                <option value="30">Under 30 minutes</option>
                <option value="45">Under 45 minutes</option>
                <option value="60">Under 1 hour</option>
              </select>
            </div>

            <button
              onClick={generateRecipe}
              disabled={loading || ingredients.length === 0}
              className={`w-full py-4 rounded-xl font-semibold text-lg flex items-center justify-center gap-3 ${
                loading || ingredients.length === 0
                  ? "bg-gray-700 text-gray-400"
                  : "btn-primary"
              }`}
            >
              {loading ? (
                <>
                  <div className="spinner w-6 h-6" />
                  Generating Recipe...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Recipe
                </>
              )}
            </button>

            {ingredients.length === 0 && (
              <p className="text-center text-gray-500 text-sm mt-4">
                Add at least one ingredient to generate a recipe
              </p>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
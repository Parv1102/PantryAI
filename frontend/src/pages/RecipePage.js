import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Clock, Users, Flame, Bookmark, BookmarkCheck, ArrowLeft, ChefHat, Check } from "lucide-react";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function RecipePage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(location.state?.recipe || null);
  const [loading, setLoading] = useState(!location.state?.recipe);
  const [isSaved, setIsSaved] = useState(false);
  const [savingRecipe, setSavingRecipe] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);

  useEffect(() => {
    if (!recipe) {
      fetchRecipe();
    }
    checkIfSaved();
  }, [id]);

  const fetchRecipe = async () => {
    try {
      // Check if it's a featured recipe
      if (id.startsWith("featured-")) {
        const response = await axios.get(`${API}/featured-recipes/${id}`);
        setRecipe(response.data);
      } else {
        // Check in saved recipes or history
        const savedResponse = await axios.get(`${API}/saved-recipes`);
        const found = savedResponse.data.find(r => r.id === id);
        if (found) {
          setRecipe(found);
        } else {
          const historyResponse = await axios.get(`${API}/recipe-history`);
          const historyFound = historyResponse.data.find(r => r.id === id);
          if (historyFound) {
            setRecipe(historyFound);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching recipe:", error);
      toast.error("Recipe not found");
    } finally {
      setLoading(false);
    }
  };

  const checkIfSaved = async () => {
    try {
      const response = await axios.get(`${API}/saved-recipes`);
      const saved = response.data.some(r => r.id === id);
      setIsSaved(saved);
    } catch (error) {
      console.error("Error checking saved status:", error);
    }
  };

  const handleSaveRecipe = async () => {
    if (isSaved) {
      // Remove from saved
      try {
        await axios.delete(`${API}/saved-recipes/${id}`);
        setIsSaved(false);
        toast.success("Recipe removed from saved");
      } catch (error) {
        toast.error("Failed to remove recipe");
      }
    } else {
      // Save recipe
      setSavingRecipe(true);
      try {
        await axios.post(`${API}/save-recipe`, { recipe });
        setIsSaved(true);
        toast.success("Recipe saved!");
      } catch (error) {
        if (error.response?.status === 400) {
          setIsSaved(true);
        } else {
          toast.error("Failed to save recipe");
        }
      } finally {
        setSavingRecipe(false);
      }
    }
  };

  const toggleStepComplete = (stepNumber) => {
    if (completedSteps.includes(stepNumber)) {
      setCompletedSteps(completedSteps.filter(s => s !== stepNumber));
    } else {
      setCompletedSteps([...completedSteps, stepNumber]);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a]">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="spinner" />
        </div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="min-h-screen bg-[#0a0a0a]">
        <Navbar />
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-6">
          <ChefHat className="w-16 h-16 text-gray-600 mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Recipe Not Found</h1>
          <p className="text-gray-400 mb-6">The recipe you're looking for doesn't exist.</p>
          <button onClick={() => navigate("/")} className="btn-primary">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />

      <main className="pt-24 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>

          {/* Recipe Header */}
          <div className="glass-card overflow-hidden mb-8">
            {/* Hero Image */}
            {recipe.image_url && (
              <div className="h-64 md:h-80 overflow-hidden">
                <img
                  src={recipe.image_url}
                  alt={recipe.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-8">
              {/* Title & Save Button */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <h1 className="text-3xl md:text-4xl font-bold text-white" data-testid="recipe-title">
                  {recipe.title}
                </h1>
                <button
                  onClick={handleSaveRecipe}
                  disabled={savingRecipe}
                  className={`flex-shrink-0 p-3 rounded-xl transition-all ${
                    isSaved
                      ? "bg-amber-500 text-black"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                  data-testid="save-recipe-button"
                >
                  {isSaved ? (
                    <BookmarkCheck className="w-6 h-6" />
                  ) : (
                    <Bookmark className="w-6 h-6" />
                  )}
                </button>
              </div>

              {/* Description */}
              <p className="text-gray-400 text-lg mb-6" data-testid="recipe-description">
                {recipe.description}
              </p>

              {/* Meta Info */}
              <div className="flex flex-wrap gap-6 mb-6">
                <div className="flex items-center gap-2 text-gray-300">
                  <Clock className="w-5 h-5 text-amber-400" />
                  <span>Prep: {recipe.prep_time} min</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <Clock className="w-5 h-5 text-orange-400" />
                  <span>Cook: {recipe.cook_time} min</span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <Users className="w-5 h-5 text-blue-400" />
                  <span>{recipe.servings} servings</span>
                </div>
                {recipe.calories && (
                  <div className="flex items-center gap-2 text-gray-300">
                    <Flame className="w-5 h-5 text-red-400" />
                    <span>{recipe.calories} cal</span>
                  </div>
                )}
              </div>

              {/* Tags */}
              {recipe.tags && recipe.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {recipe.tags.map((tag, index) => (
                    <span key={index} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Difficulty Badge */}
              <div className="mt-4">
                <span className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  recipe.difficulty === "Easy" ? "bg-green-500/20 text-green-400" :
                  recipe.difficulty === "Medium" ? "bg-yellow-500/20 text-yellow-400" :
                  "bg-red-500/20 text-red-400"
                }`}>
                  {recipe.difficulty}
                </span>
              </div>
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="grid md:grid-cols-3 gap-8">
            {/* Ingredients */}
            <div className="md:col-span-1">
              <div className="glass-card p-6 sticky top-28">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
                    <Flame className="w-4 h-4 text-amber-400" />
                  </span>
                  Ingredients
                </h2>
                <ul className="space-y-3">
                  {recipe.ingredients.map((ing, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-gray-300"
                      data-testid={`ingredient-${index}`}
                    >
                      <span className="w-2 h-2 rounded-full bg-amber-400 mt-2 flex-shrink-0" />
                      {ing}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Instructions */}
            <div className="md:col-span-2">
              <div className="glass-card p-6">
                <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
                    <ChefHat className="w-4 h-4 text-green-400" />
                  </span>
                  Instructions
                </h2>
                <div className="space-y-4">
                  {recipe.steps.map((step, index) => (
                    <div
                      key={index}
                      className={`flex gap-4 p-4 rounded-xl transition-all cursor-pointer ${
                        completedSteps.includes(step.step_number)
                          ? "bg-green-500/10 border border-green-500/30"
                          : "bg-white/5 hover:bg-white/8 border border-transparent"
                      }`}
                      onClick={() => toggleStepComplete(step.step_number)}
                      data-testid={`step-${step.step_number}`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                          completedSteps.includes(step.step_number)
                            ? "bg-green-500 text-black"
                            : "bg-amber-500/20 text-amber-400"
                        }`}
                      >
                        {completedSteps.includes(step.step_number) ? (
                          <Check className="w-5 h-5" />
                        ) : (
                          step.step_number
                        )}
                      </div>
                      <p
                        className={`text-gray-300 pt-1 ${
                          completedSteps.includes(step.step_number) ? "line-through opacity-60" : ""
                        }`}
                      >
                        {step.instruction}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Progress */}
                {recipe.steps.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400 text-sm">Progress</span>
                      <span className="text-amber-400 text-sm font-medium">
                        {completedSteps.length} / {recipe.steps.length} steps
                      </span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
                        style={{ width: `${(completedSteps.length / recipe.steps.length) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

import { Link } from "react-router-dom";
import { Clock, Users, Flame } from "lucide-react";

export default function RecipeCard({ recipe }) {
  return (
    <Link
      to={`/recipe/${recipe.id}`}
      state={{ recipe }} // ✅ THIS IS THE FIX
      className="recipe-card glass-card overflow-hidden cursor-pointer block"
      data-testid={`recipe-card-${recipe.id}`}
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        {recipe.image_url ? (
          <img
            src={recipe.image_url}
            alt={recipe.title}
            className="w-full h-full object-cover transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-amber-500/20 to-orange-600/20 flex items-center justify-center">
            <Flame className="w-16 h-16 text-amber-500/50" />
          </div>
        )}
        
        {/* Difficulty Badge */}
        <span className="absolute top-3 right-3 px-3 py-1 bg-black/60 backdrop-blur-sm rounded-full text-xs font-medium text-white">
          {recipe.difficulty}
        </span>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-lg font-semibold text-white mb-2 line-clamp-1">
          {recipe.title}
        </h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
          {recipe.description}
        </p>

        {/* Meta Info */}
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {recipe.prep_time + recipe.cook_time} min
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            {recipe.servings} servings
          </span>
          {recipe.calories && (
            <span className="flex items-center gap-1">
              <Flame className="w-4 h-4" />
              {recipe.calories} cal
            </span>
          )}
        </div>

        {/* Tags */}
        {recipe.tags && recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {recipe.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-amber-500/10 text-amber-400 text-xs rounded-md"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
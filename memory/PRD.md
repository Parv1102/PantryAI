# SmartPantry AI - Product Requirements Document

## Overview
SmartPantry AI is a recipe generation web application that helps users create personalized recipes based on ingredients they have available. Built as a college project demonstrating AI integration in web applications.

## Original Problem Statement
User wanted to complete a half-finished recipe AI project with:
- AI-powered backend for recipe generation
- Improved homepage with featured recipes
- Clean, intermediate-level code structure suitable for a 4th year IT student

## Tech Stack
- **Frontend**: React.js with Tailwind CSS
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **AI**: OpenAI GPT-4o-mini (via Emergent LLM Key)

## User Personas
1. **Home Cook**: Wants quick recipe ideas based on available ingredients
2. **Student**: Learning to cook, needs step-by-step guidance
3. **Busy Professional**: Limited time, needs fast meal suggestions

## Core Requirements
1. ✅ Homepage with featured pre-made recipes (6 recipes)
2. ✅ Click-through recipe detail pages with full information
3. ✅ AI-powered recipe generation from ingredients
4. ✅ Save/unsave recipes to favorites
5. ✅ View saved recipes collection
6. ✅ No authentication (simple, direct use)

## Features Implemented (March 2024)

### Frontend
- Modern dark theme UI with amber accents
- Responsive navigation (desktop + mobile)
- Homepage with hero section, how-it-works, featured recipes
- Generate Recipe page with ingredient input, dietary preferences, time limits
- Recipe detail page with progress tracking
- Saved recipes page with delete functionality
- Toast notifications for user feedback

### Backend API Endpoints
- `GET /api/featured-recipes` - Get all 6 featured recipes
- `GET /api/featured-recipes/{id}` - Get specific featured recipe
- `POST /api/generate-recipe` - AI-powered recipe generation
- `POST /api/save-recipe` - Save recipe to favorites
- `GET /api/saved-recipes` - Get all saved recipes
- `DELETE /api/saved-recipes/{id}` - Remove from saved
- `GET /api/recipe-history` - Get generated recipe history

### Featured Recipes
1. Classic Pasta Carbonara
2. Butter Chicken
3. Avocado Toast with Poached Egg
4. Chicken Stir-Fry
5. Margherita Pizza
6. Chocolate Chip Cookies

## File Structure
```
/app
├── backend/
│   ├── server.py        # Main FastAPI app with all routes
│   ├── .env             # Environment variables
│   └── requirements.txt # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.js       # Main app with routing
│   │   ├── App.css      # Global styles
│   │   ├── pages/       # Page components
│   │   │   ├── HomePage.js
│   │   │   ├── GeneratePage.js
│   │   │   ├── RecipePage.js
│   │   │   └── SavedRecipesPage.js
│   │   └── components/  # Reusable components
│   │       ├── Navbar.js
│   │       ├── Footer.js
│   │       └── RecipeCard.js
│   └── .env
└── memory/
    └── PRD.md
```

## Current Status
✅ MVP Complete - All core features working

## Backlog (P1 - Future Enhancements)
- [ ] Add user's own OpenAI API key support (when credits added)
- [ ] Recipe search/filter functionality
- [ ] Share recipes on social media
- [ ] Print recipe feature
- [ ] Nutritional information breakdown
- [ ] Recipe ratings

## Notes
- Currently using Emergent LLM Key for AI (free)
- User can switch to their own OpenAI key by updating backend/.env

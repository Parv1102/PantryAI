from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import json
import asyncio
from openai import OpenAI

# ==================== ENV SETUP ====================

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME")
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")

if not OPENAI_API_KEY:
    raise Exception("OPENAI_API_KEY not found in .env")

client_ai = OpenAI(api_key=OPENAI_API_KEY)

# MongoDB
client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# ==================== APP SETUP ====================

app = FastAPI(title="SmartPantry AI API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class GenerateRecipeRequest(BaseModel):
    ingredients: List[str]
    dietary_preferences: Optional[List[str]] = None
    max_prep_time: Optional[int] = None

class RecipeStep(BaseModel):
    step_number: int
    instruction: str

class Recipe(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    prep_time: int
    cook_time: int
    servings: int
    difficulty: str
    calories: Optional[int] = None
    ingredients: List[str]
    steps: List[RecipeStep]
    tags: List[str] = []
    image_url: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class SaveRecipeRequest(BaseModel):
    recipe: Recipe

# ==================== FEATURED RECIPES ====================

FEATURED_RECIPES = [
    {
        "id": "featured-1",
        "title": "Classic Pasta Carbonara",
        "description": "A creamy Italian pasta dish made with eggs, cheese, pancetta, and black pepper. Simple yet incredibly delicious!",
        "prep_time": 10,
        "cook_time": 20,
        "servings": 4,
        "difficulty": "Easy",
        "calories": 550,
        "ingredients": ["400g spaghetti", "200g pancetta", "4 egg yolks", "100g parmesan cheese", "Black pepper", "Salt"],
        "steps": [
            {"step_number": 1, "instruction": "Boil a large pot of salted water and cook spaghetti according to package instructions."},
            {"step_number": 2, "instruction": "While pasta cooks, cut pancetta into small cubes and fry until crispy."},
            {"step_number": 3, "instruction": "In a bowl, whisk egg yolks with grated parmesan and black pepper."},
            {"step_number": 4, "instruction": "Drain pasta, reserving 1 cup of pasta water."},
            {"step_number": 5, "instruction": "Add hot pasta to pancetta, remove from heat, and quickly stir in egg mixture."},
            {"step_number": 6, "instruction": "Add pasta water as needed for creamy consistency. Serve immediately!"}
        ],
        "tags": ["Italian", "Pasta", "Quick"],
        "image_url": "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400"
    },
    {
        "id": "featured-2",
        "title": "Butter Chicken",
        "description": "A rich and creamy Indian curry made with tender chicken in a tomato-based sauce. Restaurant quality at home!",
        "prep_time": 20,
        "cook_time": 30,
        "servings": 4,
        "difficulty": "Medium",
        "calories": 450,
        "ingredients": ["500g chicken breast", "1 cup yogurt", "2 tbsp garam masala", "1 can tomatoes", "1 cup cream", "Butter", "Garlic", "Ginger", "Onion"],
        "steps": [
            {"step_number": 1, "instruction": "Marinate chicken pieces in yogurt and half the garam masala for 30 minutes."},
            {"step_number": 2, "instruction": "Fry marinated chicken in butter until golden. Set aside."},
            {"step_number": 3, "instruction": "Saute onion, garlic, and ginger in the same pan until fragrant."},
            {"step_number": 4, "instruction": "Add tomatoes and remaining spices. Simmer for 15 minutes."},
            {"step_number": 5, "instruction": "Blend sauce until smooth, return to pan with cream."},
            {"step_number": 6, "instruction": "Add chicken back to sauce and simmer for 10 minutes. Serve with rice or naan!"}
        ],
        "tags": ["Indian", "Curry", "Creamy"],
        "image_url": "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400"
    },
    {
        "id": "featured-3",
        "title": "Avocado Toast with Poached Egg",
        "description": "The perfect breakfast or brunch! Creamy avocado on crispy toast topped with a perfectly poached egg.",
        "prep_time": 5,
        "cook_time": 10,
        "servings": 2,
        "difficulty": "Easy",
        "calories": 320,
        "ingredients": ["2 slices sourdough bread", "1 ripe avocado", "2 eggs", "Lemon juice", "Red pepper flakes", "Salt", "Pepper"],
        "steps": [
            {"step_number": 1, "instruction": "Toast the sourdough bread until golden and crispy."},
            {"step_number": 2, "instruction": "Mash avocado with lemon juice, salt, and pepper."},
            {"step_number": 3, "instruction": "Bring water to a gentle simmer with a splash of vinegar."},
            {"step_number": 4, "instruction": "Create a swirl and gently drop eggs in. Poach for 3-4 minutes."},
            {"step_number": 5, "instruction": "Spread avocado on toast, top with poached egg."},
            {"step_number": 6, "instruction": "Sprinkle with red pepper flakes and serve immediately!"}
        ],
        "tags": ["Breakfast", "Healthy", "Quick"],
        "image_url": "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400"
    },
    {
        "id": "featured-4",
        "title": "Chicken Stir-Fry",
        "description": "A quick and healthy stir-fry loaded with colorful vegetables and tender chicken in a savory sauce.",
        "prep_time": 15,
        "cook_time": 15,
        "servings": 4,
        "difficulty": "Easy",
        "calories": 380,
        "ingredients": ["400g chicken breast", "2 bell peppers", "1 broccoli head", "3 tbsp soy sauce", "2 tbsp honey", "Garlic", "Ginger", "Sesame oil"],
        "steps": [
            {"step_number": 1, "instruction": "Slice chicken into thin strips. Cut vegetables into bite-sized pieces."},
            {"step_number": 2, "instruction": "Mix soy sauce, honey, minced garlic, and ginger for the sauce."},
            {"step_number": 3, "instruction": "Heat sesame oil in a wok over high heat."},
            {"step_number": 4, "instruction": "Stir-fry chicken until cooked through. Remove and set aside."},
            {"step_number": 5, "instruction": "Stir-fry vegetables until crisp-tender, about 3-4 minutes."},
            {"step_number": 6, "instruction": "Return chicken, add sauce, toss everything together. Serve over rice!"}
        ],
        "tags": ["Asian", "Healthy", "Quick"],
        "image_url": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400"
    },
    {
        "id": "featured-5",
        "title": "Margherita Pizza",
        "description": "Classic Italian pizza with fresh tomatoes, mozzarella, and basil. Simple ingredients, amazing flavor!",
        "prep_time": 20,
        "cook_time": 15,
        "servings": 2,
        "difficulty": "Medium",
        "calories": 680,
        "ingredients": ["Pizza dough", "San Marzano tomatoes", "Fresh mozzarella", "Fresh basil", "Olive oil", "Salt", "Garlic"],
        "steps": [
            {"step_number": 1, "instruction": "Preheat oven to highest setting (250°C/480°F) with pizza stone if available."},
            {"step_number": 2, "instruction": "Crush tomatoes by hand with salt and a little garlic."},
            {"step_number": 3, "instruction": "Stretch pizza dough into a circle on floured surface."},
            {"step_number": 4, "instruction": "Spread tomato sauce evenly, leaving a border for crust."},
            {"step_number": 5, "instruction": "Tear mozzarella and distribute over pizza."},
            {"step_number": 6, "instruction": "Bake for 10-15 minutes until crust is golden. Top with fresh basil and olive oil!"}
        ],
        "tags": ["Italian", "Pizza", "Classic"],
        "image_url": "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400"
    },
    {
        "id": "featured-6",
        "title": "Chocolate Chip Cookies",
        "description": "Soft, chewy chocolate chip cookies with crispy edges. The ultimate comfort treat!",
        "prep_time": 15,
        "cook_time": 12,
        "servings": 24,
        "difficulty": "Easy",
        "calories": 150,
        "ingredients": ["2 cups flour", "1 cup butter", "1 cup sugar", "1/2 cup brown sugar", "2 eggs", "1 tsp vanilla", "1 tsp baking soda", "2 cups chocolate chips"],
        "steps": [
            {"step_number": 1, "instruction": "Preheat oven to 180°C (350°F). Line baking sheets with parchment."},
            {"step_number": 2, "instruction": "Cream together softened butter and both sugars until fluffy."},
            {"step_number": 3, "instruction": "Beat in eggs and vanilla extract."},
            {"step_number": 4, "instruction": "Mix in flour and baking soda until just combined."},
            {"step_number": 5, "instruction": "Fold in chocolate chips."},
            {"step_number": 6, "instruction": "Drop spoonfuls onto baking sheets. Bake 10-12 minutes until edges are golden!"}
        ],
        "tags": ["Dessert", "Baking", "Sweet"],
        "image_url": "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400"
    }
]

# ==================== ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "SmartPantry AI API is running!"}


@api_router.get("/featured-recipes")
async def get_featured_recipes():
    return FEATURED_RECIPES


@api_router.post("/generate-recipe")
async def generate_recipe(request: GenerateRecipeRequest):

    if not request.ingredients:
        raise HTTPException(status_code=422, detail="Provide at least one ingredient")

    try:
        ingredients_str = ", ".join(request.ingredients)

        dietary_str = ""
        if request.dietary_preferences:
            dietary_str = f" The recipe should be {', '.join(request.dietary_preferences)}."

        time_str = ""
        if request.max_prep_time:
            time_str = f" Total cooking time should be under {request.max_prep_time} minutes."

        prompt = f"""
Create a recipe using: {ingredients_str}.{dietary_str}{time_str}

Return ONLY valid JSON in this format:
{{
"title": "",
"description": "",
"prep_time": 0,
"cook_time": 0,
"servings": 0,
"difficulty": "",
"calories": 0,
"ingredients": [],
"steps": [
    {{"step_number": 1, "instruction": ""}}
],
"tags": []
}}
"""

        def call_openai():
            return client_ai.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "Return only JSON."},
                    {"role": "user", "content": prompt},
                ],
            )

        response = await asyncio.to_thread(call_openai)

        recipe_text = response.choices[0].message.content.strip()

        if recipe_text.startswith("```"):
            recipe_text = recipe_text.split("```")[1]
            if recipe_text.startswith("json"):
                recipe_text = recipe_text[4:]

        recipe_text = recipe_text.strip()

        try:
            recipe_data = json.loads(recipe_text)
        except Exception:
            logger.error("AI RAW RESPONSE:\n" + recipe_text)
            raise HTTPException(status_code=500, detail="Invalid AI JSON response")

        recipe_data["id"] = str(uuid.uuid4())
        recipe_data["created_at"] = datetime.now(timezone.utc).isoformat()

        await db.generated_recipes.insert_one(recipe_data.copy())

        return recipe_data

    except Exception as e:
        logger.error(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@api_router.post("/save-recipe")
async def save_recipe(request: SaveRecipeRequest):
    recipe = request.recipe.model_dump()
    recipe["saved_at"] = datetime.now(timezone.utc).isoformat()

    existing = await db.saved_recipes.find_one({"id": recipe["id"]})
    if existing:
        raise HTTPException(status_code=400, detail="Already saved")

    await db.saved_recipes.insert_one(recipe)
    return {"message": "Saved successfully"}


@api_router.get("/saved-recipes")
async def get_saved():
    return await db.saved_recipes.find({}, {"_id": 0}).to_list(100)


@api_router.delete("/saved-recipes/{recipe_id}")
async def delete_recipe(recipe_id: str):
    result = await db.saved_recipes.delete_one({"id": recipe_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Deleted"}


@api_router.get("/recipe-history")
async def history():
    return await db.generated_recipes.find({}, {"_id": 0}).sort("created_at", -1).to_list(50)


# ==================== MIDDLEWARE ====================

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown():
    client.close()
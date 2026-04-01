import requests
import sys
import json
from datetime import datetime

class SmartPantryAPITester:
    def __init__(self, base_url="https://smart-backend-v2.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json() if response.content else {}
                    self.test_results.append({
                        "test": name,
                        "status": "PASSED",
                        "response_code": response.status_code,
                        "response_size": len(str(response_data)) if response_data else 0
                    })
                    return True, response_data
                except:
                    self.test_results.append({
                        "test": name,
                        "status": "PASSED",
                        "response_code": response.status_code,
                        "response_size": 0
                    })
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json() if response.content else {}
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                
                self.test_results.append({
                    "test": name,
                    "status": "FAILED",
                    "response_code": response.status_code,
                    "expected_code": expected_status,
                    "error": response.text[:200] if response.text else "No response"
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.test_results.append({
                "test": name,
                "status": "ERROR",
                "error": str(e)
            })
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_featured_recipes(self):
        """Test getting all featured recipes"""
        success, response = self.run_test("Get Featured Recipes", "GET", "featured-recipes", 200)
        if success and isinstance(response, list):
            print(f"   Found {len(response)} featured recipes")
            if len(response) == 6:
                print("   ✅ Correct number of featured recipes (6)")
                return True, response
            else:
                print(f"   ⚠️  Expected 6 recipes, got {len(response)}")
        return success, response

    def test_single_featured_recipe(self, recipe_id="featured-1"):
        """Test getting a single featured recipe"""
        success, response = self.run_test(
            f"Get Featured Recipe {recipe_id}", 
            "GET", 
            f"featured-recipes/{recipe_id}", 
            200
        )
        if success and response:
            required_fields = ['id', 'title', 'description', 'ingredients', 'steps']
            missing_fields = [field for field in required_fields if field not in response]
            if not missing_fields:
                print("   ✅ All required fields present")
            else:
                print(f"   ⚠️  Missing fields: {missing_fields}")
        return success, response

    def test_invalid_featured_recipe(self):
        """Test getting a non-existent featured recipe"""
        return self.run_test("Get Invalid Featured Recipe", "GET", "featured-recipes/invalid-id", 404)

    def test_generate_recipe(self):
        """Test AI recipe generation"""
        test_data = {
            "ingredients": ["chicken", "rice", "tomato"],
            "dietary_preferences": ["healthy"],
            "max_prep_time": 30
        }
        
        success, response = self.run_test(
            "Generate Recipe", 
            "POST", 
            "generate-recipe", 
            200, 
            data=test_data
        )
        
        if success and response:
            required_fields = ['id', 'title', 'description', 'ingredients', 'steps', 'prep_time', 'cook_time']
            missing_fields = [field for field in required_fields if field not in response]
            if not missing_fields:
                print("   ✅ Generated recipe has all required fields")
                print(f"   Recipe: {response.get('title', 'Unknown')}")
                return True, response
            else:
                print(f"   ⚠️  Generated recipe missing fields: {missing_fields}")
        return success, response

    def test_generate_recipe_minimal(self):
        """Test AI recipe generation with minimal data"""
        test_data = {
            "ingredients": ["pasta"]
        }
        
        return self.run_test(
            "Generate Recipe (Minimal)", 
            "POST", 
            "generate-recipe", 
            200, 
            data=test_data
        )

    def test_generate_recipe_invalid(self):
        """Test AI recipe generation with invalid data"""
        test_data = {
            "ingredients": []  # Empty ingredients should fail
        }
        
        # This might return 422 (validation error) or 500 depending on implementation
        success, response = self.run_test(
            "Generate Recipe (Invalid)", 
            "POST", 
            "generate-recipe", 
            422, 
            data=test_data
        )
        
        # If 422 didn't work, try 500
        if not success:
            success, response = self.run_test(
                "Generate Recipe (Invalid) - Try 500", 
                "POST", 
                "generate-recipe", 
                500, 
                data=test_data
            )
        
        return success, response

    def test_save_recipe(self, recipe_data):
        """Test saving a recipe"""
        if not recipe_data:
            print("⚠️  No recipe data to save, skipping save test")
            return False, {}
            
        save_data = {"recipe": recipe_data}
        return self.run_test("Save Recipe", "POST", "save-recipe", 200, data=save_data)

    def test_get_saved_recipes(self):
        """Test getting saved recipes"""
        return self.run_test("Get Saved Recipes", "GET", "saved-recipes", 200)

    def test_delete_saved_recipe(self, recipe_id):
        """Test deleting a saved recipe"""
        if not recipe_id:
            print("⚠️  No recipe ID to delete, skipping delete test")
            return False, {}
            
        return self.run_test(f"Delete Saved Recipe {recipe_id}", "DELETE", f"saved-recipes/{recipe_id}", 200)

    def test_recipe_history(self):
        """Test getting recipe generation history"""
        return self.run_test("Get Recipe History", "GET", "recipe-history", 200)

def main():
    print("🧪 Starting SmartPantry AI Backend Tests")
    print("=" * 50)
    
    tester = SmartPantryAPITester()
    generated_recipe = None
    saved_recipe_id = None

    # Test basic endpoints
    tester.test_root_endpoint()
    
    # Test featured recipes
    success, featured_recipes = tester.test_featured_recipes()
    if success and featured_recipes:
        tester.test_single_featured_recipe("featured-1")
        tester.test_single_featured_recipe("featured-3")
    
    tester.test_invalid_featured_recipe()
    
    # Test recipe generation
    print("\n🤖 Testing AI Recipe Generation...")
    success, generated_recipe = tester.test_generate_recipe()
    tester.test_generate_recipe_minimal()
    tester.test_generate_recipe_invalid()
    
    # Test recipe saving and management
    print("\n💾 Testing Recipe Management...")
    if generated_recipe:
        success, save_response = tester.test_save_recipe(generated_recipe)
        if success:
            saved_recipe_id = generated_recipe.get('id')
    
    tester.test_get_saved_recipes()
    tester.test_recipe_history()
    
    # Test deletion (if we have a saved recipe)
    if saved_recipe_id:
        tester.test_delete_saved_recipe(saved_recipe_id)

    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("❌ Some tests failed")
        failed_tests = [test for test in tester.test_results if test.get('status') != 'PASSED']
        print("\nFailed tests:")
        for test in failed_tests:
            print(f"  - {test['test']}: {test.get('error', 'Unknown error')}")
        return 1

if __name__ == "__main__":
    sys.exit(main())
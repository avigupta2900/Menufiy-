"use client";

import { useState } from "react";
import Link from "next/link";

type FitnessGoal = "weight_loss" | "muscle_gain" | "maintenance";
type DietaryRestriction = "vegan" | "vegetarian" | "keto" | "paleo" | "gluten_free" | "dairy_free" | "halal" | "kosher" | "low_carb" | "low_sodium";
type Allergen = "nuts" | "dairy" | "eggs" | "soy" | "shellfish" | "fish" | "wheat" | "sesame";
type Cuisine = "american" | "italian" | "mexican" | "asian" | "indian" | "mediterranean" | "thai" | "japanese" | "chinese" | "middle_eastern";

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [fitnessGoal, setFitnessGoal] = useState<FitnessGoal | null>(null);
  const [dietaryRestrictions, setDietaryRestrictions] = useState<DietaryRestriction[]>([]);
  const [allergens, setAllergens] = useState<Allergen[]>([]);
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [caloriesPerMeal, setCaloriesPerMeal] = useState<number>(600);
  const [caloriesPerDay, setCaloriesPerDay] = useState<number>(2000);

  const toggleSelection = <T,>(
    value: T,
    list: T[],
    setList: (list: T[]) => void
  ) => {
    if (list.includes(value)) {
      setList(list.filter(item => item !== value));
    } else {
      setList([...list, value]);
    }
  };

  const handleComplete = () => {
    // TODO: Save preferences to database
    console.log({
      fitnessGoal,
      dietaryRestrictions,
      allergens,
      cuisines,
      caloriesPerMeal,
      caloriesPerDay
    });
    // Redirect to search page
    window.location.href = "/search";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <Link href="/" className="flex items-center">
              <span className="text-2xl font-bold text-green-600">🍽️ Menu Mindful</span>
            </Link>
            <div className="text-sm text-gray-500">
              Step {currentStep} of 4
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(currentStep / 4) * 100}%` }}
              />
            </div>
          </div>

          {/* Step 1: Fitness Goals */}
          {currentStep === 1 && (
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                What are your fitness goals?
              </h1>
              <p className="text-gray-600 mb-8">
                This helps us recommend meals that align with your objectives.
              </p>
              <div className="space-y-4">
                {[
                  { value: "weight_loss", label: "Weight Loss", desc: "Focus on lower calorie, nutrient-dense options" },
                  { value: "muscle_gain", label: "Muscle Gain", desc: "High protein meals to support muscle building" },
                  { value: "maintenance", label: "Weight Maintenance", desc: "Balanced meals to maintain current weight" }
                ].map((goal) => (
                  <button
                    key={goal.value}
                    onClick={() => setFitnessGoal(goal.value as FitnessGoal)}
                    className={`w-full p-6 text-left border-2 rounded-lg transition-colors ${
                      fitnessGoal === goal.value
                        ? "border-green-600 bg-green-50"
                        : "border-gray-200 hover:border-green-300"
                    }`}
                  >
                    <div className="font-semibold text-lg text-gray-900">{goal.label}</div>
                    <div className="text-gray-600 mt-1">{goal.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Dietary Restrictions */}
          {currentStep === 2 && (
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Any dietary restrictions?
              </h1>
              <p className="text-gray-600 mb-8">
                Select all that apply to you.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  "vegan", "vegetarian", "keto", "paleo", "gluten_free", 
                  "dairy_free", "halal", "kosher", "low_carb", "low_sodium"
                ].map((restriction) => (
                  <button
                    key={restriction}
                    onClick={() => toggleSelection(restriction as DietaryRestriction, dietaryRestrictions, setDietaryRestrictions)}
                    className={`p-4 text-center border-2 rounded-lg transition-colors ${
                      dietaryRestrictions.includes(restriction as DietaryRestriction)
                        ? "border-green-600 bg-green-50 text-green-800"
                        : "border-gray-200 hover:border-green-300"
                    }`}
                  >
                    {restriction.replace("_", " ").toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Allergens */}
          {currentStep === 3 && (
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Do you have any food allergies?
              </h1>
              <p className="text-gray-600 mb-8">
                We&apos;ll make sure to flag items that contain these allergens.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  "nuts", "dairy", "eggs", "soy", "shellfish", "fish", "wheat", "sesame"
                ].map((allergen) => (
                  <button
                    key={allergen}
                    onClick={() => toggleSelection(allergen as Allergen, allergens, setAllergens)}
                    className={`p-4 text-center border-2 rounded-lg transition-colors ${
                      allergens.includes(allergen as Allergen)
                        ? "border-red-600 bg-red-50 text-red-800"
                        : "border-gray-200 hover:border-red-300"
                    }`}
                  >
                    {allergen.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Preferences & Targets */}
          {currentStep === 4 && (
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Final preferences
              </h1>
              <p className="text-gray-600 mb-8">
                Choose your favorite cuisines and set your caloric targets.
              </p>
              
              {/* Cuisine Preferences */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Preferred Cuisines</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    "american", "italian", "mexican", "asian", "indian", 
                    "mediterranean", "thai", "japanese", "chinese", "middle_eastern"
                  ].map((cuisine) => (
                    <button
                      key={cuisine}
                      onClick={() => toggleSelection(cuisine as Cuisine, cuisines, setCuisines)}
                      className={`p-3 text-center border-2 rounded-lg transition-colors text-sm ${
                        cuisines.includes(cuisine as Cuisine)
                          ? "border-green-600 bg-green-50 text-green-800"
                          : "border-gray-200 hover:border-green-300"
                      }`}
                    >
                      {cuisine.replace("_", " ").toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Caloric Targets */}
              <div className="space-y-6">
                <div>
                  <label className="block text-lg font-semibold text-gray-900 mb-2">
                    Calories per meal target: {caloriesPerMeal}
                  </label>
                  <input
                    type="range"
                    min="300"
                    max="1200"
                    step="50"
                    value={caloriesPerMeal}
                    onChange={(e) => setCaloriesPerMeal(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="flex justify-between text-sm text-gray-500 mt-1">
                    <span>300</span>
                    <span>1200</span>
                  </div>
                </div>

                <div>
                  <label className="block text-lg font-semibold text-gray-900 mb-2">
                    Daily calorie target: {caloriesPerDay}
                  </label>
                  <input
                    type="range"
                    min="1200"
                    max="3500"
                    step="100"
                    value={caloriesPerDay}
                    onChange={(e) => setCaloriesPerDay(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="flex justify-between text-sm text-gray-500 mt-1">
                    <span>1200</span>
                    <span>3500</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-12">
            <button
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            {currentStep < 4 ? (
              <button
                onClick={() => setCurrentStep(currentStep + 1)}
                disabled={currentStep === 1 && !fitnessGoal}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleComplete}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Complete Setup
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

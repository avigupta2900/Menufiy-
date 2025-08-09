"use client";

import { useState } from "react";
import Link from "next/link";

type FitnessGoal = "weight_loss" | "muscle_gain" | "maintenance";
type DietaryRestriction = "vegan" | "vegetarian" | "keto" | "paleo" | "gluten_free" | "dairy_free" | "halal" | "kosher" | "low_carb" | "low_sodium";
type Allergen = "nuts" | "dairy" | "eggs" | "soy" | "shellfish" | "fish" | "wheat" | "sesame";
type Cuisine = "american" | "italian" | "mexican" | "asian" | "indian" | "mediterranean" | "thai" | "japanese" | "chinese" | "middle_eastern";

interface UserProfile {
  email: string;
  fitnessGoal: FitnessGoal;
  dietaryRestrictions: DietaryRestriction[];
  allergens: Allergen[];
  cuisines: Cuisine[];
  caloriesPerMeal: number;
  caloriesPerDay: number;
  emailNotifications: boolean;
  weeklyReports: boolean;
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<"profile" | "preferences" | "notifications" | "account">("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Mock user data - will come from auth/database
  const [profile, setProfile] = useState<UserProfile>({
    email: "user@example.com",
    fitnessGoal: "weight_loss",
    dietaryRestrictions: ["vegetarian", "gluten_free"],
    allergens: ["nuts"],
    cuisines: ["mediterranean", "asian", "italian"],
    caloriesPerMeal: 600,
    caloriesPerDay: 2000,
    emailNotifications: true,
    weeklyReports: false
  });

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

  const handleSave = async () => {
    setIsSaving(true);
    // TODO: Save to database
    await new Promise(resolve => setTimeout(resolve, 1000)); // Mock delay
    setIsSaving(false);
    setIsEditing(false);
  };

  const handleCancel = () => {
    // TODO: Reset to original values from database
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <Link href="/" className="flex items-center">
              <span className="text-2xl font-bold text-green-600">🍽️ Menu Mindful</span>
            </Link>
            <div className="hidden md:flex space-x-8">
              <Link href="/search" className="text-gray-600 hover:text-green-600 transition-colors">
                Search
              </Link>
              <Link href="/favorites" className="text-gray-600 hover:text-green-600 transition-colors">
                Favorites
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Account Settings</h1>
          <p className="text-gray-600">Manage your profile, preferences, and account settings</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab("profile")}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    activeTab === "profile"
                      ? "bg-green-100 text-green-800 font-medium"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  👤 Profile
                </button>
                <button
                  onClick={() => setActiveTab("preferences")}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    activeTab === "preferences"
                      ? "bg-green-100 text-green-800 font-medium"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  🎯 Dietary Preferences
                </button>
                <button
                  onClick={() => setActiveTab("notifications")}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    activeTab === "notifications"
                      ? "bg-green-100 text-green-800 font-medium"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  🔔 Notifications
                </button>
                <button
                  onClick={() => setActiveTab("account")}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    activeTab === "account"
                      ? "bg-green-100 text-green-800 font-medium"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  ⚙️ Account
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-md p-6">
              {/* Profile Tab */}
              {activeTab === "profile" && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Profile Information</h2>
                    {!isEditing && (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={profile.email}
                        disabled={!isEditing}
                        onChange={(e) => setProfile({...profile, email: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none disabled:bg-gray-50"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Current Fitness Goal
                      </label>
                      {isEditing ? (
                        <select
                          value={profile.fitnessGoal}
                          onChange={(e) => setProfile({...profile, fitnessGoal: e.target.value as FitnessGoal})}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                        >
                          <option value="weight_loss">Weight Loss</option>
                          <option value="muscle_gain">Muscle Gain</option>
                          <option value="maintenance">Weight Maintenance</option>
                        </select>
                      ) : (
                        <div className="px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg">
                          {profile.fitnessGoal.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Calories per meal target: {profile.caloriesPerMeal}
                        </label>
                        <input
                          type="range"
                          min="300"
                          max="1200"
                          step="50"
                          value={profile.caloriesPerMeal}
                          disabled={!isEditing}
                          onChange={(e) => setProfile({...profile, caloriesPerMeal: Number(e.target.value)})}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                        />
                        <div className="flex justify-between text-sm text-gray-500 mt-1">
                          <span>300</span>
                          <span>1200</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Daily calorie target: {profile.caloriesPerDay}
                        </label>
                        <input
                          type="range"
                          min="1200"
                          max="3500"
                          step="100"
                          value={profile.caloriesPerDay}
                          disabled={!isEditing}
                          onChange={(e) => setProfile({...profile, caloriesPerDay: Number(e.target.value)})}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                        />
                        <div className="flex justify-between text-sm text-gray-500 mt-1">
                          <span>1200</span>
                          <span>3500</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Preferences Tab */}
              {activeTab === "preferences" && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Dietary Preferences</h2>
                    {!isEditing && (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Edit Preferences
                      </button>
                    )}
                  </div>

                  <div className="space-y-8">
                    {/* Dietary Restrictions */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Dietary Restrictions</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {[
                          "vegan", "vegetarian", "keto", "paleo", "gluten_free", 
                          "dairy_free", "halal", "kosher", "low_carb", "low_sodium"
                        ].map((restriction) => (
                          <button
                            key={restriction}
                            disabled={!isEditing}
                            onClick={() => isEditing && toggleSelection(
                              restriction as DietaryRestriction, 
                              profile.dietaryRestrictions, 
                              (newList) => setProfile({...profile, dietaryRestrictions: newList})
                            )}
                            className={`p-3 text-center border-2 rounded-lg transition-colors text-sm disabled:opacity-50 ${
                              profile.dietaryRestrictions.includes(restriction as DietaryRestriction)
                                ? "border-green-600 bg-green-50 text-green-800"
                                : "border-gray-200 hover:border-green-300"
                            }`}
                          >
                            {restriction.replace("_", " ").toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Allergens */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Food Allergies</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                          "nuts", "dairy", "eggs", "soy", "shellfish", "fish", "wheat", "sesame"
                        ].map((allergen) => (
                          <button
                            key={allergen}
                            disabled={!isEditing}
                            onClick={() => isEditing && toggleSelection(
                              allergen as Allergen, 
                              profile.allergens, 
                              (newList) => setProfile({...profile, allergens: newList})
                            )}
                            className={`p-3 text-center border-2 rounded-lg transition-colors text-sm disabled:opacity-50 ${
                              profile.allergens.includes(allergen as Allergen)
                                ? "border-red-600 bg-red-50 text-red-800"
                                : "border-gray-200 hover:border-red-300"
                            }`}
                          >
                            {allergen.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Preferred Cuisines */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Preferred Cuisines</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {[
                          "american", "italian", "mexican", "asian", "indian", 
                          "mediterranean", "thai", "japanese", "chinese", "middle_eastern"
                        ].map((cuisine) => (
                          <button
                            key={cuisine}
                            disabled={!isEditing}
                            onClick={() => isEditing && toggleSelection(
                              cuisine as Cuisine, 
                              profile.cuisines, 
                              (newList) => setProfile({...profile, cuisines: newList})
                            )}
                            className={`p-3 text-center border-2 rounded-lg transition-colors text-sm disabled:opacity-50 ${
                              profile.cuisines.includes(cuisine as Cuisine)
                                ? "border-green-600 bg-green-50 text-green-800"
                                : "border-gray-200 hover:border-green-300"
                            }`}
                          >
                            {cuisine.replace("_", " ").toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Notifications Tab */}
              {activeTab === "notifications" && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Notification Settings</h2>
                    {!isEditing && (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Edit Settings
                      </button>
                    )}
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <h3 className="font-medium text-gray-900">Email Notifications</h3>
                        <p className="text-sm text-gray-600">Receive updates about new features and recommendations</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={profile.emailNotifications}
                          disabled={!isEditing}
                          onChange={(e) => setProfile({...profile, emailNotifications: e.target.checked})}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600 disabled:opacity-50"></div>
                      </label>
                    </div>

                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <h3 className="font-medium text-gray-900">Weekly Reports</h3>
                        <p className="text-sm text-gray-600">Get a weekly summary of your dining choices and recommendations</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={profile.weeklyReports}
                          disabled={!isEditing}
                          onChange={(e) => setProfile({...profile, weeklyReports: e.target.checked})}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600 disabled:opacity-50"></div>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Account Tab */}
              {activeTab === "account" && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Account Management</h2>
                  
                  <div className="space-y-6">
                    <div className="p-4 border border-gray-200 rounded-lg">
                      <h3 className="font-medium text-gray-900 mb-2">Change Password</h3>
                      <p className="text-sm text-gray-600 mb-4">Update your account password</p>
                      <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors">
                        Change Password
                      </button>
                    </div>

                    <div className="p-4 border border-gray-200 rounded-lg">
                      <h3 className="font-medium text-gray-900 mb-2">Export Data</h3>
                      <p className="text-sm text-gray-600 mb-4">Download your saved restaurants, dishes, and preferences</p>
                      <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors">
                        Export Data
                      </button>
                    </div>

                    <div className="p-4 border border-red-200 rounded-lg bg-red-50">
                      <h3 className="font-medium text-red-900 mb-2">Delete Account</h3>
                      <p className="text-sm text-red-700 mb-4">Permanently delete your account and all associated data</p>
                      <button className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors">
                        Delete Account
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              {isEditing && (
                <div className="flex justify-end space-x-4 mt-8 pt-6 border-t">
                  <button
                    onClick={handleCancel}
                    disabled={isSaving}
                    className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    {isSaving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

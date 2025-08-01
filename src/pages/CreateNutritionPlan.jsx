
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { NutritionPlan } from '@/api/entities';
import { AppConfig } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Plus,
  Edit,
  Trash2,
  Leaf,
  Apple,
  Beef,
  Droplets,
  Cookie,
  Clock,
  ArrowLeft,
  Save,
  X,
  FileDown,
  Lock
} from 'lucide-react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const NutritionPlanEditor = ({ onSave, onCancel }) => {
  const [appConfig, setAppConfig] = useState(null);
  const [planData, setPlanData] = useState({
    name: '',
    description: '',
    notes: '',
    daily_meals: [
      { meal_name: 'ארוחת בוקר', foods: [] }
    ]
  });
  const [selectedMealIndex, setSelectedMealIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('carbs');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const configs = await AppConfig.list();
      if (configs.length > 0) {
        setAppConfig(configs[0]);
      }
    } catch (error) {
      console.error("Error loading config:", error);
    }
  };

  const getFilteredFoods = () => {
    if (!appConfig?.food_distribution_lists?.[selectedCategory]) return [];
    
    const foods = appConfig.food_distribution_lists[selectedCategory]
      .split('\n')
      .filter(food => food.trim() !== '');
    
    if (!searchTerm) return foods;
    
    return foods.filter(food => 
      food.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const getCategoryLabel = (category) => {
    const labels = {
      carbs: 'פחמימות',
      protein: 'חלבונים',
      fats: 'שומנים',
      snacks: 'נשנושים',
      up_to_2_daily: 'עד 2 ביום'
    };
    return labels[category] || category;
  };

  const getCaloriesForCategory = (category) => {
    const calories = { carbs: 200, protein: 200, fats: 100, snacks: 100, up_to_2_daily: 0 };
    return calories[category] || 0;
  };

  const getProteinForCategory = (category) => {
    const protein = { carbs: 8, protein: 45, fats: 0, snacks: 2, up_to_2_daily: 0 };
    return protein[category] || 0;
  };

  const getCarbsForCategory = (category) => {
    const carbs = { carbs: 40, protein: 0, fats: 0, snacks: 20, up_to_2_daily: 0 };
    return carbs[category] || 0;
  };

  const getFatForCategory = (category) => {
    const fat = { carbs: 1, protein: 3, fats: 11, snacks: 3, up_to_2_daily: 0 };
    return fat[category] || 0;
  };

  const addFoodToMeal = (food, category) => {
    const newFood = {
      id: String(Date.now() + Math.random()),
      name: food,
      category: category,
      calories: getCaloriesForCategory(category),
      protein: getProteinForCategory(category),
      carbs: getCarbsForCategory(category),
      fat: getFatForCategory(category)
    };

    setPlanData(prev => ({
      ...prev,
      daily_meals: prev.daily_meals.map((meal, index) => 
        index === selectedMealIndex 
          ? { ...meal, foods: [...meal.foods, newFood] }
          : meal
      )
    }));
  };

  const removeFoodFromMeal = (foodId) => {
    setPlanData(prev => ({
      ...prev,
      daily_meals: prev.daily_meals.map((meal, index) => 
        index === selectedMealIndex 
          ? { ...meal, foods: meal.foods.filter(food => food.id !== foodId) }
          : meal
      )
    }));
  };

  const addMeal = () => {
    setPlanData(prev => ({
      ...prev,
      daily_meals: [...prev.daily_meals, { meal_name: `ארוחה ${prev.daily_meals.length + 1}`, foods: [] }]
    }));
  };

  const removeMeal = (mealIndex) => {
    if (planData.daily_meals.length <= 1) {
      alert("חייבת להיות לפחות ארוחה אחת");
      return;
    }
    setPlanData(prev => ({
      ...prev,
      daily_meals: prev.daily_meals.filter((_, index) => index !== mealIndex)
    }));
    
    if (selectedMealIndex === mealIndex) {
      setSelectedMealIndex(0);
    } else if (selectedMealIndex > mealIndex) {
      setSelectedMealIndex(prev => prev - 1);
    }
  };

  const updateMealName = (mealIndex, newName) => {
    setPlanData(prev => ({
      ...prev,
      daily_meals: prev.daily_meals.map((meal, index) => 
        index === mealIndex ? { ...meal, meal_name: newName } : meal
      )
    }));
  };

  const getMealTotals = (meal) => {
    return meal.foods.reduce((totals, food) => ({
      calories: totals.calories + food.calories,
      protein: totals.protein + food.protein,
      carbs: totals.carbs + food.carbs,
      fat: totals.fat + food.fat
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  };

  const getDailyTotals = () => {
    return planData.daily_meals.reduce((totals, meal) => {
      const mealTotals = getMealTotals(meal);
      return {
        calories: totals.calories + mealTotals.calories,
        protein: totals.protein + mealTotals.protein,
        carbs: totals.carbs + mealTotals.carbs,
        fat: totals.fat + mealTotals.fat
      };
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  };

  const handleSave = async () => {
    if (!planData.name.trim()) {
      alert('חובה למלא שם לתכנית');
      return;
    }

    setIsSaving(true);
    try {
      await onSave(planData);
    } catch (error) {
      console.error("Error saving nutrition plan:", error);
      alert('שגיאה בשמירת התכנית');
    } finally {
      setIsSaving(false);
    }
  };

  const dailyTotals = getDailyTotals();

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={onCancel}>
            <ArrowLeft className="w-4 h-4 ml-2" />
            חזרה
          </Button>
          <div>
            <h1 className="text-2xl font-bold">יצירת תכנית תזונה</h1>
            <p className="text-gray-600">צור תכנית תזונה אישית משלך</p>
          </div>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="gradient-primary text-white">
          <Save className="w-4 h-4 ml-2" />
          {isSaving ? 'שומר...' : 'שמור תכנית'}
        </Button>
      </div>

      {/* Plan Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>פרטי התכנית</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="plan-name">שם התכנית</Label>
            <Input
              id="plan-name"
              value={planData.name}
              onChange={(e) => setPlanData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="לדוגמה: תכנית ירידה במשקל"
              className="text-right"
              dir="rtl"
            />
          </div>
          <div>
            <Label htmlFor="plan-description">תיאור התכנית</Label>
            <Input
              id="plan-description"
              value={planData.description}
              onChange={(e) => setPlanData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="תיאור קצר של התכנית"
              className="text-right"
              dir="rtl"
            />
          </div>
          <div>
            <Label htmlFor="plan-notes">הערות כלליות</Label>
            <Textarea
              id="plan-notes"
              value={planData.notes}
              onChange={(e) => setPlanData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="הערות והנחיות כלליות לתכנית..."
              className="text-right h-24"
              dir="rtl"
            />
          </div>
        </CardContent>
      </Card>

      {/* Tabs for Meal Management */}
      <Tabs 
        value={String(selectedMealIndex)} 
        onValueChange={(value) => setSelectedMealIndex(Number(value))} 
        className="w-full"
        dir="rtl"
      >
        <div className="flex items-start justify-between mb-4 flex-wrap gap-y-2">
            <TabsList className="flex-wrap h-auto gap-1">
                {planData.daily_meals.map((meal, index) => (
                    <TabsTrigger key={index} value={String(index)} className="flex items-center gap-2">
                        {meal.meal_name}
                        <Badge variant="secondary">{getMealTotals(meal).calories} קל'</Badge>
                    </TabsTrigger>
                ))}
            </TabsList>
            <div className="flex items-center gap-2 shrink-0">
                <Button onClick={addMeal} variant="outline" size="sm">
                    <Plus className="w-4 h-4 ml-2" /> הוסף ארוחה
                </Button>
                {planData.daily_meals.length > 1 && (
                    <Button onClick={() => removeMeal(selectedMealIndex)} variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                         <X className="w-4 h-4" />
                    </Button>
                )}
            </div>
        </div>

        {planData.daily_meals.map((_, index) => (
          <TabsContent key={index} value={String(index)} className="mt-0 space-y-6">
            {/* Food Selection */}
            <Card>
              <CardHeader>
                <CardTitle>בחירת מזונות עבור {planData.daily_meals[selectedMealIndex]?.meal_name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Category Info - Right Side */}
                  <div className="space-y-4">
                    {/* Category Selection - Moved to Right */}
                    <div className="flex flex-col gap-2">
                      {[
                        { key: 'carbs', label: 'פחמימה', icon: Apple, color: 'text-orange-500' },
                        { key: 'protein', label: 'חלבון', icon: Beef, color: 'text-red-500' },
                        { key: 'fats', label: 'שומן', icon: Droplets, color: 'text-yellow-500' },
                        { key: 'snacks', label: 'נשנושים', icon: Cookie, color: 'text-purple-500' },
                        { key: 'up_to_2_daily', label: 'עד 2 ביום', icon: Clock, color: 'text-green-500' }
                      ].map(({ key, label, icon: Icon, color }) => (
                        <Button
                          key={key}
                          variant={selectedCategory === key ? "default" : "outline"}
                          onClick={() => setSelectedCategory(key)}
                          className="flex items-center gap-2 justify-start"
                        >
                          <Icon className={`w-4 h-4 ${color}`} />
                          {label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Food Selection - Left Side */}
                  <div className="lg:col-span-2 space-y-4">
                    {/* Search */}
                    <Input
                      placeholder={`חפש ב${getCategoryLabel(selectedCategory)}...`}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="text-right"
                      dir="rtl"
                    />

                    {/* Food List */}
                    <div className="border rounded-lg max-h-64 overflow-y-auto">
                      {getFilteredFoods().map((food, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border-b last:border-b-0 hover:bg-gray-50">
                          <span className="text-sm text-right flex-1">{food}</span>
                          <Button
                            size="sm"
                            onClick={() => addFoodToMeal(food, selectedCategory)}
                            className="gradient-primary text-white"
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Selected Foods for Current Meal */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Input
                      value={planData.daily_meals[selectedMealIndex]?.meal_name || ''}
                      onChange={(e) => updateMealName(selectedMealIndex, e.target.value)}
                      className="text-right text-lg font-semibold bg-transparent border-none p-0 h-auto focus-visible:ring-0"
                      dir="rtl"
                    />
                    <Edit className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="text-sm text-gray-600">
                    {(() => {
                      const mealTotals = getMealTotals(planData.daily_meals[selectedMealIndex] || { foods: [] });
                      return `${mealTotals.calories} קל' | ${mealTotals.protein}g ח' | ${mealTotals.carbs}g פ' | ${mealTotals.fat}g ש'`;
                    })()}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {planData.daily_meals[selectedMealIndex]?.foods.length > 0 ? (
                  <div className="space-y-2">
                    {planData.daily_meals[selectedMealIndex].foods.map((food, foodIndex) => (
                      <div key={food.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 bg-gray-400 text-white rounded-full flex items-center justify-center text-xs font-bold">
                            {foodIndex + 1}
                          </span>
                          <span className="text-sm font-medium">{food.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-xs text-gray-600 flex gap-2">
                            <span>{food.calories} קל'</span>
                            <span>{food.protein}g ח'</span>
                            <span>{food.carbs}g פ'</span>
                            <span>{food.fat}g ש'</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFoodFromMeal(food.id)}
                            className="text-red-500 hover:text-red-700 h-8 w-8"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Leaf className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>טרם נוספו מזונות לארוחה זו</p>
                    <p className="text-sm">בחר קטגוריה והוסף מזונות</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Unlimited Foods Section */}
      <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
        <CardContent className="p-6">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-green-800 mb-4 flex items-center justify-center gap-2">
              <span className="text-3xl">∞</span>
              ללא הגבלה
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-green-700">
              <div className="flex items-center justify-center gap-2 p-3 bg-white/50 rounded-lg">
                <span className="text-blue-500 text-xl">💧</span>
                <span className="font-medium">מים</span>
              </div>
              <div className="flex items-center justify-center gap-2 p-3 bg-white/50 rounded-lg">
                <span className="text-gray-500 text-xl">🥤</span>
                <span className="font-medium">סודה דיאט</span>
              </div>
              <div className="flex items-center justify-center gap-2 p-3 bg-white/50 rounded-lg">
                <span className="text-orange-500 text-xl">🧂</span>
                <span className="font-medium">תבלינים</span>
              </div>
              <div className="flex items-center justify-center gap-2 p-3 bg-white/50 rounded-lg">
                <span className="text-green-600 text-xl">🌿</span>
                <span className="font-medium">עשבי תיבול</span>
              </div>
              <div className="flex items-center justify-center gap-2 p-3 bg-white/50 rounded-lg">
                <span className="text-green-600 text-xl">🥗</span>
                <span className="font-medium">ירקות - עד 10 יחידות ביום</span>
              </div>
              <div className="flex items-center justify-center gap-2 p-3 bg-white/50 rounded-lg">
                <span className="text-green-500 text-xl">🌱</span>
                <span className="font-medium">מים עם נענע / לואיזה ועלים</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Daily Summary */}
      <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">סיכום תזונתי יומי</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <p className="text-2xl font-bold text-blue-600">{dailyTotals.calories}</p>
              <p className="text-sm text-gray-600">קלוריות</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <p className="text-2xl font-bold text-red-600">{dailyTotals.protein}g</p>
              <p className="text-sm text-gray-600">חלבון</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <p className="text-2xl font-bold text-orange-600">{dailyTotals.carbs}g</p>
              <p className="text-sm text-gray-600">פחמימות</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <p className="text-2xl font-bold text-yellow-600">{dailyTotals.fat}g</p>
              <p className="text-sm text-gray-600">שומן</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default function CreateNutritionPlan() {
  const [user, setUser] = useState(null);
  const [appConfig, setAppConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      setHasPermission(userData?.can_create_nutrition_plans || false);

      const configs = await AppConfig.list();
      if (configs.length > 0) {
        setAppConfig(configs[0]);
      }
    } catch (error) {
      console.error("Error checking permissions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (planData) => {
    try {
      await NutritionPlan.create(planData);
      alert('תכנית התזונה נשמרה בהצלחה!');
      navigate(createPageUrl("NutritionPlan"));
    } catch (error) {
      console.error("Error saving nutrition plan:", error);
      throw error;
    }
  };

  const handleCancel = () => {
    navigate(createPageUrl("NutritionPlan"));
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Leaf className="w-16 h-16 text-green-500 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">בודק הרשאות...</p>
        </div>
      </div>
    );
  }

  if (!hasPermission) {
    return (
      <div className="p-6">
        <Card className="text-center bg-orange-50 border-orange-200">
          <CardContent className="p-8">
            <Lock className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">אין הרשאה ליצירת תכניות תזונה</h2>
            <p className="text-gray-700 mb-6">תכונה זו אינה זמינה עבורך כרגע.</p>
            <p className="text-sm text-gray-500">פנה למנהל המערכת להפעלת התכונה.</p>
            <Button 
              onClick={handleCancel} 
              className="mt-4"
              variant="outline"
            >
              חזרה לתכנית התזונה
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <NutritionPlanEditor onSave={handleSave} onCancel={handleCancel} />
      </div>
    </div>
  );
}

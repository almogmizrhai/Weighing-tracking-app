import React, { useState, useEffect } from 'react';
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
  FileDown, // Added for PDF download
  Dumbbell
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const PrintablePlan = ({ plan, dailyTotals, appConfig }) => {
    if (!plan) return null;

    return (
        <div dir="rtl" className="p-8 font-sans bg-white min-h-screen">
            {/* Header Section */}
            <header className="flex items-center justify-between pb-8 mb-8 border-b-4 border-gradient-to-r from-orange-400 to-orange-600">
                <div className="text-right">
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">{appConfig?.app_name || 'JordanPro'}</h1>
                    <p className="text-xl text-orange-600 font-medium">תכנית תזונה אישית</p>
                    <p className="text-sm text-gray-500 mt-1">נוצר ב-{new Date().toLocaleDateString('he-IL')}</p>
                </div>
                {appConfig?.app_logo_url && (
                    <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl">
                        <img src={appConfig.app_logo_url} alt="Logo" className="h-20 object-contain" />
                    </div>
                )}
            </header>
            
            <main className="space-y-8">
                {/* Plan Title & Description */}
                <section className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border-r-4 border-blue-500">
                    <h2 className="text-2xl font-bold text-gray-800 mb-3 flex items-center gap-2">
                        <span className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm">📋</span>
                        {plan.name}
                    </h2>
                    {plan.description && <p className="text-gray-700 leading-relaxed">{plan.description}</p>}
                </section>

                {/* Daily Nutritional Summary */}
                <section className="bg-white border-2 border-gray-200 rounded-xl p-6 shadow-sm">
                    <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2 pb-3 border-b border-gray-200">
                        <span className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs">📊</span>
                        סיכום תזונתי יומי
                    </h3>
                    <div className="grid grid-cols-4 gap-6">
                        <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border-2 border-blue-200">
                            <div className="text-3xl font-bold text-blue-700">{dailyTotals.calories}</div>
                            <div className="text-sm font-medium text-blue-600 mt-1">קלוריות</div>
                        </div>
                        <div className="text-center p-4 bg-gradient-to-br from-red-50 to-red-100 rounded-lg border-2 border-red-200">
                            <div className="text-3xl font-bold text-red-700">{dailyTotals.protein}g</div>
                            <div className="text-sm font-medium text-red-600 mt-1">חלבון</div>
                        </div>
                        <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border-2 border-orange-200">
                            <div className="text-3xl font-bold text-orange-700">{dailyTotals.carbs}g</div>
                            <div className="text-sm font-medium text-orange-600 mt-1">פחמימות</div>
                        </div>
                        <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg border-2 border-yellow-200">
                            <div className="text-3xl font-bold text-yellow-700">{dailyTotals.fat}g</div>
                            <div className="text-sm font-medium text-yellow-600 mt-1">שומן</div>
                        </div>
                    </div>
                </section>
                
                {/* General Notes */}
                {plan.notes && (
                    <section className="bg-gradient-to-r from-amber-50 to-yellow-50 p-6 rounded-xl border-r-4 border-amber-400">
                        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <span className="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs">📝</span>
                            הערות והנחיות כלליות
                        </h3>
                        <div className="bg-white p-4 rounded-lg border border-amber-200">
                            <p className="whitespace-pre-wrap text-gray-700 leading-relaxed">{plan.notes}</p>
                        </div>
                    </section>
                )}

                {/* Meals Breakdown */}
                <section>
                    <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2 pb-3 border-b-2 border-gray-300">
                        <span className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs">🍽️</span>
                        פירוט ארוחות יומיות
                    </h3>
                    <div className="space-y-6">
                        {plan.daily_meals.map((meal, index) => {
                            const mealTotals = meal.foods.reduce((totals, food) => ({
                                calories: totals.calories + food.calories,
                                protein: totals.protein + food.protein,
                                carbs: totals.carbs + food.carbs,
                                fat: totals.fat + food.fat
                            }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

                            const mealColors = [
                                'from-rose-50 to-pink-50 border-rose-300',
                                'from-cyan-50 to-blue-50 border-cyan-300', 
                                'from-emerald-50 to-green-50 border-emerald-300',
                                'from-violet-50 to-purple-50 border-violet-300',
                                'from-orange-50 to-red-50 border-orange-300'
                            ];
                            const colorClass = mealColors[index % mealColors.length];

                            return (
                                <div key={index} className={`bg-gradient-to-r ${colorClass} p-6 rounded-xl border-2`}>
                                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
                                        <h4 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                            <span className="w-6 h-6 bg-gray-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                                                {index + 1}
                                            </span>
                                            {meal.meal_name}
                                        </h4>
                                        <div className="bg-white px-3 py-1 rounded-full border">
                                            <div className="flex gap-4 text-xs font-medium text-gray-700">
                                                <span className="text-blue-600">{mealTotals.calories} קל'</span>
                                                <span className="text-red-600">{mealTotals.protein}g ח'</span>
                                                <span className="text-orange-600">{mealTotals.carbs}g פ'</span>
                                                <span className="text-yellow-600">{mealTotals.fat}g ש'</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                                        <ul className="space-y-2">
                                            {meal.foods.map((food, foodIndex) => (
                                                <li key={food.id} className="flex items-start gap-2 text-gray-700 leading-relaxed">
                                                    <span className="w-5 h-5 bg-gray-400 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5 flex-shrink-0">
                                                        {foodIndex + 1}
                                                    </span>
                                                    <span>{food.name}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
                
                {/* Unlimited Foods Section */}
                <section className="bg-gradient-to-br from-emerald-50 to-green-50 p-6 rounded-xl border-2 border-emerald-300">
                    <h3 className="text-xl font-bold text-emerald-800 mb-4 flex items-center justify-center gap-2">
                        <span className="text-2xl">∞</span>
                        <span>מזונות ללא הגבלה</span>
                    </h3>
                    <div className="bg-white p-4 rounded-lg border border-emerald-200">
                        <div className="grid grid-cols-2 gap-3 text-emerald-700">
                            <ul className="space-y-2">
                                <li className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                                    <span className="font-medium">מים</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
                                    <span className="font-medium">סודה דיאט</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                                    <span className="font-medium">תבלינים</span>
                                </li>
                            </ul>
                            <ul className="space-y-2">
                                <li className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                                    <span className="font-medium">עשבי תיבול</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                                    <span className="font-medium">ירקות (עד 10 יחידות ביום)</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                    <span className="font-medium">מים בטעמים טבעיים</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="text-center pt-8 mt-12 border-t-2 border-gray-300">
                    <div className="text-gray-500 text-sm">
                        <p className="font-medium">תכנית זו נוצרה במערכת {appConfig?.app_name || 'JordanPro'}</p>
                        <p className="mt-1">לשאלות ויעוץ נוסף, פנה למאמן האישי שלך</p>
                    </div>
                </footer>
            </main>
        </div>
    );
};


const NutritionPlanEditor = ({ plan, onSave, onCancel }) => {
  const [planData, setPlanData] = useState({
    // Keep all properties from the original plan (like 'id')
    ...(plan || {}),
    // Ensure required fields have default values
    name: plan?.name || '',
    description: plan?.description || '',
    notes: plan?.notes || '',
    // Initialize daily meals structure
    daily_meals: plan?.daily_meals || [
      { meal_name: 'ארוחת בוקר', foods: [] },
      { meal_name: 'ארוחת צהריים', foods: [] },
      { meal_name: 'ארוחת ערב', foods: [] }
    ]
  });

  const [appConfig, setAppConfig] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('carbs');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMealIndex, setSelectedMealIndex] = useState(0);

  useEffect(() => {
    loadAppConfig();
  }, []);

  const loadAppConfig = async () => {
    try {
      const configs = await AppConfig.list();
      if (configs.length > 0) {
        setAppConfig(configs[0]);
      }
    } catch (error) {
      console.error("Error loading app config:", error);
    }
  };

  const handlePlanDataChange = (field, value) => {
    setPlanData(prev => ({ ...prev, [field]: value }));
  };

  const addMeal = () => {
    const newMeal = {
      meal_name: `ארוחה ${planData.daily_meals.length + 1}`,
      foods: []
    };
    setPlanData(prev => ({
      ...prev,
      daily_meals: [...prev.daily_meals, newMeal]
    }));
    setSelectedMealIndex(planData.daily_meals.length); // Select the newly added meal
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
    
    // Adjusted logic for selectedMealIndex after removal
    if (selectedMealIndex === mealIndex) {
      // If the currently selected meal is removed, select the first one.
      setSelectedMealIndex(0);
    } else if (selectedMealIndex > mealIndex) {
      // If a meal before the selected one is removed, decrement the index.
      setSelectedMealIndex(prev => prev - 1);
    }
  };

  // moveMealUp and moveMealDown functions are no longer used in the new UI,
  // so they can be optionally removed or just left unused.
  // For the sake of minimizing changes not explicitly requested to be removed,
  // and given they are not called anymore, they will be left.
  const moveMealUp = (mealIndex) => {
    if (mealIndex === 0) return; // Already the first meal

    setPlanData(prev => {
      const newMeals = [...prev.daily_meals];
      [newMeals[mealIndex - 1], newMeals[mealIndex]] = [newMeals[mealIndex], newMeals[mealIndex - 1]];
      return { ...prev, daily_meals: newMeals };
    });

    // Update the selected index
    if (selectedMealIndex === mealIndex) {
      setSelectedMealIndex(mealIndex - 1);
    } else if (selectedMealIndex === mealIndex - 1) {
      setSelectedMealIndex(mealIndex);
    }
  };

  const moveMealDown = (mealIndex) => {
    if (mealIndex === planData.daily_meals.length - 1) return; // Already the last meal

    setPlanData(prev => {
      const newMeals = [...prev.daily_meals];
      [newMeals[mealIndex], newMeals[mealIndex + 1]] = [newMeals[mealIndex + 1], newMeals[mealIndex]];
      return { ...prev, daily_meals: newMeals };
    });

    // Update the selected index
    if (selectedMealIndex === mealIndex) {
      setSelectedMealIndex(mealIndex + 1);
    } else if (selectedMealIndex === mealIndex + 1) {
      setSelectedMealIndex(mealIndex);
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

  const getCategoryFoods = (category) => {
    if (!appConfig?.food_distribution_lists) return [];
    const foodString = appConfig.food_distribution_lists[category] || '';
    return foodString.split('\n').filter(item => item.trim());
  };

  const getFilteredFoods = () => {
    const foods = getCategoryFoods(selectedCategory);
    if (!searchTerm.trim()) return foods.sort();
    return foods.filter(food =>
      food.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort();
  };

  const addFoodToMeal = (food, category) => {
    const newFood = {
      id: String(Date.now() + Math.random()), // FIX: Ensure ID is a string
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

  const removeFoodFromMeal = (mealIndex, foodId) => {
    setPlanData(prev => ({
      ...prev,
      daily_meals: prev.daily_meals.map((meal, index) =>
        index === mealIndex
          ? { ...meal, foods: meal.foods.filter(food => food.id !== foodId) }
          : meal
      )
    }));
  };

  const getCaloriesForCategory = (category) => {
    switch (category) {
      case 'carbs': return 200;
      case 'protein': return 200;
      case 'fats': return 100;
      case 'snacks': return 100;
      case 'up_to_2_daily': return 0;
      default: return 0;
    }
  };

  const getProteinForCategory = (category) => {
    switch (category) {
      case 'carbs': return 8;
      case 'protein': return 45;
      case 'fats': return 0;
      case 'snacks': return 2;
      case 'up_to_2_daily': return 0;
      default: return 0;
    }
  };

  const getCarbsForCategory = (category) => {
    switch (category) {
      case 'carbs': return 40;
      case 'protein': return 0;
      case 'fats': return 0;
      case 'snacks': return 20;
      case 'up_to_2_daily': return 0;
      default: return 0;
    }
  };

  const getFatForCategory = (category) => {
    switch (category) {
      case 'carbs': return 1;
      case 'protein': return 3;
      case 'fats': return 11;
      case 'snacks': return 3;
      case 'up_to_2_daily': return 0;
      default: return 0;
    }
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

  const getCategoryLabel = (category) => {
    const labels = {
      carbs: 'פחמימה',
      protein: 'חלבון',
      fats: 'שומן',
      snacks: 'נשנושים',
      up_to_2_daily: 'עד 2 ביום'
    };
    return labels[category] || category;
  };

  const getCategoryColor = (category) => {
    const colors = {
      carbs: 'bg-orange-100 text-orange-800',
      protein: 'bg-red-100 text-red-800',
      fats: 'bg-yellow-100 text-yellow-800',
      snacks: 'bg-purple-100 text-purple-800',
      up_to_2_daily: 'bg-green-100 text-green-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const handleSave = () => {
    if (!planData.name) {
      alert("שם התכנית הוא שדה חובה.");
      return;
    }
    onSave(planData);
  };
  
  const handlePrint = () => {
    window.print();
  };

  const dailyTotals = getDailyTotals();

  // Categories for the nutritional info display
  const categoriesForInfo = [
    { key: 'carbs', label: 'פחמימה' },
    { key: 'protein', label: 'חלבון' },
    { key: 'fats', label: 'שומן' },
    { key: 'snacks', label: 'נשנושים' },
    { key: 'up_to_2_daily', label: 'עד 2 ביום' }
  ];

  return (
    <>
      <div id="printable-plan-container" className="hidden print:block">
        <PrintablePlan plan={planData} dailyTotals={dailyTotals} appConfig={appConfig} />
      </div>

      <div className="space-y-6 print:hidden" dir="rtl">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="outline" onClick={onCancel}>
              <ArrowLeft className="w-4 h-4 ml-2" />
              חזור לרשימה
            </Button>
            <h1 className="text-3xl font-bold text-gray-900 mt-4">
              {plan?.id ? 'עריכת תכנית תזונה' : 'יצירת תכנית תזונה חדשה'}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handlePrint} variant="outline">
                <FileDown className="w-4 h-4 ml-2" />
                הורד PDF
            </Button>
            <Button onClick={handleSave} className="gradient-primary text-white">
              <Save className="w-4 h-4 ml-2" />
              שמור תכנית
            </Button>
          </div>
        </div>

        {/* Basic Info & Notes */}
        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="plan_name">שם התכנית *</Label>
                <Input
                  id="plan_name"
                  value={planData.name}
                  onChange={(e) => handlePlanDataChange('name', e.target.value)}
                  placeholder="לדוגמה: תכנית תזונה לירידה במשקל"
                  className="text-right"
                  dir="rtl"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="description">תיאור התכנית</Label>
              <Textarea
                id="description"
                value={planData.description}
                onChange={(e) => handlePlanDataChange('description', e.target.value)}
                placeholder="תאר את מטרות התכנית ולמי היא מיועדת..."
                rows={3}
                className="text-right"
                dir="rtl"
              />
            </div>
            <div>
                <Label htmlFor="notes">הערות כלליות (יופיע ב-PDF)</Label>
                <Textarea
                  id="notes"
                  value={planData.notes}
                  onChange={(e) => handlePlanDataChange('notes', e.target.value)}
                  placeholder="הערות חשובות, הנחיות כלליות, או מלל חופשי..."
                  rows={4}
                  className="text-right"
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
              <TabsList className="flex-wrap h-auto">
                  {planData.daily_meals.map((meal, index) => (
                      <TabsTrigger key={index} value={String(index)} className="flex items-center gap-2 mr-1">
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
                    <div className="flex items-center gap-3">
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
                        return (
                          <div className="flex gap-4 text-center">
                            <div>
                              <span className="font-bold text-blue-600">{mealTotals.calories}</span>
                              <span className="text-xs block">קלוריות</span>
                            </div>
                            <div>
                              <span className="font-bold text-red-600">{mealTotals.protein}g</span>
                              <span className="text-xs block">חלבון</span>
                            </div>
                            <div>
                              <span className="font-bold text-orange-600">{mealTotals.carbs}g</span>
                              <span className="text-xs block">פחמימות</span>
                            </div>
                            <div>
                              <span className="font-bold text-yellow-600">{mealTotals.fat}g</span>
                              <span className="text-xs block">שומן</span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {!planData.daily_meals[selectedMealIndex]?.foods?.length ? (
                    <p className="text-gray-500 text-center py-8">עדיין לא נבחרו מזונות לארוחה זו</p>
                  ) : (
                    <div className="space-y-2">
                      {planData.daily_meals[selectedMealIndex].foods.map((food) => (
                        <div key={food.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <Badge className={getCategoryColor(food.category)}>
                              {getCategoryLabel(food.category)}
                            </Badge>
                            <span className="text-sm">{food.name}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-xs text-gray-600 flex gap-2">
                              <span>{food.calories} קל'</span>
                              <span>{food.protein}g ח'</span>
                              <span>{food.carbs}g פ'</span>
                              <span>{food.fat}g ש'</span>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => removeFoodFromMeal(selectedMealIndex, food.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
        
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <CardContent className="p-6">
            <div className="text-center">
                <h3 className="text-lg font-semibold text-green-800 mb-2 flex items-center justify-center gap-2">
                <span className="text-3xl">∞</span>
                ללא הגבלה
                </h3>
                <p className="text-green-700">
                מים, סודה, תבלינים, עשבי תיבול, ירקות (עד 10 יחידות ביום), מים עם נענע/לואיזה ועלים
                </p>
            </div>
            </CardContent>
        </Card>

        {/* Daily Summary */}
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">סיכום יומי</CardTitle>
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
    </>
  );
};

const CARBS_SEED_DATA = "אורז בסמטי - 165 גרם מוכן / 55 גרם לפני בישול\nאורז לבן מבושל - 165 גרם מוכן / 55 גרם לפני בישול\nבורגול מבושל - 240 גרם\nבטטה - 180 גרם מוכן / 200 גרם לפני בישול\nגרגירי חומוס (מבושלים) - 122 גרם מוכן / 50 גרם לפני בישול\nגרנולה PROTEIN (תלמה) - 50 גרם\nדבש - 2 כפות + 2 כפיות = 31 גרם\nדפי אורז (מזרח מערב) - 7 דפים\nחלה מקמח לבן - 80 גרם / 2 ורבע פרוסות\nטורטיה קמח מלא - 1 וחצי יחידות (60 גרם)\nקובה בתוספת מרק וירקות - 2 קובה + 2 כוסות מרק\nקורנפלקס של אלופים (תלמה) - 53 גרם\nקינואה מבושלת - 165 גרם\nקמח מצה - 55 גרם\nלחם לבן - 60 גרם / 2 ורבע פרוסות\nלחם מלא - 3 פרוסות\nלחם קל - 3 פרוסות\nממרח חומוס (סלטי צבר) - 80 גרם\nמצת יהודה - 2 מצות שלמות\nעדשים ירוקות (מבושלות) - 172 גרם מוכן / 57 גרם לפני בישול\nעדשים כתומות (מבושלות) - 172 גרם מוכן / 57 גרם לפני בישול\nפיתה עד 100 קלוריות - 2 יחידות\nפיצה רגילה - משולש אחד\nפסטה - 130 גרם מוכן / 43 גרם לפני בישול\nפסטה מלאה - 155 גרם מוכן / 50 גרם לפני בישול\nפריכיות אורז מלא - 6 יחידות\nפתיתי תירס קלויים (רמי לוי) - 55 גרם\nקינואה מבושלת - 165 גרם\nשעועית לבנה (מבושלת) - 143 גרם מוכן / 55 גרם לפני בישול\nשיבולת שועל (קוואקר) - 59 גרם\nתפוח אדמה מבושל - 230 גרם מוכן / 250 גרם לפני בישול";

const PROTEIN_SEED_DATA = "אגוז מלך - 3 יחידות (15 גרם)\nאנטריקוט - 75 גרם מוכן / 107 גרם לפני בישול\nביצה קשה - 2 ביצים M\nבשר מס' 5 (צלי כתף בקר) מבושל - 90 גרם מוכן / 138 גרם לפני בישול\nבשר מס' 8 (שריר הזרוע) מבושל - 105 גרם מוכן / 162 גרם לפני בישול\nבשר מן הצומח - Seitan בטעם ברביקיו - טבע דלי - 175 גרם\nבשר מן הצומח - Seitan ברוטב טריאקי - טבע דלי - 117 גרם\nגבינה לבנה 5% - 200 גרם\nגבינה צהובה 15% - 4 פרוסות\nגבינה צהובה 28% - 2 פרוסות\nגבינה צהובה 5% - 4 וחצי פרוסות\nגבינה צהובה 9% - 3 וחצי פרוסות\nגבינה צפתית 5% - 155 גרם\nדג סלמון - 95 גרם מוכן / 119 גרם לפני בישול\nדק דק דק - פסטרמה בדבש טהור - זוגלובק - 206 גרם\nהמבורגר - 120 גרם מוכן / 171 גרם לפני בישול\nחביתה - 2 ביצים M\nחזה הודו - 150 גרם מוכן / 214 גרם לפני בישול\nחזה עוף - 120 גרם מוכן / 171 גרם לפני בישול\nחלב 1% - 498 מ\"ל / כוס = 240 מ\"ל\nחלב 3% - 330 מ\"ל / כוס = 240 מ\"ל\nטופו גולמי משק צוריאל - 140 גרם\nיוגורט פרו (טבעי) שטראוס - 290 גרם\nכרעיים עוף מפורק (שוק ומשולש) - 120 גרם מוכן / 160 גרם לפני בישול\nמשקה חלבון קפה / וניל (יטבתה) - 300 מ\"ל\nמשקה יוגורט חלבון שטראוס - 300 מ\"ל\nפילה אמנון (מושט) - 200 גרם מוכן / 250 גרם לפני בישול\nפילה בקר - 85 גרם מוכן / 113 גרם לפני בישול\nפיראוס - בולגרית 16% שומן מעודנת, תנובה - 104 גרם\nפיראוס - בולגרית 5% שומן מעודנת, תנובה - 197 גרם\nפרגית - 100 גרם מוכן / 143 גרם לפני בישול\nפסטרמה הודו בפפריקה - טירת צבי - 8 פרוסות (פרוסה = 15 גרם)\nפסטרמה מחזה הודו - דל שומן - עוף טוב - 11 פרוסות (פרוסה = 20 גרם)\nקוטג' 5% - 210 גרם\nסינטה - 100 גרם מוכן / 143 גרם לפני בישול\nסייטן שווארמה - טבע דלי - 125 גרם\nשימורי טונה - 110 גרם\nשניצל - 110 גרם מוכן / 138 גרם לפני בישול\nALTERNATiVE - טופו פיקנטי - 130 גרם\nBBQ NEW YORK - בורגר מן הצומח על האש - טבע דלי - 100 גרם\nPRO - משקה קפה / שוקולד אגוזים עם חלבון חלב 0% שומן, יטבתה - 500 מ\"ל";

const FATS_SEED_DATA = "אבוקדו - 60 גרם (כחצי אבוקדו)\nאגוז מלך - 3 יחידות (15 גרם)\nאגוז פקאן - 7 יחידות (14 גרם)\nבוטנים קלויים - 18 גרם\nזרעי צ'יה - 20 גרם (כף = 12.5 גרם)\nחלב קוקוס - 43 מ\"ל\nחמאת בוטנים טבעית - 2 כפיות (16 גרם)\nטחינה גולמית - כף (15 גרם)\nקשיו טבעי - 9 יחידות (18 גרם)\nשקד טבעי - 17 יחידות (17 גרם)\nשמן זית - כף (10 מ\"ל)\nשמן קוקוס - כף (10 מ\"ל)\nשמנת לבישול 9% יטבתה (קלאסי) - 90 מ\"ל";

const SNACKS_SEED_DATA = "אבטיח - 333 גרם\nאגס / קיווי - 165 גרם\nאוזן המן פרג - 22 גרם (אוזן המן שלמה - כ-28 גרם)\nאוזן המן שוקולד - 20 גרם (אוזן המן שלמה - כ-28 גרם)\nאננס / משמש - 200 גרם\nאפרסק - 237 גרם\nארטיק מסקרפונה תות עם שוקולד לבן נסטלה - 1 יחידה\nארטיק ריבת חלב נסטלה - 2 יחידות\nאשכולית אדומה - 235 גרם\nאשכולית צהובה - 300 גרם\nבייגלה שטוחים (עם מלח) - 30 גרם\nבמבה (שקית) - 15 גרם\nבננה - 112 גרם\nגלידל אייס מוקה / שוקולד - 2 יחידות\nדובדבן - 158 גרם\nענבים ירוקים / סגולים - 145 גרם\nלה פרוטה כל הטעמים (יחידה = עד 100 קלוריות) - 1 יחידה\nמלון - 295 גרם\nמנגו - 153 גרם\nמשקה שיבולת שועל - 1.8% שומן בתוספת סידן וויטמינים, Alpro Soya - כוס חד פעמית קר (240 מ\"ל)\nמשקה סויה קלאסי, משק צוריאל - כוס חד פעמית קר (240 מ\"ל)\nנקטרינה - 227 גרם\nסברס - 245 גרם\nסופגניה - 48 גרם (סופגנייה שלמה - כ-90 גרם)\nסלים דליס - חטיף דגנים מלאים מצופה שוקולד לבן - 1 יחידה (20 גרם)\nסלים דליס - חטיף דגנים מלאים מצופה שוקולד מריר - 1 יחידה (20 גרם)\nסלים דליס - חטיף דגנים מלאים מצופה שוקולד חלב - 1 יחידה (20 גרם)\nעוגיית אוריאו (רגילה) - 2 יחידות\nפופקורן מוכן (טבעי בהכנה ביתית) - 25 גרם\nפתיבר אסם קלאסי / עוגיית לוטוס - 3 יחידות\nקליק כריות - 18 גרם\nקלמנטינה - 212 גרם\nשוקולד השחר / נוטלה - כפית (18 גרם)\nשוקולד חלב / לבן - שורה (4 קוביות)\nשוקולד מריר 80% - 2 קוביות (20 גרם)\nשזיף - 215 גרם\nתות - 310 גרם\nתפוח אדום (עם קליפה) - 190 גרם\nתפוח ירוק (עם קליפה) - 175 גרם\nתפוז - 210 גרם\nתמר מג'הול - 36 גרם (יחידה = 17 גרם)\nALTERNATIVE BARISTA - משקה שיבולת שועל - 180 מ\"ל\nALTERNATIVE SOY DRINK - סויה במתיקות מופחתת - כוס חד פעמית קר (240 מ\"ל)";

const UP_TO_2_DAILY_SEED_DATA = "כוס אחת (חם או קר): קפה שחור / אספרסו / אמריקנו / זירו קולה / זירו ספרייט / פטל יכין מוכן\nכף אחת: רוטב סויה / טריאקי יאמאסה / קטשופ מופחתת סוכר / רוטב לייט לסלט\nכפית אחת: רסק עגבניות 28Bx, יכין בלבד / מיוקל 5% שומן, תלמה - כפית\nמנה ממתיק טבעי (עדיפות לסטיביה או סוויטנגו) - כפית סחוג";

export default function NutritionManagement() {
  const [nutritionPlans, setNutritionPlans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingPlan, setEditingPlan] = useState(null);
  const [appConfig, setAppConfig] = useState(null);
  const [defaultFoodData, setDefaultFoodData] = useState({
    carbs: '',
    protein: '',
    fats: '',
    snacks: '',
    up_to_2_daily: ''
  });
  const [isFoodTableInEditMode, setIsFoodTableInEditMode] = useState(false);
  const [foodSearchTerms, setFoodSearchTerms] = useState({
    carbs: '',
    protein: '',
    fats: '',
    snacks: '',
    up_to_2_daily: ''
  });

  useEffect(() => {
    loadPlans();
    loadAndSeedAppConfig();
  }, []);

  const loadPlans = async () => {
    setIsLoading(true);
    try {
      const plans = await NutritionPlan.list('-created_date');
      setNutritionPlans(plans);
    } catch (error) {
      console.error("Error loading nutrition plans:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadAndSeedAppConfig = async () => {
    try {
        let configs = await AppConfig.list();
        let config;
        let currentFoodData;

        if (configs.length === 0) {
            const newFoodData = {
                carbs: CARBS_SEED_DATA,
                protein: PROTEIN_SEED_DATA,
                fats: FATS_SEED_DATA,
                snacks: SNACKS_SEED_DATA,
                up_to_2_daily: UP_TO_2_DAILY_SEED_DATA
            };
            config = await AppConfig.create({ food_distribution_lists: newFoodData });
            currentFoodData = newFoodData;
        } else {
            config = configs[0];
            currentFoodData = config.food_distribution_lists || {};

            // If any data is missing, seed it
            const needsUpdate = !currentFoodData.carbs || !currentFoodData.protein || !currentFoodData.fats || !currentFoodData.snacks || !currentFoodData.up_to_2_daily;
            if (needsUpdate) {
                const updatedFoodData = {
                    ...currentFoodData,
                    carbs: currentFoodData.carbs || CARBS_SEED_DATA,
                    protein: currentFoodData.protein || PROTEIN_SEED_DATA,
                    fats: currentFoodData.fats || FATS_SEED_DATA,
                    snacks: currentFoodData.snacks || SNACKS_SEED_DATA,
                    up_to_2_daily: currentFoodData.up_to_2_daily || UP_TO_2_DAILY_SEED_DATA
                };
                await AppConfig.update(config.id, { food_distribution_lists: updatedFoodData });
                config.food_distribution_lists = updatedFoodData; // Update config object for state
                currentFoodData = updatedFoodData;
            }
        }

        setAppConfig(config);
        setDefaultFoodData({
            carbs: currentFoodData.carbs || '',
            protein: currentFoodData.protein || '',
            fats: currentFoodData.fats || '',
            snacks: currentFoodData.snacks || '',
            up_to_2_daily: currentFoodData.up_to_2_daily || ''
        });

    } catch (error) {
        console.error("Error loading or seeding app config:", error);
    }
  };

  const handleSavePlan = async (planData) => {
    if (!planData.name) {
        alert("שם התכנית הוא שדה חובה.");
        return;
    }

    try {
        if (planData.id) {
            await NutritionPlan.update(planData.id, planData);
        } else {
            await NutritionPlan.create(planData);
        }
        setEditingPlan(null);
        loadPlans();
    } catch(error) {
        console.error("Error saving nutrition plan:", error);
    }
  };

  const handleDeletePlan = async (planId) => {
    if (confirm('האם אתה בטוח שברצונך למחוק תכנית זו?')) {
      try {
        await NutritionPlan.delete(planId);
        loadPlans();
      } catch (error) {
        console.error("Error deleting nutrition plan:", error);
      }
    }
  };

  const handleSaveDefaultFoods = async () => {
    try {
      if (appConfig) {
        await AppConfig.update(appConfig.id, {
          ...appConfig,
          food_distribution_lists: defaultFoodData
        });
      } else {
        await AppConfig.create({
          food_distribution_lists: defaultFoodData
        });
      }
      alert('רשימת המזונות נשמרה בהצלחה!');
      loadAndSeedAppConfig(); // Re-load to ensure state is consistent with DB
      setIsFoodTableInEditMode(false); // Exit edit mode after saving
    } catch (error) {
      console.error("Error saving default foods:", error);
      alert('שגיאה בשמירת רשימת המזונות');
    }
  };

  const handleDefaultFoodChange = (field, value) => {
    setDefaultFoodData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFoodSearchChange = (field, value) => {
    setFoodSearchTerms(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const filterFoodItems = (foodString, searchTerm) => {
    if (!foodString) return [];
    const items = foodString.split('\n');
    if (!searchTerm.trim()) return items.sort();
    return items.filter(item =>
      item.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort();
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (editingPlan) {
    return (
        <div className="p-6 space-y-6">
            <NutritionPlanEditor
                plan={editingPlan}
                onSave={handleSavePlan}
                onCancel={() => setEditingPlan(null)}
            />
        </div>
    );
  }

  return (
    <div className="p-6 space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">ניהול תכניות תזונה</h1>
          <p className="text-gray-600 mt-1">יצירה ועריכה של תכניות תזונה מותאמות אישית</p>
        </div>
      </div>

      <Tabs defaultValue="plans" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="plans">
            <Leaf className="w-4 h-4 ml-2" />
            תכניות תזונה מובנות
          </TabsTrigger>
          <TabsTrigger value="food-distribution">
            <Apple className="w-4 h-4 ml-2" />
            טבלת אבות מזון
          </TabsTrigger>
        </TabsList>

        <TabsContent value="food-distribution">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">טבלת אבות מזון</h2>
                <p className="text-gray-600 mt-1">הגדר רשימות מזון ברירת מחדל לכל קטגוריה</p>
              </div>
              {isFoodTableInEditMode ? (
                <Button
                  onClick={handleSaveDefaultFoods}
                  className="gradient-primary text-white"
                >
                  <Save className="w-4 h-4 ml-2" />
                  שמור שינויים
                </Button>
              ) : (
                <Button
                  onClick={() => setIsFoodTableInEditMode(true)}
                  variant="outline"
                >
                  <Edit className="w-4 h-4 ml-2" />
                  ערוך טבלה
                </Button>
              )}
            </div>

            <Card>
              <CardContent className="p-6">
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead className="text-center font-bold">
                          <div className="flex items-center justify-center gap-2">
                            <Clock className="w-4 h-4 text-green-500" />
                            עד 2 ביום
                          </div>
                        </TableHead>
                        <TableHead className="text-center font-bold">
                          <div className="flex items-center justify-center gap-2">
                            <Cookie className="w-4 h-4 text-purple-500" />
                            נשנושים
                          </div>
                        </TableHead>
                        <TableHead className="text-center font-bold">
                          <div className="flex items-center justify-center gap-2">
                            <Droplets className="w-4 h-4 text-yellow-500" />
                            שומן
                          </div>
                        </TableHead>
                        <TableHead className="text-center font-bold">
                          <div className="flex items-center justify-center gap-2">
                            <Beef className="w-4 h-4 text-red-500" />
                            חלבון
                          </div>
                        </TableHead>
                        <TableHead className="text-center font-bold">
                          <div className="flex items-center justify-center gap-2">
                            <Apple className="w-4 h-4 text-orange-500" />
                            פחמימה
                          </div>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {/* Search Row */}
                      <TableRow className="bg-gray-25">
                        <TableCell className="p-2">
                          <Input
                            placeholder="חפש מוגבלים..."
                            value={foodSearchTerms.up_to_2_daily}
                            onChange={(e) => handleFoodSearchChange('up_to_2_daily', e.target.value)}
                            className="h-8 text-sm text-right"
                            dir="rtl"
                          />
                        </TableCell>
                        <TableCell className="p-2">
                          <Input
                            placeholder="חפש נשנושים..."
                            value={foodSearchTerms.snacks}
                            onChange={(e) => handleFoodSearchChange('snacks', e.target.value)}
                            className="h-8 text-sm text-right"
                            dir="rtl"
                          />
                        </TableCell>
                        <TableCell className="p-2">
                          <Input
                            placeholder="חפש שומנים..."
                            value={foodSearchTerms.fats}
                            onChange={(e) => handleFoodSearchChange('fats', e.target.value)}
                            className="h-8 text-sm text-right"
                            dir="rtl"
                          />
                        </TableCell>
                        <TableCell className="p-2">
                          <Input
                            placeholder="חפש חלבונים..."
                            value={foodSearchTerms.protein}
                            onChange={(e) => handleFoodSearchChange('protein', e.target.value)}
                            className="h-8 text-sm text-right"
                            dir="rtl"
                          />
                        </TableCell>
                        <TableCell className="p-2">
                          <Input
                            placeholder="חפש פחמימות..."
                            value={foodSearchTerms.carbs}
                            onChange={(e) => handleFoodSearchChange('carbs', e.target.value)}
                            className="h-8 text-sm text-right"
                            dir="rtl"
                          />
                        </TableCell>
                      </TableRow>

                      {/* Content Row */}
                      <TableRow>
                        <TableCell className="p-2 align-top">
                          {isFoodTableInEditMode ? (
                            <Textarea
                              value={defaultFoodData.up_to_2_daily}
                              onChange={(e) => handleDefaultFoodChange('up_to_2_daily', e.target.value)}
                              placeholder="רשום פריטים..."
                              rows={12}
                              className="w-full resize-none border-0 focus-visible:ring-0 text-right"
                              dir="rtl"
                            />
                          ) : (
                            <div className="p-2 space-y-2 text-sm h-[290px] overflow-y-auto text-right" dir="rtl">
                              {filterFoodItems(defaultFoodData.up_to_2_daily || '', foodSearchTerms.up_to_2_daily).map((item, index) => (
                                item.trim() && (
                                  <div key={index} className="pb-2 border-b border-gray-200 last:border-b-0 text-right">
                                    {item}
                                  </div>
                                )
                              ))}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="p-2 align-top">
                          {isFoodTableInEditMode ? (
                            <Textarea
                              value={defaultFoodData.snacks}
                              onChange={(e) => handleDefaultFoodChange('snacks', e.target.value)}
                              placeholder="רשום פריטים..."
                              rows={12}
                              className="w-full resize-none border-0 focus-visible:ring-0 text-right"
                              dir="rtl"
                            />
                          ) : (
                            <div className="p-2 space-y-2 text-sm h-[290px] overflow-y-auto text-right" dir="rtl">
                              {filterFoodItems(defaultFoodData.snacks || '', foodSearchTerms.snacks).map((item, index) => (
                                item.trim() && (
                                  <div key={index} className="pb-2 border-b border-gray-200 last:border-b-0 text-right">
                                    {item}
                                  </div>
                                )
                              ))}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="p-2 align-top">
                          {isFoodTableInEditMode ? (
                            <Textarea
                              value={defaultFoodData.fats}
                              onChange={(e) => handleDefaultFoodChange('fats', e.target.value)}
                              placeholder="רשום פריטים..."
                              rows={12}
                              className="w-full resize-none border-0 focus-visible:ring-0 text-right"
                              dir="rtl"
                            />
                          ) : (
                            <div className="p-2 space-y-2 text-sm h-[290px] overflow-y-auto text-right" dir="rtl">
                              {filterFoodItems(defaultFoodData.fats || '', foodSearchTerms.fats).map((item, index) => (
                                item.trim() && (
                                  <div key={index} className="pb-2 border-b border-gray-200 last:border-b-0 text-right">
                                    {item}
                                  </div>
                                )
                              ))}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="p-2 align-top">
                           {isFoodTableInEditMode ? (
                            <Textarea
                              value={defaultFoodData.protein}
                              onChange={(e) => handleDefaultFoodChange('protein', e.target.value)}
                              placeholder="רשום פריטים..."
                              rows={12}
                              className="w-full resize-none border-0 focus-visible:ring-0 text-right"
                              dir="rtl"
                            />
                           ) : (
                            <div className="p-2 space-y-2 text-sm h-[290px] overflow-y-auto text-right" dir="rtl">
                              {filterFoodItems(defaultFoodData.protein || '', foodSearchTerms.protein).map((item, index) => (
                                item.trim() && (
                                  <div key={index} className="pb-2 border-b border-gray-200 last:border-b-0 text-right">
                                    {item}
                                  </div>
                                )
                              ))}
                            </div>
                           )}
                        </TableCell>
                        <TableCell className="p-2 align-top">
                          {isFoodTableInEditMode ? (
                            <Textarea
                              value={defaultFoodData.carbs}
                              onChange={(e) => handleDefaultFoodChange('carbs', e.target.value)}
                              placeholder="רשום פריטים..."
                              rows={12}
                              className="w-full resize-none border-0 focus-visible:ring-0 text-right"
                              dir="rtl"
                            />
                          ) : (
                            <div className="p-2 space-y-2 text-sm h-[290px] overflow-y-auto text-right" dir="rtl">
                              {filterFoodItems(defaultFoodData.carbs || '', foodSearchTerms.carbs).map((item, index) => (
                                item.trim() && (
                                  <div key={index} className="pb-2 border-b border-gray-200 last:border-b-0 text-right">
                                    {item}
                                  </div>
                                )
                              ))}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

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
                      <span className="font-medium">סודה</span>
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
          </div>
        </TabsContent>

        <TabsContent value="plans">
          <div className="space-y-6">
            <div className="flex justify-start">
              <Button onClick={() => setEditingPlan({})} className="gradient-primary text-white">
                <Plus className="w-4 h-4 ml-2" />
                צור תכנית חדשה
              </Button>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">שם התכנית</TableHead>
                      <TableHead className="text-right">תיאור</TableHead>
                      <TableHead className="text-right">תאריך יצירה</TableHead>
                      <TableHead className="text-right">פעולות</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {nutritionPlans.map((plan) => (
                      <TableRow key={plan.id}>
                        <TableCell className="font-medium text-right">{plan.name}</TableCell>
                        <TableCell className="max-w-xs truncate text-right">{plan.description}</TableCell>
                        <TableCell className="text-right">{new Date(plan.created_date).toLocaleDateString('he-IL')}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-start">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingPlan(plan)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeletePlan(plan.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
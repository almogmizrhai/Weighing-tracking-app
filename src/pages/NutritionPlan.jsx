
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { NutritionPlan as NutritionPlanEntity } from '@/api/entities';
import { AppConfig } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Leaf,
  Target,
  Apple,
  Beef,
  Fish,
  Carrot,
  Egg,
  FileDown,
  Calculator,
  Utensils,
  PlusCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils'; // Imported createPageUrl from utils

const MealIcon = ({ name }) => {
    const lowerCaseName = name.toLowerCase();
    if (lowerCaseName.includes('בוקר')) return <Egg className="w-5 h-5 text-yellow-500" />;
    if (lowerCaseName.includes('צהריים')) return <Beef className="w-5 h-5 text-red-500" />;
    if (lowerCaseName.includes('ערב')) return <Fish className="w-5 h-5 text-blue-500" />;
    if (lowerCaseName.includes('ביניים')) return <Apple className="w-5 h-5 text-green-500" />;
    return <Utensils className="w-5 h-5 text-gray-500" />;
};

const PrintablePlan = ({ plan, dailyTotals, appConfig, displayMode }) => {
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

                {/* Daily Nutritional Summary - Only show if calories mode */}
                {displayMode === 'calories' && (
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
                )}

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
                                        {displayMode === 'calories' && (
                                            <div className="bg-white px-3 py-1 rounded-full border">
                                                <div className="flex gap-4 text-xs font-medium text-gray-700">
                                                    <span className="text-blue-600">{mealTotals.calories} קל'</span>
                                                    <span className="text-red-600">{mealTotals.protein}g ח'</span>
                                                    <span className="text-orange-600">{mealTotals.carbs}g פ'</span>
                                                    <span className="text-yellow-600">{mealTotals.fat}g ש'</span>
                                                </div>
                                            </div>
                                        )}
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

export default function NutritionPlan() {
  const [user, setUser] = useState(null);
  const [plan, setPlan] = useState(null);
  const [appConfig, setAppConfig] = useState(null);
  const [displayMode, setDisplayMode] = useState('portions'); // 'calories' or 'portions'
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      // Set display mode based on the SPECIFIC user's setting
      setDisplayMode(userData.nutrition_display_mode || 'portions');

      // Load app config (for logo, name, etc.)
      const configs = await AppConfig.list();
      if (configs.length > 0) {
        setAppConfig(configs[0]);
      }

      if (userData.assigned_nutrition_plan) {
        const planData = await NutritionPlanEntity.get(userData.assigned_nutrition_plan);
        setPlan(planData);
      }
    } catch (error) {
      console.error("Error loading nutrition plan:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getDailyTotals = () => {
    if (!plan?.daily_meals) return { calories: 0, protein: 0, carbs: 0, fat: 0 };

    return plan.daily_meals.reduce((totals, meal) => {
      const mealTotals = meal.foods.reduce((mealTotal, food) => ({
        calories: mealTotal.calories + food.calories,
        protein: mealTotal.protein + food.protein,
        carbs: mealTotal.carbs + food.carbs,
        fat: mealTotal.fat + food.fat
      }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

      return {
        calories: totals.calories + mealTotals.calories,
        protein: totals.protein + mealTotals.protein,
        carbs: totals.carbs + mealTotals.carbs,
        fat: totals.fat + mealTotals.fat
      };
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  };

  const handlePrint = () => {
    window.print();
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


  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Leaf className="w-16 h-16 text-green-500 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">טוען תכנית תזונה...</p>
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="p-6">
        <Card className="text-center">
          <CardContent className="p-8">
            <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">אין תכנית תזונה מוקצית</h2>
            <p className="text-gray-600 mb-6">עדיין לא הוקצתה לך תכנית תזונה אישית.</p>
            <p className="text-sm text-gray-500">פנה למאמן האישי שלך לקבלת תכנית מותאמת.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const dailyTotals = getDailyTotals();

  return (
    <>
      <div id="printable-plan-container" className="hidden print:block">
        <PrintablePlan plan={plan} dailyTotals={dailyTotals} appConfig={appConfig} displayMode={displayMode} />
      </div>

      <div className="p-6 bg-gray-50 min-h-screen print:hidden" dir="rtl">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{plan.name}</h1>
              <p className="text-gray-600 mt-1">{plan.description}</p>
            </div>
            <div className="flex items-center gap-2">
              {user?.can_create_nutrition_plans && (
                  <Button asChild>
                      <Link to={createPageUrl("CreateNutritionPlan")}>
                          <PlusCircle className="w-4 h-4 ml-2" />
                          צור תכנית חדשה
                      </Link>
                  </Button>
              )}
              {user?.can_create_nutrition_plans && (
                <div className="flex items-center gap-2 bg-white p-2 rounded-lg border">
                  <Button
                    variant={displayMode === 'portions' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setDisplayMode('portions')}
                    className="flex items-center gap-2"
                  >
                    <Utensils className="w-4 h-4" />
                    מנות
                  </Button>
                  <Button
                    variant={displayMode === 'calories' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setDisplayMode('calories')}
                    className="flex items-center gap-2"
                  >
                    <Calculator className="w-4 h-4" />
                    קלוריות
                  </Button>
                </div>
              )}
              <Button onClick={handlePrint} variant="outline">
                <FileDown className="w-4 h-4 ml-2" />
                הורד PDF
              </Button>
            </div>
          </div>

          {/* Daily Summary - Only show in calories mode */}
          {displayMode === 'calories' && (
            <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200 mb-6">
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
          )}

          {/* General Notes */}
          {plan.notes && (
            <Card className="bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200 mb-6">
              <CardHeader>
                <CardTitle className="text-amber-900">הערות והנחיות כלליות</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                  {plan.notes}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-6">
            {plan.daily_meals.map((meal, index) => {
              const mealTotals = meal.foods.reduce((totals, food) => ({
                calories: totals.calories + food.calories,
                protein: totals.protein + food.protein,
                carbs: totals.carbs + food.carbs,
                fat: totals.fat + food.fat
              }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

              return (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <MealIcon name={meal.meal_name} />
                        <span>{meal.meal_name}</span>
                      </div>
                      {displayMode === 'calories' && (
                        <div className="flex gap-4 text-sm">
                          <span className="text-blue-600 font-medium">{mealTotals.calories} קל'</span>
                          <span className="text-red-600 font-medium">{mealTotals.protein}g ח'</span>
                          <span className="text-orange-600 font-medium">{mealTotals.carbs}g פ'</span>
                          <span className="text-yellow-600 font-medium">{mealTotals.fat}g ש'</span>
                        </div>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {meal.foods.map((food, foodIndex) => (
                        <div key={food.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 bg-gray-400 text-white rounded-full flex items-center justify-center text-xs font-bold">
                              {foodIndex + 1}
                            </span>
                            <span className="text-sm font-medium">{food.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getCategoryColor(food.category)}>
                              {getCategoryLabel(food.category)}
                            </Badge>
                            {displayMode === 'calories' && (
                              <div className="text-xs text-gray-600 flex gap-2">
                                <span>{food.calories} קל'</span>
                                <span>{food.protein}g ח'</span>
                                <span>{food.carbs}g פ'</span>
                                <span>{food.fat}g ש'</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Unlimited Foods Section */}
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 mt-6">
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
        </div>
      </div>
    </>
  );
}

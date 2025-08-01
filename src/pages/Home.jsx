
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Goal } from '@/api/entities';
import { WeeklyCheckin } from '@/api/entities';
import { Task } from '@/api/entities'; // Added Task entity import
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Dumbbell,
  Target,
  CalendarCheck,
  TrendingUp,
  ImagePlus,
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  User as UserIcon,
  Circle, // Added Circle icon import
  MessageCircle // Added MessageCircle icon import
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import CreateGoalDialog from '../components/goals/CreateGoalDialog';

export default function Home() {
  const [user, setUser] = useState(null);
  const [goals, setGoals] = useState([]);
  const [tasks, setTasks] = useState([]); // Added tasks state
  const [lastCheckin, setLastCheckin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateGoalOpen, setIsCreateGoalOpen] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);

      await loadGoals(userData.id);
      await loadTasks(userData.id); // Added call to loadTasks

      // Load recent check-in
      const recentCheckins = await WeeklyCheckin.filter({ created_by: userData.email }, '-created_date', 1);
      if (recentCheckins.length > 0) {
        setLastCheckin(recentCheckins[0]);
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadGoals = async (userId) => {
      const userGoals = await Goal.filter({ user_id: userId, is_completed: false }, '-created_date', 3);
      setGoals(userGoals);
  }

  const loadTasks = async (userId) => { // Added loadTasks function
      const userTasks = await Task.filter({ user_id: userId, is_completed: false }, '-due_date', 3);
      setTasks(userTasks);
  }

  // QuickActionCard component definition has been removed as it's no longer used.

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">טוען דף הבית...</p>
          </div>
        </div>
      </div>
    );
  }

  const daysSinceCheckin = lastCheckin
    ? Math.floor((new Date() - new Date(lastCheckin.created_date)) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-orange-50 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header - BACK TO SIMPLE VERSION */}
        <div className="flex flex-col lg:flex-row-reverse items-start lg:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              שלום, {user?.full_name || 'משתמש יקר'}! 👋
            </h1>
            <p className="text-xl text-gray-600">איך אתה מרגיש היום? בוא נתחיל לעבוד על המטרות שלך</p>
          </div>
        </div>

      {/* Goals Section */}
      <div>
        {/* Changed flex-row to flex-row-reverse for RTL: h2 on right, button on left */}
        <div className="flex flex-row-reverse justify-between items-center mb-4">
          {/* Changed flex-row to flex-row-reverse for RTL: icon on right, text on left */}
          <h2 className="text-2xl font-bold flex flex-row-reverse items-center gap-2">
            <Target className="text-blue-500"/>
            היעדים הפעילים שלי
          </h2>
          <Button asChild variant="ghost">
             {/* Changed flex-row to flex-row-reverse for RTL: text on right, icon on left. Changed icon from ArrowLeft to ArrowRight */}
             <Link to={createPageUrl("Goals")} className="flex flex-row-reverse items-center gap-1">
                לכל היעדים <ArrowRight className="w-4 h-4" />
             </Link>
          </Button>
        </div>
        {goals.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-6">
            {goals.map(goal => (
              <Card key={goal.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{goal.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-3">{goal.description}</p>
                  <Progress value={goal.progress_percentage || 0} className="mb-2" />
                  {/* Changed flex-row to flex-row-reverse for RTL: progress on right, date on left */}
                  <div className="flex flex-row-reverse justify-between text-xs text-gray-500">
                    <span>{goal.progress_percentage || 0}% הושלם</span>
                    <span>יעד: {new Date(goal.target_date).toLocaleDateString('he-IL')}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center">
            <CardContent className="p-8">
              <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">לא הוגדרו לך יעדים פעילים</h3>
              <p className="text-gray-600 mb-4">צור יעד חדש כדי להתחיל לעקוב אחר ההתקדמות שלך</p>
              <Button onClick={() => setIsCreateGoalOpen(true)}>
                {/* Changed mr-2 to ml-2 for RTL icon placement (icon on the right of text) */}
                <Target className="w-4 h-4 ml-2" />
                צור יעד חדש
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Tasks Section */}
      <div>
        <div className="flex flex-row-reverse justify-between items-center mb-4">
          <h2 className="text-2xl font-bold flex flex-row-reverse items-center gap-2">
            <CheckSquare className="text-green-500"/>
            המשימות שלי
          </h2>
          <Button asChild variant="ghost">
             <Link to={createPageUrl("MyTasks")} className="flex flex-row-reverse items-center gap-1">
                לכל המשימות <ArrowRight className="w-4 h-4" />
             </Link>
          </Button>
        </div>
        {tasks.length > 0 ? (
             <Card>
                <CardContent className="p-4 space-y-3">
                    {tasks.map(task => (
                        <div key={task.id} className="flex items-center p-2 rounded-md hover:bg-gray-50">
                            <Circle className="w-4 h-4 text-gray-400 ml-3"/>
                            <div className="flex-1">
                                <p className="font-medium">{task.title}</p>
                                {task.due_date && (
                                    <p className="text-xs text-gray-500">
                                        יעד: {new Date(task.due_date).toLocaleDateString('he-IL')}
                                    </p>
                                )}
                            </div>
                            <Badge variant={task.priority === 'high' ? 'destructive' : 'secondary'}>{task.priority}</Badge>
                        </div>
                    ))}
                </CardContent>
            </Card>
        ) : (
            <Card>
              <CardContent className="p-6 text-center">
                <CheckSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">אין לך משימות פתוחות. כל הכבוד!</p>
              </CardContent>
            </Card>
        )}
      </div>

      {/* Weekly Summary */}
      {lastCheckin && (
        <Card className="bg-gradient-to-l from-green-50 to-blue-50 border-green-200">
          <CardHeader>
            {/* Changed flex-row to flex-row-reverse for RTL: icon on right, text on left */}
            <CardTitle className="flex flex-row-reverse items-center gap-2">
              <CalendarCheck className="text-green-500" />
              סיכום שבועי אחרון
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">משקל נוכחי</p>
                <p className="text-xl font-bold">{lastCheckin.weight} ק״ג</p>
              </div>
              {lastCheckin.what_went_well && (
                <div>
                  <p className="text-sm text-gray-600">מה הלך טוב</p>
                  <p className="text-sm">{lastCheckin.what_went_well.substring(0, 100)}...</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {user && (
          <CreateGoalDialog
            isOpen={isCreateGoalOpen}
            onClose={() => setIsCreateGoalOpen(false)}
            userId={user.id}
            onGoalCreated={() => loadGoals(user.id)}
          />
      )}
      </div>
    </div>
  );
}

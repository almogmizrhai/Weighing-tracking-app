import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Goal } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Target, Plus } from 'lucide-react';
import CreateGoalDialog from '../components/goals/CreateGoalDialog';
import { format, isPast } from 'date-fns';

export default function Goals() {
  const [user, setUser] = useState(null);
  const [goals, setGoals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateGoalOpen, setIsCreateGoalOpen] = useState(false);

  useEffect(() => {
    loadPageData();
  }, []);

  const loadPageData = async () => {
    setIsLoading(true);
    try {
      const userData = await User.me();
      setUser(userData);
      if (userData) {
        await loadGoals(userData.id);
      }
    } catch (error) {
      console.error("Error loading page data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadGoals = async (userId) => {
    const allGoals = await Goal.filter({ user_id: userId }, '-created_date');
    setGoals(allGoals);
  };
  
  const handleSubGoalToggle = async (goal, subGoalIndex) => {
    const updatedGoal = { ...goal };
    updatedGoal.sub_goals[subGoalIndex].completed = !updatedGoal.sub_goals[subGoalIndex].completed;

    const completedCount = updatedGoal.sub_goals.filter(sg => sg.completed).length;
    const totalCount = updatedGoal.sub_goals.length;
    updatedGoal.progress_percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    
    updatedGoal.is_completed = updatedGoal.progress_percentage === 100;

    try {
      await Goal.update(goal.id, { 
        sub_goals: updatedGoal.sub_goals, 
        progress_percentage: updatedGoal.progress_percentage,
        is_completed: updatedGoal.is_completed
      });
      loadGoals(user.id); // Reload goals to reflect changes
    } catch (error) {
      console.error("Error updating goal:", error);
    }
  };


  if (isLoading) {
    return <div className="p-6 text-center">טוען יעדים...</div>;
  }
  
  const activeGoals = goals.filter(g => !g.is_completed);
  const completedGoals = goals.filter(g => g.is_completed);

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Target className="w-8 h-8 text-orange-500" />
            היעדים שלי
        </h1>
        <Button onClick={() => setIsCreateGoalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            צור יעד חדש
        </Button>
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-4">יעדים פעילים</h2>
        {activeGoals.length > 0 ? (
          <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-6">
            {activeGoals.map(goal => (
              <Card key={goal.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle>{goal.title}</CardTitle>
                    <div className={`text-sm font-medium ${isPast(new Date(goal.target_date)) ? 'text-red-500' : 'text-gray-500'}`}>
                      יעד: {format(new Date(goal.target_date), 'dd/MM/yyyy')}
                    </div>
                  </div>
                  {goal.description && <p className="text-sm text-gray-600 pt-2">{goal.description}</p>}
                </CardHeader>
                <CardContent>
                  <Progress value={goal.progress_percentage || 0} className="mb-4" />
                  <div className="space-y-2">
                    <h4 className="font-medium">יעדי משנה:</h4>
                    {goal.sub_goals && goal.sub_goals.length > 0 ? (
                      goal.sub_goals.map((subGoal, index) => (
                        <div key={index} className="flex items-center space-x-2 space-x-reverse gap-2">
                          <Checkbox 
                            id={`${goal.id}-${index}`} 
                            checked={subGoal.completed}
                            onCheckedChange={() => handleSubGoalToggle(goal, index)}
                          />
                          <label 
                            htmlFor={`${goal.id}-${index}`} 
                            className={`text-sm font-medium leading-none cursor-pointer ${subGoal.completed ? 'line-through text-gray-500' : ''}`}
                          >
                            {subGoal.title}
                          </label>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500">לא הוגדרו יעדי משנה.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 px-4 border-2 border-dashed rounded-lg">
            <p className="text-gray-500">אין לך יעדים פעילים כרגע.</p>
            <Button variant="link" onClick={() => setIsCreateGoalOpen(true)}>צור את היעד הראשון שלך!</Button>
          </div>
        )}
      </div>

      <div>
          <h2 className="text-2xl font-semibold mb-4">יעדים שהושלמו</h2>
          {completedGoals.length > 0 ? (
              <div className="space-y-4">
                  {completedGoals.map(goal => (
                      <Card key={goal.id} className="bg-green-50 border-green-200">
                          <CardContent className="p-4">
                              <p className="font-medium line-through text-gray-600">{goal.title}</p>
                          </CardContent>
                      </Card>
                  ))}
              </div>
          ) : (
              <p className="text-gray-500">עדיין לא השלמת אף יעד. קדימה!</p>
          )}
      </div>
      
      {user && (
        <CreateGoalDialog 
          isOpen={isCreateGoalOpen}
          onClose={() => setIsCreateGoalOpen(false)}
          userId={user.id}
          onGoalCreated={() => loadGoals(user.id)}
        />
      )}
    </div>
  );
}
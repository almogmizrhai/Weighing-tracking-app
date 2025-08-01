import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Task } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { CheckSquare, Circle, Clock, Plus, Edit, Filter } from 'lucide-react';
import { format, isPast } from 'date-fns';
import { he } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import CreateTaskDialog from '../components/tasks/CreateTaskDialog';

export default function MyTasks() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    loadPageData();
  }, []);

  const loadPageData = async () => {
    setIsLoading(true);
    try {
      const userData = await User.me();
      setUser(userData);
      if (userData) {
        await loadTasks(userData.id);
      }
    } catch (error) {
      console.error("Error loading page data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadTasks = async (userId) => {
    const allTasks = await Task.filter({ user_id: userId }, '-created_date');
    setTasks(allTasks);
  };
  
  const onTaskCreated = () => {
      if(user) {
          loadTasks(user.id);
      }
      setEditingTask(null);
  }

  const handleTaskToggle = async (task) => {
    try {
      await Task.update(task.id, { is_completed: !task.is_completed });
      if (user) {
          loadTasks(user.id);
      }
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setIsCreateTaskOpen(true);
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'high':
        return <Badge variant="destructive">עדיפות גבוהה</Badge>;
      case 'medium':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">עדיפות בינונית</Badge>;
      case 'low':
        return <Badge variant="outline">עדיפות נמוכה</Badge>;
      default:
        return null;
    }
  };

  const getCategoryBadge = (category) => {
    const categories = {
      training: { label: 'אימונים', className: 'bg-blue-100 text-blue-800' },
      nutrition: { label: 'תזונה', className: 'bg-green-100 text-green-800' },
      admin: { label: 'מנהליות', className: 'bg-purple-100 text-purple-800' },
      personal: { label: 'אישיות', className: 'bg-orange-100 text-orange-800' },
      other: { label: 'אחר', className: 'bg-gray-100 text-gray-800' }
    };
    const cat = categories[category] || categories.other;
    return <Badge className={cat.className}>{cat.label}</Badge>;
  };

  const getTaskCardStyle = (task) => {
    if (!task.due_date) return {};
    
    const today = new Date();
    const dueDate = new Date(task.due_date);
    const isOverdue = isPast(dueDate) && !task.is_completed;
    
    if (isOverdue) {
      return {
        borderColor: '#ef4444',
        borderWidth: '2px',
        backgroundColor: '#fef2f2'
      };
    } else if (!task.is_completed) {
      return {
        borderColor: '#10b981',
        borderWidth: '2px',
        backgroundColor: '#f0fdf4'
      };
    }
    
    return {};
  };
  
  if (isLoading) {
    return <div className="p-6 text-center">טוען משימות...</div>;
  }

  const filteredTasks = categoryFilter === 'all' 
    ? tasks 
    : tasks.filter(task => task.category === categoryFilter);

  const activeTasks = filteredTasks.filter(t => !t.is_completed);
  const completedTasks = filteredTasks.filter(t => t.is_completed);

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen" dir="rtl">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <CheckSquare className="w-8 h-8 text-orange-500" />
            המשימות שלי
        </h1>
        <Button onClick={() => setIsCreateTaskOpen(true)}>
            <Plus className="w-4 h-4 ml-2" />
            צור משימה חדשה
        </Button>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-4">
        <Filter className="w-4 h-4 text-gray-500" />
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="סנן לפי קטגוריה" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">כל הקטגוריות</SelectItem>
            <SelectItem value="training">אימונים</SelectItem>
            <SelectItem value="nutrition">תזונה</SelectItem>
            <SelectItem value="admin">מנהליות</SelectItem>
            <SelectItem value="personal">אישיות</SelectItem>
            <SelectItem value="other">אחר</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="active">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="active">
                משימות פעילות ({activeTasks.length})
            </TabsTrigger>
            <TabsTrigger value="completed">
                משימות שהושלמו ({completedTasks.length})
            </TabsTrigger>
        </TabsList>
        <TabsContent value="active" className="mt-6">
            {activeTasks.length > 0 ? (
            <div className="space-y-4">
                {activeTasks.map(task => (
                <Card key={task.id} style={getTaskCardStyle(task)}>
                    <CardContent className="p-4 flex items-start gap-4">
                        <Checkbox 
                            className="mt-1"
                            checked={task.is_completed}
                            onCheckedChange={() => handleTaskToggle(task)}
                        />
                        <div className="flex-1">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <p className="font-medium">{task.title}</p>
                                    {task.description && <p className="text-sm text-gray-600 mt-1">{task.description}</p>}
                                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-500 flex-wrap">
                                        {getPriorityBadge(task.priority)}
                                        {getCategoryBadge(task.category)}
                                        {task.due_date && (
                                            <span className={`flex items-center gap-1 ${isPast(new Date(task.due_date)) ? 'text-red-500 font-medium' : 'text-green-600'}`}>
                                                <Clock className="w-4 h-4" />
                                                יעד: {format(new Date(task.due_date), 'd MMMM yyyy', { locale: he })}
                                            </span>
                                        )}
                                        {task.assigned_by && (
                                            <span className="text-xs text-blue-600">
                                                הוקצה על ידי מאמן
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleEditTask(task)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <Edit className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                ))}
            </div>
            ) : (
            <div className="text-center py-8 px-4 border-2 border-dashed rounded-lg">
                <p className="text-gray-500">אין לך משימות פעילות כרגע. כל הכבוד!</p>
            </div>
            )}
        </TabsContent>
        <TabsContent value="completed" className="mt-6">
             {completedTasks.length > 0 ? (
                <div className="space-y-4">
                    {completedTasks.map(task => (
                    <Card key={task.id} className="bg-gray-50">
                        <CardContent className="p-4 flex items-start gap-4">
                            <Checkbox 
                                className="mt-1"
                                checked={task.is_completed}
                                onCheckedChange={() => handleTaskToggle(task)}
                            />
                            <div className="flex-1">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <p className="font-medium line-through text-gray-500">{task.title}</p>
                                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                                            {getCategoryBadge(task.category)}
                                            {task.assigned_by && (
                                                <span className="text-xs text-blue-600">
                                                    הוקצה על ידי מאמן
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleEditTask(task)}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <Edit className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-8 px-4 border-2 border-dashed rounded-lg">
                    <p className="text-gray-500">עדיין לא השלמת אף משימה.</p>
                </div>
            )}
        </TabsContent>
      </Tabs>
      
      {user && (
          <CreateTaskDialog
            isOpen={isCreateTaskOpen}
            onClose={() => {
                setIsCreateTaskOpen(false);
                setEditingTask(null);
            }}
            userId={user.id}
            onTaskCreated={onTaskCreated}
            editTask={editingTask}
          />
      )}
    </div>
  );
}
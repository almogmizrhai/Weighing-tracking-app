
import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { User } from '@/api/entities';
import { Task } from '@/api/entities';
import { WeeklyCheckin } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

import {
  User as UserIcon,
  Edit,
  Save,
  Loader2,
  PlusCircle,
  ArrowLeft,
  MoreHorizontal,
  Trash2,
  Check,
  XIcon,
  TrendingUp,
  Scale,
  Ruler
} from 'lucide-react';

import CreateTaskDialog from '../components/tasks/CreateTaskDialog';

const getStatusBadge = (status) => {
    return status === 'active' 
     ? <Badge className="bg-green-100 text-green-800">פעיל</Badge>
     : <Badge className="bg-gray-200 text-gray-600">לא פעיל</Badge>;
};

const getRoleBadge = (role) => {
   const roles = {
     admin: { className: "bg-red-100 text-red-800", text: "מנהל" },
     staff: { className: "bg-blue-100 text-blue-800", text: "צוות" },
     user: { className: "bg-gray-100 text-gray-800", text: "משתמש" },
   };
   const { className, text } = roles[role] || roles.user;
   return <Badge variant="outline" className={className}>{text}</Badge>;
};

export default function UserProfile() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [checkins, setCheckins] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({});
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [creatorNames, setCreatorNames] = useState({});

  const location = useLocation();
  const navigate = useNavigate();

  const userId = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('id');
  }, [location.search]);

  useEffect(() => {
    if (userId) {
      loadData();
    }
  }, [userId]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [userData, userTasks, userCheckins] = await Promise.all([
        User.get(userId),
        Task.filter({ user_id: userId }, '-created_date'),
        WeeklyCheckin.filter({ user_id: userId }, '-created_date')
      ]);
      
      setUser(userData);
      setFormData(userData);
      setTasks(userTasks);
      setCheckins(userCheckins);

      // Fetch creator names for tasks
      const creatorIds = [...new Set(userTasks.map(t => t.assigned_by).filter(Boolean))];
      if (creatorIds.length > 0) {
        const creators = await User.filter({ id: { $in: creatorIds } });
        const names = creators.reduce((acc, creator) => {
          acc[creator.id] = creator.full_name;
          return acc;
        }, {});
        setCreatorNames(names);
      }

    } catch (error) {
      console.error("Error loading user profile data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const handleSave = async () => {
    setIsSaving(true);
    try {
      await User.update(userId, formData);
      setUser(formData);
      setEditMode(false);
    } catch (error) {
      console.error("Error saving user data:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateTask = () => {
    setTaskToEdit(null);
    setIsTaskDialogOpen(true);
  };

  const handleEditTask = (task) => {
    setTaskToEdit(task);
    setIsTaskDialogOpen(true);
  };
  
  const handleToggleTaskComplete = async (task) => {
    try {
        await Task.update(task.id, { is_completed: !task.is_completed });
        loadData();
    } catch(e) {
        console.error("Failed to toggle task", e);
    }
  };

  const openDeleteDialog = (task) => {
    setTaskToDelete(task);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await Task.delete(taskToDelete.id);
      loadData();
    } catch (error) {
      console.error("Failed to delete task:", error);
    } finally {
      setIsDeleteDialogOpen(false);
      setTaskToDelete(null);
    }
  };
  
  const getTaskRowClass = (task) => {
    if (task.is_completed) {
      return "bg-gray-100 text-gray-500 line-through";
    }
    if (task.due_date && new Date(task.due_date) < new Date()) {
      return "bg-red-50 text-red-700 font-medium";
    }
    if (task.due_date) {
        return "bg-green-50";
    }
    return "bg-white";
  };
  
  const chartData = useMemo(() => {
    return checkins.map(c => ({
        date: new Date(c.created_date).toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit' }),
        משקל: c.weight,
        מותניים: c.waist,
        ירכיים: c.hips,
      })).reverse();
  }, [checkins]);

  if (isLoading) {
    return <div className="p-6 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto" />טוען פרופיל...</div>;
  }

  if (!user) {
    return <div className="p-6 text-center">לא נמצא משתמש.</div>;
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-start justify-between">
            <div>
                <Button variant="ghost" onClick={() => navigate('/user-management')} className="mb-4">
                    <ArrowLeft className="w-4 h-4 ml-2" />
                    חזרה לניהול משתמשים
                </Button>
                <div className="flex items-center gap-4">
                    <UserIcon className="w-16 h-16 text-orange-500 bg-orange-100 p-3 rounded-full" />
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">{user.full_name}</h1>
                        <div className="flex items-center gap-2 mt-1">
                            {getRoleBadge(user.role)}
                            {getStatusBadge(user.status)}
                        </div>
                    </div>
                </div>
            </div>
            {!editMode ? (
                <Button onClick={() => setEditMode(true)}><Edit className="w-4 h-4 ml-2"/>ערוך פרופיל</Button>
            ) : (
                <div className="flex gap-2">
                    <Button variant="ghost" onClick={() => setEditMode(false)}>ביטול</Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin ml-2"/> : <Save className="w-4 h-4 ml-2"/>}
                        שמור שינויים
                    </Button>
                </div>
            )}
        </div>

        <Tabs defaultValue="details">
            <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="details">פרטים אישיים</TabsTrigger>
                <TabsTrigger value="tasks">ניהול משימות</TabsTrigger>
                <TabsTrigger value="progress">מעקב התקדמות</TabsTrigger>
                <TabsTrigger value="settings">הגדרות מתקדמות</TabsTrigger>
            </TabsList>
            
            <TabsContent value="details">
                 <Card>
                    <CardHeader><CardTitle>פרטי המשתמש</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div><Label>שם מלא</Label><Input value={formData.full_name || ''} onChange={(e) => handleInputChange('full_name', e.target.value)} disabled={!editMode} /></div>
                            <div><Label>אימייל</Label><Input value={formData.email || ''} disabled /></div>
                            <div><Label>טלפון</Label><Input value={formData.phone || ''} onChange={(e) => handleInputChange('phone', e.target.value)} disabled={!editMode} /></div>
                            <div><Label>גיל</Label><Input type="number" value={formData.age || ''} onChange={(e) => handleInputChange('age', parseInt(e.target.value) || 0)} disabled={!editMode} /></div>
                            <div>
                                <Label>יום צ'ק-אין שבועי</Label>
                                <Select 
                                    value={formData.checkin_day?.toString() || ''} 
                                    onValueChange={(value) => handleInputChange('checkin_day', parseInt(value))}
                                    disabled={!editMode}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="בחר יום בשבוע" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="0">יום ראשון</SelectItem>
                                        <SelectItem value="1">יום שני</SelectItem>
                                        <SelectItem value="2">יום שלישי</SelectItem>
                                        <SelectItem value="3">יום רביעי</SelectItem>
                                        <SelectItem value="4">יום חמישי</SelectItem>
                                        <SelectItem value="5">יום שישי</SelectItem>
                                        <SelectItem value="6">יום שבת</SelectItem>
                                    </SelectContent>
                                </Select>
                                {formData.checkin_day !== undefined && formData.checkin_day !== null && (
                                    <p className="text-sm text-gray-600 mt-1">
                                        המשתמש יוכל למלא צ'ק-אין בימי {['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'][formData.checkin_day]}
                                    </p>
                                )}
                            </div>
                            <div>
                                <Label>סטטוס</Label>
                                <Select 
                                    value={formData.status || 'active'} 
                                    onValueChange={(value) => handleInputChange('status', value)}
                                    disabled={!editMode}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">פעיל</SelectItem>
                                        <SelectItem value="inactive">לא פעיל</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                         </div>
                    </CardContent>
                </Card>
            </TabsContent>
            
            <TabsContent value="tasks">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>משימות</CardTitle>
                            <CardDescription>ניהול המשימות של {user.full_name}</CardDescription>
                        </div>
                        <Button onClick={handleCreateTask}><PlusCircle className="w-4 h-4 ml-2"/>הוסף משימה</Button>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[50px]">בוצע</TableHead>
                                    <TableHead>כותרת</TableHead>
                                    <TableHead>קטגוריה</TableHead>
                                    <TableHead>עדיפות</TableHead>
                                    <TableHead>תאריך יעד</TableHead>
                                    <TableHead>נוצר על ידי</TableHead>
                                    <TableHead className="text-right">פעולות</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                            {tasks.length > 0 ? tasks.map(task => (
                                <TableRow key={task.id} className={getTaskRowClass(task)}>
                                    <TableCell>
                                        <Checkbox checked={task.is_completed} onCheckedChange={() => handleToggleTaskComplete(task)} />
                                    </TableCell>
                                    <TableCell>{task.title}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{task.category}</Badge>
                                    </TableCell>
                                    <TableCell>{task.priority}</TableCell>
                                    <TableCell>{task.due_date ? new Date(task.due_date).toLocaleDateString('he-IL') : 'אין'}</TableCell>
                                    <TableCell>{creatorNames[task.assigned_by] || 'לא ידוע'}</TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon"><MoreHorizontal className="w-4 h-4" /></Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuItem onClick={() => handleEditTask(task)}>ערוך</DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => openDeleteDialog(task)} className="text-red-600">מחק</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow><TableCell colSpan="7" className="text-center h-24">אין משימות להצגה</TableCell></TableRow>
                            )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="progress">
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><TrendingUp className="text-blue-500" />גרף התקדמות</CardTitle>
                            <CardDescription>התקדמות מדדים לאורך זמן על בסיס צ'ק-אין שבועי.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" />
                                        <YAxis yAxisId="left" stroke="#8884d8" />
                                        <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                                        <Tooltip />
                                        <Legend />
                                        <Line yAxisId="left" type="monotone" dataKey="משקל" stroke="#8884d8" activeDot={{ r: 8 }} />
                                        <Line yAxisId="right" type="monotone" dataKey="מותניים" stroke="#82ca9d" />
                                        <Line yAxisId="right" type="monotone" dataKey="ירכיים" stroke="#ffc658" />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="text-center text-gray-500 py-8">אין נתוני צ'ק-אין להצגת גרף.</p>
                            )}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>היסטוריית צ'ק-אין</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>תאריך</TableHead>
                                        <TableHead><Scale className="inline-block ml-1 w-4 h-4"/>משקל</TableHead>
                                        <TableHead><Ruler className="inline-block ml-1 w-4 h-4"/>מותניים</TableHead>
                                        <TableHead><Ruler className="inline-block ml-1 w-4 h-4"/>ירכיים</TableHead>
                                        <TableHead>סיכום שבועי</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {checkins.length > 0 ? checkins.map(checkin => (
                                        <TableRow key={checkin.id}>
                                            <TableCell>{new Date(checkin.created_date).toLocaleDateString('he-IL')}</TableCell>
                                            <TableCell>{checkin.weight} ק"ג</TableCell>
                                            <TableCell>{checkin.waist || '-'} ס"מ</TableCell>
                                            <TableCell>{checkin.hips || '-'} ס"מ</TableCell>
                                            <TableCell className="max-w-sm truncate">{checkin.weekly_summary || 'אין סיכום'}</TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow><TableCell colSpan="5" className="text-center h-24">אין היסטוריית צ'ק-אין</TableCell></TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </TabsContent>

            <TabsContent value="settings">
                 <Card>
                    <CardHeader><CardTitle>הגדרות מתקדמות</CardTitle></CardHeader>
                    <CardContent>
                        {/* Placeholder for advanced settings */}
                        <p className="text-gray-500">כאן יופיעו הגדרות מתקדמות עבור המשתמש.</p>
                    </CardContent>
                </Card>
            </TabsContent>

        </Tabs>
      </div>
      
      {isTaskDialogOpen && (
          <CreateTaskDialog
            isOpen={isTaskDialogOpen}
            onClose={() => setIsTaskDialogOpen(false)}
            userId={userId}
            onTaskCreated={loadData}
            editTask={taskToEdit}
          />
      )}

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent dir="rtl">
            <AlertDialogHeader>
                <AlertDialogTitle>אישור מחיקת משימה</AlertDialogTitle>
                <AlertDialogDescription>האם אתה בטוח שברצונך למחוק את המשימה "{taskToDelete?.title}"? פעולה זו אינה הפיכה.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>ביטול</AlertDialogCancel>
                <AlertDialogAction onClick={confirmDeleteTask} className="bg-red-600 hover:bg-red-700">מחק</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}

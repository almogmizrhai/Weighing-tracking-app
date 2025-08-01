import React, { useState, useEffect } from 'react';
import { Exercise } from '@/api/entities';
import { AppConfig } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2,
  Play,
  MoreHorizontal
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function ExerciseLibrary() {
  const [exercises, setExercises] = useState([]);
  const [appConfig, setAppConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMuscleGroup, setFilterMuscleGroup] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [exerciseToDelete, setExerciseToDelete] = useState(null);

  const [newExercise, setNewExercise] = useState({
    name: '',
    muscle_group: '',
    difficulty: 'beginner',
    sets: 3,
    reps: '8-12',
    rest_time: 90,
    video_url: '',
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [exercisesData, configData] = await Promise.all([
        Exercise.list('-created_date'),
        AppConfig.list()
      ]);
      
      setExercises(exercisesData);
      setAppConfig(configData.length > 0 ? configData[0] : null);
    } catch (error) {
      console.error("Error loading exercise library data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateExercise = async () => {
    try {
      await Exercise.create(newExercise);
      setIsCreateDialogOpen(false);
      resetNewExercise();
      loadData();
    } catch (error) {
      console.error("Error creating exercise:", error);
    }
  };

  const handleEditExercise = (exercise) => {
    setSelectedExercise(exercise);
    setNewExercise({ ...exercise });
    setIsEditDialogOpen(true);
  };

  const handleUpdateExercise = async () => {
    try {
      await Exercise.update(selectedExercise.id, newExercise);
      setIsEditDialogOpen(false);
      setSelectedExercise(null);
      resetNewExercise();
      loadData();
    } catch (error) {
      console.error("Error updating exercise:", error);
    }
  };

  const handleDeleteTrigger = (exercise) => {
    setExerciseToDelete(exercise);
    setIsDeleteDialogOpen(true);
  };
  
  const confirmDelete = async () => {
    if (!exerciseToDelete) return;
    try {
      await Exercise.delete(exerciseToDelete.id);
      loadData();
    } catch (error) {
      console.error("Error deleting exercise:", error);
    } finally {
      setIsDeleteDialogOpen(false);
      setExerciseToDelete(null);
    }
  };

  const resetNewExercise = () => {
    setNewExercise({
      name: '',
      muscle_group: '',
      difficulty: 'beginner',
      sets: 3,
      reps: '8-12',
      rest_time: 90,
      video_url: '',
      notes: ''
    });
  };

  const filteredExercises = exercises.filter(exercise => {
    const matchesSearch = exercise.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMuscleGroup = filterMuscleGroup === 'all' || exercise.muscle_group === filterMuscleGroup;
    const matchesDifficulty = filterDifficulty === 'all' || exercise.difficulty === filterDifficulty;
    
    return matchesSearch && matchesMuscleGroup && matchesDifficulty;
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">ספריית תרגילים</h1>
          <p className="text-gray-600 mt-1">ניהול וארגון של כל התרגילים במערכת</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} className="gradient-primary text-white">
          <Plus className="w-4 h-4 mr-2" />
          הוסף תרגיל חדש
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="חפש תרגילים..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={filterMuscleGroup} onValueChange={setFilterMuscleGroup}>
          <SelectTrigger className="w-[200px]">
            <Filter className="w-4 h-4 ml-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">כל קבוצות השרירים</SelectItem>
            {appConfig?.muscle_groups?.map((group) => (
              <SelectItem key={group} value={group}>{group}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
          <SelectTrigger className="w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">כל הרמות</SelectItem>
            <SelectItem value="beginner">מתחיל</SelectItem>
            <SelectItem value="intermediate">בינוני</SelectItem>
            <SelectItem value="advanced">מתקדם</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Exercises Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>שם התרגיל</TableHead>
                <TableHead>קבוצת שריר</TableHead>
                <TableHead>רמת קושי</TableHead>
                <TableHead>סטים/חזרות</TableHead>
                <TableHead>מנוחה</TableHead>
                <TableHead>פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExercises.map((exercise) => (
                <TableRow key={exercise.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{exercise.name}</div>
                      {exercise.notes && (
                        <div className="text-sm text-gray-500 truncate max-w-[200px]">
                          {exercise.notes}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{exercise.muscle_group}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      className={
                        exercise.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
                        exercise.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }
                    >
                      {exercise.difficulty === 'beginner' ? 'מתחיל' :
                       exercise.difficulty === 'intermediate' ? 'בינוני' : 'מתקדם'}
                    </Badge>
                  </TableCell>
                  <TableCell>{exercise.sets} × {exercise.reps}</TableCell>
                  <TableCell>{Math.floor(exercise.rest_time / 60)}:{(exercise.rest_time % 60).toString().padStart(2, '0')}</TableCell>
                  <TableCell>
                    <AlertDialog>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-white border border-gray-200 shadow-lg z-50">
                          {exercise.video_url && (
                            <DropdownMenuItem 
                              onClick={() => window.open(exercise.video_url, '_blank')}
                              className="text-gray-900 hover:bg-gray-100 cursor-pointer"
                            >
                              <Play className="w-4 h-4 mr-2" />
                              צפה בסרטון
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem 
                            onClick={() => handleEditExercise(exercise)}
                            className="text-gray-900 hover:bg-gray-100 cursor-pointer"
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            ערוך תרגיל
                          </DropdownMenuItem>
                           <AlertDialogTrigger asChild>
                            <DropdownMenuItem 
                              onSelect={(e) => e.preventDefault()}
                              onClick={() => handleDeleteTrigger(exercise)}
                              className="text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              מחק תרגיל
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                        </DropdownMenuContent>
                      </DropdownMenu>
                       <AlertDialogContent className="bg-white border border-gray-200 shadow-xl">
                          <AlertDialogHeader>
                            <AlertDialogTitle>אישור מחיקה</AlertDialogTitle>
                            <AlertDialogDescription>
                              האם אתה בטוח שברצונך למחוק את התרגיל "{exerciseToDelete?.name}"? לא ניתן לשחזר פעולה זו.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="bg-gray-50 px-6 py-4 -mx-6 -mb-6 mt-6 border-t border-gray-200">
                            <AlertDialogCancel onClick={() => setExerciseToDelete(null)}>ביטול</AlertDialogCancel>
                            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 text-white hover:bg-red-700">מחק</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Exercise Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl bg-white">
          <DialogHeader>
            <DialogTitle>הוספת תרגיל חדש</DialogTitle>
             <DialogDescription>
              הוסף תרגיל חדש לספרייה. ניתן יהיה להשתמש בו בבניית תוכניות אימון.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">שם התרגיל *</Label>
                <Input
                  id="name"
                  value={newExercise.name}
                  onChange={(e) => setNewExercise(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="לדוגמה: שכיבות סמיכה"
                />
              </div>

              <div>
                <Label htmlFor="muscle_group">קבוצת שריר *</Label>
                <Select 
                  value={newExercise.muscle_group} 
                  onValueChange={(value) => setNewExercise(prev => ({ ...prev, muscle_group: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="בחר קבוצת שריר" />
                  </SelectTrigger>
                  <SelectContent>
                    {appConfig?.muscle_groups?.map((group) => (
                      <SelectItem key={group} value={group}>{group}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="difficulty">רמת קושי</Label>
                <Select 
                  value={newExercise.difficulty} 
                  onValueChange={(value) => setNewExercise(prev => ({ ...prev, difficulty: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">מתחיל</SelectItem>
                    <SelectItem value="intermediate">בינוני</SelectItem>
                    <SelectItem value="advanced">מתקדם</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label htmlFor="sets">סטים</Label>
                  <Input
                    id="sets"
                    type="number"
                    value={newExercise.sets}
                    onChange={(e) => setNewExercise(prev => ({ ...prev, sets: parseInt(e.target.value) }))}
                    min="1"
                  />
                </div>
                <div>
                  <Label htmlFor="reps">חזרות</Label>
                  <Input
                    id="reps"
                    value={newExercise.reps}
                    onChange={(e) => setNewExercise(prev => ({ ...prev, reps: e.target.value }))}
                    placeholder="8-12"
                  />
                </div>
                <div>
                  <Label htmlFor="rest_time">מנוחה (שניות)</Label>
                  <Input
                    id="rest_time"
                    type="number"
                    value={newExercise.rest_time}
                    onChange={(e) => setNewExercise(prev => ({ ...prev, rest_time: parseInt(e.target.value) }))}
                    min="30"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="video_url">קישור לסרטון (אופציונאלי)</Label>
                <Input
                  id="video_url"
                  value={newExercise.video_url}
                  onChange={(e) => setNewExercise(prev => ({ ...prev, video_url: e.target.value }))}
                  placeholder="https://youtube.com/..."
                />
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="notes">הערות והוראות ביצוע</Label>
            <Textarea
              id="notes"
              value={newExercise.notes}
              onChange={(e) => setNewExercise(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="הוראות מפורטות לביצוע התרגיל..."
              rows={3}
            />
          </div>

          <DialogFooter className="bg-gray-50 px-6 py-4 -mx-6 -mb-6 mt-6 border-t">
            <Button variant="outline" onClick={() => {
              setIsCreateDialogOpen(false);
              resetNewExercise();
            }}>
              ביטול
            </Button>
            <Button 
              onClick={handleCreateExercise}
              disabled={!newExercise.name || !newExercise.muscle_group}
              className="gradient-primary text-white"
            >
              הוסף תרגיל
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Exercise Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl bg-white">
          <DialogHeader>
            <DialogTitle>עריכת תרגיל</DialogTitle>
             <DialogDescription>
              עדכן את פרטי התרגיל. השינויים יחולו בכל המקומות בהם התרגיל מופיע.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit_name">שם התרגיל *</Label>
                <Input
                  id="edit_name"
                  value={newExercise.name}
                  onChange={(e) => setNewExercise(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="edit_muscle_group">קבוצת שריר *</Label>
                <Select 
                  value={newExercise.muscle_group} 
                  onValueChange={(value) => setNewExercise(prev => ({ ...prev, muscle_group: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {appConfig?.muscle_groups?.map((group) => (
                      <SelectItem key={group} value={group}>{group}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="edit_difficulty">רמת קושי</Label>
                <Select 
                  value={newExercise.difficulty} 
                  onValueChange={(value) => setNewExercise(prev => ({ ...prev, difficulty: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">מתחיל</SelectItem>
                    <SelectItem value="intermediate">בינוני</SelectItem>
                    <SelectItem value="advanced">מתקדם</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label htmlFor="edit_sets">סטים</Label>
                  <Input
                    id="edit_sets"
                    type="number"
                    value={newExercise.sets}
                    onChange={(e) => setNewExercise(prev => ({ ...prev, sets: parseInt(e.target.value) }))}
                    min="1"
                  />
                </div>
                <div>
                  <Label htmlFor="edit_reps">חזרות</Label>
                  <Input
                    id="edit_reps"
                    value={newExercise.reps}
                    onChange={(e) => setNewExercise(prev => ({ ...prev, reps: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="edit_rest_time">מנוחה (שניות)</Label>
                  <Input
                    id="edit_rest_time"
                    type="number"
                    value={newExercise.rest_time}
                    onChange={(e) => setNewExercise(prev => ({ ...prev, rest_time: parseInt(e.target.value) }))}
                    min="30"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="edit_video_url">קישור לסרטון</Label>
                <Input
                  id="edit_video_url"
                  value={newExercise.video_url}
                  onChange={(e) => setNewExercise(prev => ({ ...prev, video_url: e.target.value }))}
                />
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="edit_notes">הערות והוראות ביצוע</Label>
            <Textarea
              id="edit_notes"
              value={newExercise.notes}
              onChange={(e) => setNewExercise(prev => ({ ...prev, notes: e.target.value }))}
              rows={3}
            />
          </div>

          <DialogFooter className="bg-gray-50 px-6 py-4 -mx-6 -mb-6 mt-6 border-t">
            <Button variant="outline" onClick={() => {
              setIsEditDialogOpen(false);
              setSelectedExercise(null);
              resetNewExercise();
            }}>
              ביטול
            </Button>
            <Button 
              onClick={handleUpdateExercise}
              className="gradient-primary text-white"
            >
              שמור שינויים
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
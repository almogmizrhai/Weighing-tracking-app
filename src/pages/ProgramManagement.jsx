
import React, { useState, useEffect } from 'react';
import { TrainingProgram } from '@/api/entities';
import { Exercise } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Plus,
  Edit,
  Copy,
  Users,
  Calendar,
  Dumbbell,
  Target,
  MoreHorizontal,
  Search,
  Filter,
  BarChart3,
  Trash2,
  GripVertical,
  Clock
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
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
import ExerciseSelector from '../components/programs/ExerciseSelector';
import AssignUsersDialog from '../components/admin/AssignUsersDialog';

export default function ProgramManagement() {
  const [programs, setPrograms] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isExerciseSelectorOpen, setIsExerciseSelectorOpen] = useState(false);
  const [currentWorkoutDay, setCurrentWorkoutDay] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [isAssignUsersDialogOpen, setIsAssignUsersDialogOpen] = useState(false);
  const [programToAssign, setProgramToAssign] = useState(null);

  // Create Program State
  const [newProgram, setNewProgram] = useState({
    name: '',
    description: '',
    duration_weeks: 4,
    structure_type: 'days',
    workout_structure: [],
    is_template: false
  });

  const structureTypes = [
    { value: 'days', label: 'לפי ימים בשבוע', icon: Calendar },
    { value: 'muscle_groups', label: 'לפי קבוצות שרירים', icon: Dumbbell },
    { value: 'workout_types', label: 'לפי סוג אימון', icon: Target }
  ];

  const workoutDays = [
    'יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי',
    'יום חמישי', 'יום שישי', 'יום שבת'
  ];

  const muscleGroups = [
    'חזה', 'גב עליון', 'גב תחתון', 'כתפיים', 'ביצפס', 'טריצפס',
    'רגליים קדמיות', 'רגליים אחוריות', 'עגלים', 'בטן', 'ליבה'
  ];

  const workoutTypes = [
    'אימון כוח', 'אימון קרדיו', 'אימון פונקציונאלי', 'יוגה',
    'פילאטיס', 'אימון גמישות', 'אימון HIIT'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [programsData, exercisesData, usersData] = await Promise.all([
        TrainingProgram.list('-created_date'),
        Exercise.list(),
        User.filter({ role: 'user' }) // Changed to filter only by role 'user'
      ]);

      // Count assigned users for each program by checking user data
      const programsWithUserCounts = programsData.map(program => ({
        ...program,
        assigned_users_count: usersData.filter(user => user.assigned_program === program.id).length
      }));

      setPrograms(programsWithUserCounts);
      setExercises(exercisesData);
      setUsers(usersData);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const initializeWorkoutStructure = (structureType) => {
    let options = [];
    switch (structureType) {
      case 'days':
        options = workoutDays;
        break;
      case 'muscle_groups':
        options = muscleGroups;
        break;
      case 'workout_types':
        options = workoutTypes;
        break;
      default:
        options = [];
    }

    return options.map(option => ({
      day_name: option,
      exercises: []
    }));
  };

  const handleCreateProgram = async () => {
    try {
      if (!newProgram.workout_structure.length) {
        newProgram.workout_structure = initializeWorkoutStructure(newProgram.structure_type);
      }

      await TrainingProgram.create(newProgram);
      setIsCreateDialogOpen(false);
      resetNewProgram();
      loadData();
    } catch (error) {
      console.error("Error creating program:", error);
    }
  };

  const resetNewProgram = () => {
    setNewProgram({
      name: '',
      description: '',
      duration_weeks: 4,
      structure_type: 'days',
      workout_structure: [],
      is_template: false
    });
  };

  const handleDuplicateProgram = async (program) => {
    try {
      const duplicatedProgram = {
        name: `${program.name} - עותק`,
        description: program.description,
        duration_weeks: program.duration_weeks,
        structure_type: program.structure_type,
        workout_structure: program.workout_structure || [],
        is_template: program.is_template,
        // The assigned_users field is now managed on the User entity directly, not via the program
      };
      await TrainingProgram.create(duplicatedProgram);
      loadData();
    } catch (error) {
      console.error("Error duplicating program:", error);
    }
  };

  const handleEditProgram = (program) => {
    setSelectedProgram(program);
    setNewProgram({
      ...program,
      structure_type: program.structure_type || 'days', // Add default if missing
      workout_structure: program.workout_structure || initializeWorkoutStructure(program.structure_type || 'days')
    });
    setIsEditDialogOpen(true);
  };

  const handleAssignUsers = (program) => {
    setProgramToAssign(program);
    setIsAssignUsersDialogOpen(true);
  };

  const handleAssignUsersDialogClose = (updated) => {
    setIsAssignUsersDialogOpen(false);
    setProgramToAssign(null);
    if (updated) {
      loadData(); // Refresh the programs list to show updated user counts
    }
  };

  const handleUpdateProgram = async () => {
    try {
      await TrainingProgram.update(selectedProgram.id, newProgram);
      setIsEditDialogOpen(false);
      setSelectedProgram(null);
      resetNewProgram();
      loadData();
    } catch (error) {
      console.error("Error updating program:", error);
    }
  };

  const handleDeleteProgram = async (programId) => {
    try {
      await TrainingProgram.delete(programId);
      loadData();
    } catch (error) {
      console.error("Error deleting program:", error);
      alert("שגיאה במחיקת התוכנית. ודא שאין משתמשים המשויכים אליה.");
    }
  };

  const addExercisesToWorkoutDay = (dayIndex, exercises) => {
    const updatedStructure = [...newProgram.workout_structure];
    const currentExercises = updatedStructure[dayIndex].exercises;

    // Add order to new exercises
    const exercisesWithOrder = exercises.map((exercise, index) => ({
      ...exercise,
      order: currentExercises.length + index
    }));

    updatedStructure[dayIndex].exercises = [...currentExercises, ...exercisesWithOrder];

    setNewProgram(prev => ({
      ...prev,
      workout_structure: updatedStructure
    }));
  };

  const removeExerciseFromDay = (dayIndex, exerciseIndex) => {
    const updatedStructure = [...newProgram.workout_structure];
    updatedStructure[dayIndex].exercises.splice(exerciseIndex, 1);

    // Reorder remaining exercises
    updatedStructure[dayIndex].exercises.forEach((exercise, index) => {
      exercise.order = index;
    });

    setNewProgram(prev => ({
      ...prev,
      workout_structure: updatedStructure
    }));
  };

  const filteredPrograms = programs.filter(program => {
    const matchesSearch = program.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         program.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' ||
                         (filterType === 'templates' && program.is_template) ||
                         (filterType === 'active' && !program.is_template);
    return matchesSearch && matchesFilter;
  });

  const renderWorkoutStructureBuilder = () => {
    if (!newProgram.workout_structure.length) {
      return (
        <div className="text-center py-8">
          <Button
            onClick={() => {
              const structure = initializeWorkoutStructure(newProgram.structure_type);
              setNewProgram(prev => ({ ...prev, workout_structure: structure }));
            }}
            className="gradient-primary text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            התחל בניית תוכנית
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <Label>בניית התוכנית</Label>
        <div className="grid gap-4">
          {newProgram.workout_structure.map((workoutDay, dayIndex) => (
            <Card key={dayIndex} className="border-2">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{workoutDay.day_name}</CardTitle>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setCurrentWorkoutDay(dayIndex);
                      setIsExerciseSelectorOpen(true);
                    }}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    הוסף תרגיל
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {workoutDay.exercises.length === 0 ? (
                  <div className="text-center py-6 text-gray-500">
                    <Dumbbell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p>טרם נוספו תרגילים</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {workoutDay.exercises.map((exercise, exerciseIndex) => (
                      <div key={exerciseIndex} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                        <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
                        <div className="flex-1">
                          <h4 className="font-medium">{exercise.exercise_name}</h4>
                          <div className="flex gap-4 text-sm text-gray-600 mt-1">
                            <span>{exercise.sets} סטים</span>
                            <span>{exercise.reps} חזרות</span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {Math.floor(exercise.rest_seconds / 60)}:{(exercise.rest_seconds % 60).toString().padStart(2, '0')}
                            </span>
                          </div>
                          {exercise.notes && (
                            <p className="text-sm text-gray-500 mt-1">{exercise.notes}</p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeExerciseFromDay(dayIndex, exerciseIndex)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">ניהול תוכניות אימון</h1>
          <p className="text-gray-600 mt-1">יצירה, עריכה והקצאה של תוכניות אימון מותאמות אישית</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} className="gradient-primary text-white">
          <Plus className="w-4 h-4 mr-2" />
          צור תוכנית חדשה
        </Button>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="חפש תוכניות..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[200px]">
            <Filter className="w-4 h-4 ml-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">כל התוכניות</SelectItem>
            <SelectItem value="active">תוכניות פעילות</SelectItem>
            <SelectItem value="templates">תבניות בלבד</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Programs Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>שם התוכנית</TableHead>
                <TableHead>משך (שבועות)</TableHead>
                <TableHead>מבנה</TableHead>
                <TableHead>סטטוס</TableHead>
                <TableHead>משתמשים מוקצים</TableHead>
                <TableHead>פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPrograms.map((program) => (
                <TableRow key={program.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{program.name}</div>
                      <div className="text-sm text-gray-500">{program.description}</div>
                    </div>
                  </TableCell>
                  <TableCell>{program.duration_weeks}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {structureTypes.find(st => st.value === program.structure_type)?.label || 'לא מוגדר'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {program.is_template ? (
                      <Badge className="bg-purple-100 text-purple-800">תבנית</Badge>
                    ) : (
                      <Badge className="bg-green-100 text-green-800">פעילה</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      <Users className="w-3 h-3 mr-1" />
                      {program.assigned_users_count || 0}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <AlertDialog>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-white border border-gray-200 shadow-lg z-50">
                          <DropdownMenuItem
                            onClick={() => handleEditProgram(program)}
                            className="text-gray-900 hover:bg-gray-100 cursor-pointer"
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            ערוך תוכנית
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDuplicateProgram(program)}
                            className="text-gray-900 hover:bg-gray-100 cursor-pointer"
                          >
                            <Copy className="w-4 h-4 mr-2" />
                            שכפל תוכנית
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleAssignUsers(program)}
                            className="text-gray-900 hover:bg-gray-100 cursor-pointer"
                          >
                            <Users className="w-4 h-4 mr-2" />
                            הקצה למשתמשים
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => alert('תכונה זו תהיה זמינה בקרוב')}
                            className="text-gray-900 hover:bg-gray-100 cursor-pointer"
                          >
                            <BarChart3 className="w-4 h-4 mr-2" />
                            צפה בסטטיסטיקות
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <AlertDialogTrigger asChild>
                             <DropdownMenuItem
                                onSelect={(e) => e.preventDefault()} // Prevent dropdown from closing immediately
                                className="text-red-600 hover:bg-red-50 cursor-pointer focus:text-red-600 focus:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                מחק תוכנית
                              </DropdownMenuItem>
                          </AlertDialogTrigger>
                        </DropdownMenuContent>
                      </DropdownMenu>
                       <AlertDialogContent className="bg-white border border-gray-200 shadow-xl">
                          <AlertDialogHeader>
                              <AlertDialogTitle className="text-xl font-bold text-gray-900">האם אתה בטוח?</AlertDialogTitle>
                              <AlertDialogDescription className="text-gray-600">
                                  פעולה זו תמחק את התוכנית "{program.name}" לצמיתות. לא ניתן לשחזר את הפעולה.
                              </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="bg-gray-50 px-6 py-4 -mx-6 -mb-6 mt-6 border-t border-gray-200">
                              <AlertDialogCancel className="text-gray-900 border-gray-300 hover:bg-gray-100">ביטול</AlertDialogCancel>
                              <AlertDialogAction
                                  onClick={() => handleDeleteProgram(program.id)}
                                  className="bg-red-600 text-white hover:bg-red-700"
                              >
                                  כן, מחק
                              </AlertDialogAction>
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

      {/* Create Program Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto bg-white">
          <DialogHeader>
            <DialogTitle>יצירת תוכנית אימון חדשה</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="program_name">שם התוכנית *</Label>
                <Input
                  id="program_name"
                  value={newProgram.name}
                  onChange={(e) => setNewProgram(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="לדוגמה: תוכנית כוח למתחילים"
                />
              </div>
              <div>
                <Label htmlFor="duration">משך בשבועות *</Label>
                <Input
                  id="duration"
                  type="number"
                  value={newProgram.duration_weeks}
                  onChange={(e) => setNewProgram(prev => ({ ...prev, duration_weeks: parseInt(e.target.value, 10) }))}
                  min="1"
                  max="52"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="description">תיאור התוכנית</Label>
              <Textarea
                id="description"
                value={newProgram.description}
                onChange={(e) => setNewProgram(prev => ({ ...prev, description: e.target.value }))}
                placeholder="תאר את יעדי התוכנית ולמי היא מיועדת..."
                rows={3}
              />
            </div>

            {/* Structure Type Selection */}
            <div>
              <Label>מבנה התוכנית *</Label>
              <Select
                value={newProgram.structure_type}
                onValueChange={(value) => setNewProgram(prev => ({
                  ...prev,
                  structure_type: value,
                  workout_structure: [] // Reset structure when type changes
                }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="בחר מבנה תוכנית" />
                </SelectTrigger>
                <SelectContent>
                  {structureTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <type.icon className="w-4 h-4" />
                        {type.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Structure Builder */}
            {newProgram.structure_type && renderWorkoutStructureBuilder()}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsCreateDialogOpen(false);
              resetNewProgram();
            }}>
              ביטול
            </Button>
            <Button
              onClick={handleCreateProgram}
              className="gradient-primary text-white"
              disabled={!newProgram.name || !newProgram.structure_type}
            >
              צור תוכנית
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Program Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto bg-white">
          <DialogHeader>
            <DialogTitle>עריכת תוכנית אימון</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit_program_name">שם התוכנית *</Label>
                <Input
                  id="edit_program_name"
                  value={newProgram.name}
                  onChange={(e) => setNewProgram(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="לדוגמה: תוכנית כוח למתחילים"
                />
              </div>
              <div>
                <Label htmlFor="edit_duration">משך בשבועות *</Label>
                <Input
                  id="edit_duration"
                  type="number"
                  value={newProgram.duration_weeks}
                  onChange={(e) => setNewProgram(prev => ({ ...prev, duration_weeks: parseInt(e.target.value, 10) }))}
                  min="1"
                  max="52"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="edit_description">תיאור התוכנית</Label>
              <Textarea
                id="edit_description"
                value={newProgram.description}
                onChange={(e) => setNewProgram(prev => ({ ...prev, description: e.target.value }))}
                placeholder="תאר את יעדי התוכנית ולמי היא מיועדת..."
                rows={3}
              />
            </div>

            {/* Structure Builder */}
            {renderWorkoutStructureBuilder()}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsEditDialogOpen(false);
              setSelectedProgram(null);
              resetNewProgram();
            }}>
              ביטול
            </Button>
            <Button
              onClick={handleUpdateProgram}
              className="gradient-primary text-white"
              disabled={!newProgram.name}
            >
              שמור שינויים
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Exercise Selector */}
      <ExerciseSelector
        isOpen={isExerciseSelectorOpen}
        onClose={() => {
          setIsExerciseSelectorOpen(false);
          setCurrentWorkoutDay(null);
        }}
        onAddExercises={(exercises) => {
          if (currentWorkoutDay !== null) {
            addExercisesToWorkoutDay(currentWorkoutDay, exercises);
          }
        }}
        muscleGroupFilter={
          newProgram.structure_type === 'muscle_groups' && currentWorkoutDay !== null
            ? newProgram.workout_structure[currentWorkoutDay]?.day_name
            : null
        }
      />

      {/* Assign Users Dialog */}
      <AssignUsersDialog
        program={programToAssign}
        isOpen={isAssignUsersDialogOpen}
        onClose={handleAssignUsersDialogClose}
      />
    </div>
  );
}

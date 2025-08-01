
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { TrainingProgram as TrainingProgramEntity } from '@/api/entities';
import { WorkoutSession } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dumbbell,
  Clock,
  CheckCircle,
  Play,
  Target,
  History,
  Calendar as CalendarIcon,
  Crown,
  Lock,
  Edit2,
  PlusCircle // Added for create button
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function TrainingProgram() {
  const [user, setUser] = useState(null);
  const [program, setProgram] = useState(null);
  const [workoutSessions, setWorkoutSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [newSessionDate, setNewSessionDate] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const userData = await User.me();
      console.log('User data:', userData); // Debug
      setUser(userData);

      if (userData.assigned_program) {
        console.log('Fetching program:', userData.assigned_program); // Debug
        const programData = await TrainingProgramEntity.get(userData.assigned_program);
        console.log('Program data:', programData); // Debug
        setProgram(programData);

        const sessions = await WorkoutSession.filter(
          { user_id: userData.id, program_id: userData.assigned_program },
          '-session_date'
        );
        console.log('Sessions:', sessions); // Debug
        setWorkoutSessions(sessions);
      } else {
        console.log('No assigned program found'); // Debug
      }
    } catch (error) {
      console.error("Error loading training program:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const startWorkout = async (dayWorkout) => {
    if (!user || !program) return;

    try {
      const sessionData = {
        user_id: user.id,
        program_id: program.id,
        workout_day: dayWorkout.day_name,
        session_date: new Date().toISOString().split('T')[0],
        exercises_completed: (dayWorkout.exercises || []).map(ex => ({
          exercise_id: ex.exercise_id || ex.exercise_name,
          sets_completed: Array(ex.sets || 0).fill().map(() => ({
            reps: 0,
            weight: 0,
            rest_time: ex.rest_seconds || 0,
            completed: false
          })),
          notes: ''
        })),
        is_completed: false,
        session_notes: ''
      };

      const session = await WorkoutSession.create(sessionData);
      setActiveSession(session);
      await loadData();
    } catch (error) {
      console.error("Error starting workout:", error);
    }
  };

  const updateWorkoutSession = async (updates) => {
    if (!activeSession) return;

    try {
      const updatedSession = { ...activeSession, ...updates };
      await WorkoutSession.update(activeSession.id, updatedSession);
      setActiveSession(updatedSession);
    } catch (error) {
      console.error("Error updating workout session:", error);
    }
  };

  const completeWorkout = async (rating, notes) => {
    if (!activeSession) return;

    await updateWorkoutSession({
      is_completed: true,
      overall_rating: rating,
      session_notes: notes,
      duration_minutes: Math.floor((new Date() - new Date(activeSession.created_date)) / 60000)
    });
    setActiveSession(null);
    await loadData();
  };

  const handleDateChange = async (sessionId, newDate) => {
    try {
      if (newDate instanceof Date && !isNaN(newDate)) {
        await WorkoutSession.update(sessionId, { session_date: newDate.toISOString().split('T')[0] });
        setEditingSessionId(null);
        await loadData();
      }
    } catch (error) {
      console.error("Failed to update session date", error);
    }
  };

  const checkFreeAccess = () => {
    if (user?.subscription_type === 'premium') return true;

    if (user?.subscription_start) {
      const startDate = new Date(user.subscription_start);
      const now = new Date();
      const daysDiff = Math.floor((now - startDate) / (1000 * 60 * 60 * 24));
      return daysDiff <= 30;
    }
    return false;
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Dumbbell className="w-16 h-16 text-orange-500 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">טוען תכנית אימונים...</p>
        </div>
      </div>
    );
  }

  if (!checkFreeAccess()) {
    return (
      <div className="p-6">
        <Card className="text-center bg-orange-50 border-orange-200">
          <CardContent className="p-8">
            <Lock className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4 flex items-center justify-center gap-2">
              <Crown className="w-6 h-6 text-yellow-500" />
              גישה מוגבלת
            </h2>
            <p className="text-gray-700 mb-6">תקופת הניסיון שלך הסתיימה. שדרג לתוכנית מלאה כדי להמשיך.</p>
            <Button
              onClick={() => window.open('https://jordanpro.pay/upgrade', '_blank')}
              className="gradient-primary text-white"
            >
              <Crown className="w-4 h-4 mr-2" />
              שדרג לתוכנית מלאה
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!program) {
    return (
      <div className="p-6">
        <Card className="text-center">
          <CardContent className="p-8">
            <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">אין תכנית אימונים מוקצית</h2>
            <p className="text-gray-600 mb-6">עדיין לא הוקצתה לך תכנית אימונים אישית.</p>
            <p className="text-sm text-gray-500">פנה למאמן האישי שלך לקבלת תכנית מותאמת.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const workoutStructure = program.workout_structure || [];
  const firstWorkoutName = workoutStructure[0]?.day_name || 'history';

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{program.name}</h1>
            <p className="text-gray-600 mt-1">{program.description}</p>
          </div>
          {user?.can_create_training_programs && (
            <Button asChild>
              <Link to={createPageUrl("CreateTrainingProgram")}>
                <PlusCircle className="w-4 h-4 ml-2" />
                צור תכנית אימונים חדשה
              </Link>
            </Button>
          )}
        </div>

        <Tabs defaultValue={firstWorkoutName} className="space-y-6">
          <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${workoutStructure.length + 1}, minmax(0, 1fr))` }}>
            {workoutStructure.map((day, index) => (
              <TabsTrigger key={index} value={day.day_name} className="flex items-center gap-2">
                <Dumbbell className="w-4 h-4" />
                {day.day_name}
              </TabsTrigger>
            ))}
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              היסטוריה
            </TabsTrigger>
          </TabsList>

          {workoutStructure.map((workoutDay, index) => (
            <TabsContent key={index} value={workoutDay.day_name}>
              {workoutDay.exercises && workoutDay.exercises.length > 0 ? (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Dumbbell className="w-5 h-5 text-orange-500" />
                        אימון: {workoutDay.day_name}
                      </CardTitle>
                      <Button
                        onClick={() => startWorkout(workoutDay)}
                        className="gradient-primary text-white"
                        disabled={!!activeSession}
                      >
                        <Play className="w-4 h-4 mr-2" />
                        התחל אימון
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {workoutDay.exercises.map((exercise, exIndex) => (
                      <div key={exIndex} className="border rounded-lg p-4 bg-white">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-lg">{exercise.exercise_name}</h3>
                          <Badge variant="outline">{exercise.sets} סטים × {exercise.reps}</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            מנוחה: {Math.floor((exercise.rest_seconds || 0) / 60)}:{((exercise.rest_seconds || 0) % 60).toString().padStart(2, '0')}
                          </span>
                        </div>
                        {exercise.notes && (
                          <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{exercise.notes}</p>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h2 className="text-xl font-bold mb-2">יום מנוחה</h2>
                    <p className="text-gray-600">אין אימון מתוכנן ל{workoutDay.day_name}.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          ))}

          <TabsContent value="history">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold">היסטוריית האימונים שלי</h2>
              {workoutSessions.length > 0 ? (
                <div className="space-y-4">
                  {workoutSessions.map((session) => (
                    <Card key={session.id} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-lg">אימון {session.workout_day}</CardTitle>
                            <div className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                              {editingSessionId === session.id ? (
                                <Popover open onOpenChange={() => setEditingSessionId(null)}>
                                  <PopoverTrigger asChild>
                                    <Button variant="outline" className="w-[240px] justify-start text-left font-normal">
                                      <CalendarIcon className="mr-2 h-4 w-4" />
                                      {newSessionDate ? format(newSessionDate, "PPP") : <span>בחר תאריך</span>}
                                    </Button>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-auto p-0">
                                    <Calendar
                                      mode="single"
                                      selected={newSessionDate}
                                      onSelect={(date) => {
                                        if (date) {
                                          setNewSessionDate(date);
                                          handleDateChange(session.id, date);
                                        }
                                      }}
                                      initialFocus
                                    />
                                  </PopoverContent>
                                </Popover>
                              ) : (
                                <>
                                  <span>{new Date(session.session_date).toLocaleDateString('he-IL')}</span>
                                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => {
                                    setEditingSessionId(session.id);
                                    setNewSessionDate(new Date(session.session_date));
                                  }}>
                                    <Edit2 className="w-3 h-3"/>
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {session.is_completed && (
                              <Badge className="bg-green-100 text-green-800">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                הושלם
                              </Badge>
                            )}
                            {session.overall_rating && (
                              <div className="flex items-center gap-1">
                                {Array(session.overall_rating).fill().map((_, i) => (
                                  <span key={i} className="text-yellow-500">⭐</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-6 text-sm text-gray-700 mb-4">
                          {session.duration_minutes && (
                            <p><b>משך:</b> {session.duration_minutes} דקות</p>
                          )}
                          {session.session_time_of_day && (
                            <p><b>זמן:</b> { {morning: 'בוקר', afternoon: 'צהריים', evening: 'ערב'}[session.session_time_of_day] }</p>
                          )}
                        </div>
                        {session.session_notes && (
                          <div className="bg-blue-50 p-3 rounded-lg">
                            <p className="text-sm font-medium text-blue-900 mb-1">ההערות שלי:</p>
                            <p className="text-sm text-blue-800">{session.session_notes}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <History className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">אין עדיין היסטוריה</h3>
                    <p className="text-gray-600">התחל את האימון הראשון שלך כדי לראות את ההיסטוריה כאן.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {activeSession && (
          <Card className="mt-6 border-orange-200 bg-orange-50">
            <CardHeader>
              <CardTitle className="text-orange-800">אימון פעיל - {activeSession.workout_day}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>זמן ביום</Label>
                  <Select onValueChange={(value) => updateWorkoutSession({ session_time_of_day: value })}
                          value={activeSession.session_time_of_day || ''}>
                    <SelectTrigger><SelectValue placeholder="בחר זמן..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="morning">בוקר</SelectItem>
                      <SelectItem value="afternoon">צהריים</SelectItem>
                      <SelectItem value="evening">ערב</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>דרג את האימון (1-5 כוכבים)</Label>
                  <div className="flex gap-2 mt-2">
                    {[1,2,3,4,5].map(rating => (
                      <Button
                        key={rating}
                        variant={activeSession.overall_rating === rating ? "default" : "outline"}
                        size="icon"
                        onClick={() => updateWorkoutSession({ overall_rating: rating })}
                      >
                        {rating}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <Label htmlFor="session-notes">איך הרגשת באימון?</Label>
                <Textarea
                  id="session-notes"
                  placeholder="שתף את החוויה שלך מהאימון..."
                  value={activeSession.session_notes || ''}
                  onChange={(e) => updateWorkoutSession({ session_notes: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => completeWorkout(activeSession.overall_rating || 3, activeSession.session_notes || '')}
                  className="gradient-primary text-white"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  סיים אימון
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setActiveSession(null)}
                >
                  ביטול
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

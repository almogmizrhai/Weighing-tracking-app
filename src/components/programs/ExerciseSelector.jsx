import React, { useState, useEffect } from 'react';
import { Exercise } from '@/api/entities';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Dumbbell } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

export default function ExerciseSelector({ isOpen, onClose, onAddExercises, muscleGroupFilter = null }) {
  const [exercises, setExercises] = useState([]);
  const [filteredExercises, setFilteredExercises] = useState([]);
  const [selectedExercises, setSelectedExercises] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [exerciseDetails, setExerciseDetails] = useState({});

  useEffect(() => {
    if (isOpen) {
      loadExercises();
      setSelectedExercises([]);
      setExerciseDetails({});
    }
  }, [isOpen]);

  useEffect(() => {
    filterExercises();
  }, [exercises, searchTerm, muscleGroupFilter]);

  const loadExercises = async () => {
    try {
      const exerciseList = await Exercise.list('-created_date');
      setExercises(exerciseList);
    } catch (error) {
      console.error("Error loading exercises:", error);
    }
  };

  const filterExercises = () => {
    let filtered = exercises;

    if (muscleGroupFilter) {
      filtered = filtered.filter(ex => ex.muscle_group === muscleGroupFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(ex => 
        ex.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ex.muscle_group.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredExercises(filtered);
  };

  const handleExerciseSelect = (exercise, checked) => {
    if (checked) {
      setSelectedExercises(prev => [...prev, exercise]);
      setExerciseDetails(prev => ({
        ...prev,
        [exercise.id]: {
          sets: 3,
          reps: '8-12',
          rest_seconds: 90,
          notes: ''
        }
      }));
    } else {
      setSelectedExercises(prev => prev.filter(ex => ex.id !== exercise.id));
      setExerciseDetails(prev => {
        const newDetails = { ...prev };
        delete newDetails[exercise.id];
        return newDetails;
      });
    }
  };

  const handleDetailChange = (exerciseId, field, value) => {
    setExerciseDetails(prev => ({
      ...prev,
      [exerciseId]: {
        ...prev[exerciseId],
        [field]: value
      }
    }));
  };

  const handleAddToProgram = () => {
    const exercisesToAdd = selectedExercises.map(exercise => ({
      exercise_id: exercise.id,
      exercise_name: exercise.name,
      sets: exerciseDetails[exercise.id]?.sets || 3,
      reps: exerciseDetails[exercise.id]?.reps || '8-12',
      rest_seconds: exerciseDetails[exercise.id]?.rest_seconds || 90,
      notes: exerciseDetails[exercise.id]?.notes || '',
      order: 0 // Will be set by parent component
    }));

    onAddExercises(exercisesToAdd);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] bg-white">
        <DialogHeader>
          <DialogTitle>הוספת תרגילים</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 py-4">
          {/* Exercise Selection */}
          <div className="space-y-4">
            <div>
              <Label>חיפוש תרגילים</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="חפש תרגילים..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <ScrollArea className="h-96 border rounded-md p-4">
              <div className="space-y-3">
                {filteredExercises.map(exercise => (
                  <div key={exercise.id} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50">
                    <Checkbox
                      checked={selectedExercises.some(ex => ex.id === exercise.id)}
                      onCheckedChange={(checked) => handleExerciseSelect(exercise, checked)}
                    />
                    <div className="flex-1">
                      <h4 className="font-medium">{exercise.name}</h4>
                      <Badge variant="outline" className="mt-1">
                        {exercise.muscle_group}
                      </Badge>
                      {exercise.instructions && (
                        <p className="text-sm text-gray-600 mt-1">{exercise.instructions.substring(0, 100)}...</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Selected Exercises Details */}
          <div className="space-y-4">
            <Label>תרגילים נבחרים ({selectedExercises.length})</Label>
            
            {selectedExercises.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Dumbbell className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>בחר תרגילים מהרשימה משמאל</p>
              </div>
            ) : (
              <ScrollArea className="h-96 space-y-4">
                {selectedExercises.map(exercise => (
                  <div key={exercise.id} className="border rounded-lg p-4 bg-orange-50">
                    <h4 className="font-medium mb-3">{exercise.name}</h4>
                    
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      <div>
                        <Label className="text-xs">סטים</Label>
                        <Input
                          type="number"
                          value={exerciseDetails[exercise.id]?.sets || 3}
                          onChange={(e) => handleDetailChange(exercise.id, 'sets', parseInt(e.target.value))}
                          min="1"
                          max="10"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">חזרות</Label>
                        <Input
                          value={exerciseDetails[exercise.id]?.reps || '8-12'}
                          onChange={(e) => handleDetailChange(exercise.id, 'reps', e.target.value)}
                          placeholder="8-12"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">מנוחה (שניות)</Label>
                        <Input
                          type="number"
                          value={exerciseDetails[exercise.id]?.rest_seconds || 90}
                          onChange={(e) => handleDetailChange(exercise.id, 'rest_seconds', parseInt(e.target.value))}
                          min="30"
                          max="300"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-xs">הערות (אופציונאלי)</Label>
                      <Textarea
                        value={exerciseDetails[exercise.id]?.notes || ''}
                        onChange={(e) => handleDetailChange(exercise.id, 'notes', e.target.value)}
                        placeholder="הערות נוספות לתרגיל..."
                        rows={2}
                      />
                    </div>
                  </div>
                ))}
              </ScrollArea>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>ביטול</Button>
          <Button 
            onClick={handleAddToProgram}
            disabled={selectedExercises.length === 0}
            className="gradient-primary text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            הוסף {selectedExercises.length} תרגילים
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
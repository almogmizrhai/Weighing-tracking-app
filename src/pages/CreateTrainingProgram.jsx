
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { TrainingProgram } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ArrowLeft,
  Lock,
  Dumbbell
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

// This is a placeholder component for the editor
const TrainingProgramEditor = ({ onSave, onCancel }) => {
  return (
      <div className="space-y-6" dir="rtl">
          <div className="flex items-center justify-between">
              <div>
                  <h1 className="text-2xl font-bold">יצירת תכנית אימונים</h1>
                  <p className="text-gray-600">דף זה בבנייה.</p>
              </div>
              <div className="flex items-center gap-2">
                  <Button onClick={onCancel} variant="ghost">
                      <ArrowLeft className="w-4 h-4 ml-2" />
                      חזרה
                  </Button>
                  <Button disabled>שמור תכנית</Button>
              </div>
          </div>
          <Card>
              <CardHeader>
                  <CardTitle>עורך תכנית אימונים</CardTitle>
              </CardHeader>
              <CardContent>
                  <p className="text-gray-500">היכולת ליצור תכנית אימונים מלאה תתווסף כאן בקרוב.</p>
              </CardContent>
          </Card>
      </div>
  )
}

export default function CreateTrainingProgram() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      // Check permission directly from the user object
      setHasPermission(userData?.can_create_training_programs || false);
    } catch (error) {
      console.error("Error checking permissions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (planData) => {
    // Placeholder for save logic
    alert('פונקציונליות השמירה תתווסף בקרוב.');
  };

  const handleCancel = () => {
    navigate(createPageUrl("TrainingProgram"));
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Dumbbell className="w-16 h-16 text-orange-500 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">בודק הרשאות...</p>
        </div>
      </div>
    );
  }

  if (!hasPermission) {
    return (
      <div className="p-6">
        <Card className="text-center bg-orange-50 border-orange-200">
          <CardContent className="p-8">
            <Lock className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">אין הרשאה ליצירת תכניות אימון</h2>
            <p className="text-gray-700 mb-6">תכונה זו אינה זמינה עבורך כרגע.</p>
            <Button onClick={handleCancel} className="mt-4" variant="outline">
              חזרה לתכנית האימונים
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <TrainingProgramEditor onSave={handleSave} onCancel={handleCancel} />
      </div>
    </div>
  );
}

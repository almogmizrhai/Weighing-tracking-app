import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarDays } from 'lucide-react';

export default function WorkoutCalendar() {
  return (
    <div className="p-6">
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <CalendarDays />
            לוח אימונים - דף חדש
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg text-blue-700">
            זה הדף החדש של לוח האימונים.
            <br />
            אם אתה רואה את זה, הנתיבים עובדים כמו שצריך.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
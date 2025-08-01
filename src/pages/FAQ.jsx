import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HelpCircle } from 'lucide-react';

export default function FAQ() {
  return (
    <div className="p-6">
      <Card className="bg-indigo-50 border-indigo-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-indigo-800">
            <HelpCircle />
            שאלות נפוצות - דף חדש
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg text-indigo-700">
            זה הדף החדש של שאלות נפוצות.
            <br />
            אם אתה רואה את זה, הנתיבים עובדים כמו שצריך.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
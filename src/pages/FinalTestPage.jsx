import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Zap } from 'lucide-react';

export default function FinalTestPage() {
  return (
    <div className="p-6">
      <Card className="bg-green-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <Zap className="text-yellow-500" />
            הפעם זה עובד!
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg text-green-700">
            אם אתה רואה את הדף הזה, זה אומר שאנחנו סוף סוף מסונכרנים.
            <br />
            התפקיד שלך זוהה כראוי והתפריט הנכון הוצג.
          </p>
          <p className="mt-4 text-gray-600">
            תודה על הסבלנות. מכאן אני יכול להתחיל לבנות את כל שאר הדפים.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
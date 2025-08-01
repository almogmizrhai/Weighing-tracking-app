import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart } from 'lucide-react';

export default function ProgressAndMeasurements() {
  return (
    <div className="p-6">
      <Card className="bg-purple-50 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <BarChart />
            התקדמות ומדידות - דף חדש
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg text-purple-700">
            זה הדף החדש של התקדמות ומדידות.
            <br />
            אם אתה רואה את זה, הנתיבים עובדים כמו שצריך.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
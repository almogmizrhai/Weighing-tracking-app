import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail } from 'lucide-react';

export default function Contact() {
  return (
    <div className="p-6">
      <Card className="bg-pink-50 border-pink-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-pink-800">
            <Mail />
            צור קשר - דף חדש
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg text-pink-700">
            זה הדף החדש של צור קשר.
            <br />
            אם אתה רואה את זה, הנתיבים עובדים כמו שצריך.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
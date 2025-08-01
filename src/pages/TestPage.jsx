import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';

export default function TestPage() {
  return (
    <div className="p-6">
      <Card className="bg-green-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <CheckCircle />
            🎉 הצלחנו! הדף החדש עובד! 🎉
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg text-green-700">
            אם אתה רואה את הדף הזה, זה אומר שהצלחנו לפתור את הבעיה!
            <br />
            כעת אוכל לבנות את כל שאר הדפים בצורה תקינה.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Settings as SettingsIcon } from 'lucide-react';

export default function Settings() {
  return (
    <div className="p-6" dir="rtl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SettingsIcon className="w-6 h-6" />
            הגדרות מערכת
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p>דף ההגדרות נטען מחדש. השגיאה טופלה.</p>
        </CardContent>
      </Card>
    </div>
  );
}
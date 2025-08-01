import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PlaceholderPage({ icon: Icon, title, description }) {
  return (
    <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
      <div className="max-w-2xl mx-auto">
        <Card className="text-center shadow-lg">
          <CardHeader>
             <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
               {Icon && <Icon className="w-8 h-8 text-orange-500" />}
            </div>
            <CardTitle className="text-2xl font-bold">{title}</CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <p className="text-gray-600 text-lg">
              {description}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
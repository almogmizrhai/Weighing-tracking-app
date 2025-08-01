import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ImagePlus, Upload } from 'lucide-react';

export default function PhotoUpload() {
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <Card className="bg-yellow-50 border-yellow-300 shadow-lg">
          <CardHeader className="bg-yellow-100">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-3 text-yellow-900 text-2xl">
                <ImagePlus className="w-8 h-8" />
                גלריית תמונות
              </CardTitle>
              <Button>
                <Upload className="w-4 h-4 mr-2" />
                העלה תמונה חדשה
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="text-center p-8 border-2 border-dashed rounded-lg">
                <ImagePlus className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">אין עדיין תמונות</h3>
                <p className="mt-1 text-sm text-gray-500">התחל להעלות תמונות כדי לעקוב אחר ההתקדמות שלך.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
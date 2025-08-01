import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, CheckCircle, ImagePlus, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';


export default function ProgressTracker() {
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="bg-purple-50 border-purple-300 shadow-lg">
          <CardHeader className="bg-purple-100">
            <CardTitle className="flex items-center gap-3 text-purple-900 text-2xl">
              <TrendingUp className="w-8 h-8" />
              מעקב התקדמות
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <CheckCircle className="text-green-600 w-8 h-8" />
              <span className="text-2xl font-bold text-green-800">דף זה תקין!</span>
            </div>
            <p className="text-purple-800 text-lg leading-relaxed">
              כאן תוכל לראות גרפים ונתונים מפורטים על ההתקדמות שלך לאורך זמן.
            </p>
          </CardContent>
        </Card>

        {/* New Card for Photo Gallery */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <ImagePlus className="text-orange-500" />
              גלריית תמונות מעקב
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">צפה והעלה תמונות מעקב כדי לראות את השינוי לאורך זמן.</p>
            <Button asChild className="gradient-primary text-white">
              <Link to={createPageUrl("PhotoUpload")} className="flex items-center gap-2">
                עבור לגלריה <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
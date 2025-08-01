import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star, CheckCircle } from 'lucide-react';

export default function TestUserPage() {
  return (
    <div className="p-6 bg-gradient-to-br from-green-50 to-blue-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <Card className="bg-gradient-to-r from-green-100 to-blue-100 border-4 border-green-400 shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-green-200 to-blue-200 text-center">
            <CardTitle className="flex items-center justify-center gap-3 text-green-900 text-3xl font-bold">
              <Star className="w-10 h-10 text-yellow-500" />
              דף בדיקה חדש!
              <Star className="w-10 h-10 text-yellow-500" />
            </CardTitle>
          </CardHeader>
          <CardContent className="p-10 text-center">
            <div className="flex items-center justify-center gap-4 mb-8">
              <CheckCircle className="text-green-600 w-12 h-12" />
              <span className="text-3xl font-bold text-green-800">זה דף חדש לגמרי!</span>
              <CheckCircle className="text-green-600 w-12 h-12" />
            </div>
            
            <div className="bg-white p-6 rounded-xl border-2 border-green-300 mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">אם אתה רואה את הדף הזה:</h2>
              <p className="text-lg text-gray-700 leading-relaxed">
                זה אומר שהמערכת כן יכולה לטעון דפים חדשים,
                <br />
                והבעיה היא עם הדפים הישנים שנתקעו במערכת.
                <br />
                <span className="font-bold text-green-600">זה התקדמות גדולה!</span>
              </p>
            </div>

            <div className="text-sm text-gray-600 bg-yellow-50 p-4 rounded-lg border border-yellow-200">
              אם אתה רואה את אותה ההודעה הכתומה גם כאן, 
              <br />
              זה אומר שיש בעיה טכנית עמוקה יותר במערכת.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
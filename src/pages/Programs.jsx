import React from 'react';
import PlaceholderPage from '../components/PlaceholderPage';
import { Dumbbell } from 'lucide-react';

export default function Programs() {
  return (
    <PlaceholderPage
      title="תוכניות אימון"
      description="כאן יוצגו תוכניות האימון הזמינות. הדף בבנייה."
      icon={Dumbbell}
    />
  );
}
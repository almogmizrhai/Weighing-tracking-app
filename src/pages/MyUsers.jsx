import React from 'react';
import PlaceholderPage from '../components/PlaceholderPage';
import { Users } from 'lucide-react';

export default function MyUsers() {
  return (
    <PlaceholderPage
      title="המשתמשים שלי"
      description="כאן יוצגו המשתמשים המשויכים אליך. הדף בבנייה."
      icon={Users}
    />
  );
}
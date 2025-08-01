import React from 'react';
import PlaceholderPage from '../components/PlaceholderPage';
import { Home } from 'lucide-react';

export default function StaffDashboard() {
  return (
    <PlaceholderPage
      title="דשבורד צוות"
      description="כאן יוצגו נתונים ופעולות מהירות עבור חברי הצוות. הדף בבנייה."
      icon={Home}
    />
  );
}
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

export default function Dashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    checkUserRole();
  }, []);

  const checkUserRole = async () => {
    try {
      const userData = await User.me();

      if (userData.status === 'inactive') {
        setAuthError("החשבון שלך אינו פעיל. אנא צור קשר עם התמיכה.");
        await User.logout();
        setIsLoading(false);
        return;
      }
      
      // Redirect based on user role - COMPLETELY SIMPLIFIED
      switch (userData.role) {
        case 'admin':
          navigate(createPageUrl("AdminDashboard"));
          break;
        case 'staff':
          navigate(createPageUrl("StaffDashboard"));
          break;
        default:
          // FOR USER - NO CONDITIONS, JUST GO TO HOME
          navigate(createPageUrl("Home"));
          break;
      }
    } catch (error) {
      console.error("User not authenticated or error:", error);
      navigate(createPageUrl("Home"));
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-600">טוען...</p>
        </div>
      </div>
    );
  }

  if (authError) {
     return (
      <div className="flex items-center justify-center h-screen p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{authError}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return null;
}
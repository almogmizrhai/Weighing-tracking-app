

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User } from "@/api/entities";
import { AppConfig } from '@/api/entities';
import { Input } from "@/components/ui/input";
import {
  Home,
  User as UserIcon,
  Dumbbell,
  Settings,
  Menu,
  X,
  Crown,
  Users,
  Book,
  CalendarCheck,
  BarChart,
  HelpCircle,
  Mail,
  LogOut,
  MessageCircle,
  Edit,
  CheckCircle,
  CalendarDays,
  ImagePlus,
  TrendingUp,
  CheckSquare,
  Star,
  Leaf,
  Search,
  Bell,
  PlusCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUpgradePromptVisible, setIsUpgradePromptVisible] = useState(false);
  const [appConfig, setAppConfig] = useState(null);
  const [viewAsUser, setViewAsUser] = useState(
    () => sessionStorage.getItem('viewAsUser') === 'true'
  );
  // Re-introducing adminSearchTerm as the admin search bar is restored
  const [adminSearchTerm, setAdminSearchTerm] = useState('');
  const location = useLocation();

  useEffect(() => {
    loadUser();
    loadConfig();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await User.me();
      setUser(userData);

      if (userData.subscription_type === 'free' && userData.subscription_start) {
        const startDate = new Date(userData.subscription_start);
        const now = new Date();
        const diffDays = Math.floor((now - startDate) / (1000 * 60 * 60 * 24));

        if (diffDays > 30) {
          setIsUpgradePromptVisible(true);
        }
      }
    } catch (error) {
      console.error("Error loading user:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadConfig = async () => {
    try {
        let configData = await AppConfig.list();
        if (configData.length > 0) {
            setAppConfig(configData[0]);
        }
    } catch(e) {
        console.error("Could not load app config", e);
    }
  };

  const getNavItems = () => {
    if (!user) return [];

    const adminNavItems = [
      { name: "דשבורד", icon: Home, url: createPageUrl("AdminDashboard") },
      { name: "משתמשים", icon: Users, url: createPageUrl("UserManagement") },
      { name: "תוכניות אימון", icon: Dumbbell, url: createPageUrl("ProgramManagement") },
      { name: "תכניות תזונה", icon: Leaf, url: createPageUrl("NutritionManagement") },
      { name: "ספריית תרגילים", icon: Book, url: createPageUrl("ExerciseLibrary") },
      { name: "הודעות", icon: MessageCircle, url: createPageUrl("Messages") },
      { name: "הגדרות", icon: Settings, url: createPageUrl("Settings") }
    ];

    const staffNavItems = [
      { name: "דשבורד", icon: Home, url: createPageUrl("StaffDashboard") },
      { name: "המשתמשים שלי", icon: Users, url: createPageUrl("MyUsers") },
      { name: "תוכניות אימון", icon: Dumbbell, url: createPageUrl("Programs") },
      { name: "הודעות", icon: MessageCircle, url: createPageUrl("Messages") }
    ];

    const userNavItems = [
      { name: "דף הבית", icon: Home, url: createPageUrl("Home") },
      { name: "צ'אט עם המאמן", icon: MessageCircle, url: createPageUrl("Chat") },
      { name: "צ'ק-אין שבועי", icon: CalendarCheck, url: createPageUrl("WeeklyCheckin") },
      { name: "המשימות שלי", icon: CheckSquare, url: createPageUrl("MyTasks") },
      { name: "מעקב התקדמות", icon: TrendingUp, url: createPageUrl("ProgressTracker") },
      { name: "תכנית אימונים", icon: Dumbbell, url: createPageUrl("TrainingProgram") },
      { name: "תכנית תזונה", icon: Leaf, url: createPageUrl("NutritionPlan") },
      { name: "הפרופיל שלי", icon: UserIcon, url: createPageUrl("Profile") }
      // The "🔥 בדיקה חדשה" item is removed from userNavItems
    ];

    if (user.role === 'admin' && viewAsUser) {
      return userNavItems;
    }

    switch (user.role) {
      case 'admin':
        return adminNavItems;
      case 'staff':
        return staffNavItems;
      default: // 'user' role
        return userNavItems;
    }
  };

  const getRoleLabel = () => {
    switch (user?.role) {
      case 'admin':
        return 'מנהל';
      case 'staff':
        return 'צוות';
      default:
        return 'משתמש';
    }
  };

  const handleLogout = async () => {
    await User.logout();
  };

  const toggleViewAsUser = () => {
    const newView = !viewAsUser;
    setViewAsUser(newView);
    sessionStorage.setItem('viewAsUser', newView);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Dumbbell className="w-8 h-8 text-white animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">JordanPro</h2>
          <Skeleton className="h-4 w-32 mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50">
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;600;700&family=Orbitron:wght@400;700;900&display=swap');

          :root {
            --primary-orange: ${appConfig?.primary_color || '#e18742'};
            --secondary-orange: ${appConfig?.secondary_color || '#de8b41'};
            --text-primary: #000000;
            --text-secondary: #6b7280;
            --background: #ffffff;
            --surface: #f9fafb;
          }

          * {
            font-family: 'Heebo', sans-serif;
          }

          .orbitron {
            font-family: 'Orbitron', monospace;
          }

          .gradient-primary {
            background: linear-gradient(135deg, var(--primary-orange) 0%, var(--secondary-orange) 100%);
          }

          .sidebar-item {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }

          .sidebar-item:hover {
            background: linear-gradient(135deg, #fef3e7 0%, #fed7aa 100%);
            transform: translateX(2px);
          }

          .sidebar-item.active {
            background: linear-gradient(135deg, var(--primary-orange) 0%, var(--secondary-orange) 100%);
            color: white;
            transform: translateX(2px);
          }

          .sidebar-item.urgent {
            background: linear-gradient(135deg, #fef2f2 0%, #fecaca 100%);
            border-left: 4px solid #ef4444;
          }

          .premium-badge {
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
            animation: pulse 2s infinite;
          }

          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.8; }
          }

          @media print {
            body * {
              visibility: hidden;
            }
            #printable-plan-container, #printable-plan-container * {
              visibility: visible;
            }
            #printable-plan-container {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              height: 100%;
            }
             @page {
                size: A4;
                margin: 15mm;
             }
          }
        `}
      </style>

      {/* DEBUG BANNER - Updated to show view mode */}
      <div style={{
        backgroundColor: viewAsUser ? '#059669' : '#1d4ed8',
        color: 'white',
        padding: '1rem',
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: '1rem',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        {viewAsUser ?
          'מצב תצוגה: משתמש רגיל (מנהל מתחזה)' :
          `בדיקה: התפקיד שלך הוא: ${user?.role || 'לא מוגדר'}`
        }
        {user?.role === 'admin' && (
          <button
            onClick={toggleViewAsUser}
            style={{
              marginLeft: '20px',
              padding: '0.5rem 1rem',
              backgroundColor: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '4px',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            {viewAsUser ? 'חזור למנהל' : 'תצוגת משתמש'}
          </button>
        )}
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden bg-white border-b border-orange-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <div className="flex items-center gap-2">
              {appConfig?.app_logo_url ? (
                  <img src={appConfig.app_logo_url} alt="App Logo" className="h-8 max-w-[40px] object-contain" />
                ) : (
                  <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
                    <Dumbbell className="w-5 h-5 text-white" />
                  </div>
              )}
              <span className="orbitron font-bold text-lg">{appConfig?.app_name || 'JordanPro'}</span>
            </div>
          </div>

          {user?.subscription_type === 'free' && (
            <Badge className="premium-badge text-white">
              <Crown className="w-3 h-3 mr-1" />
              חינם
            </Badge>
          )}
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50">
          <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl">
            <div className="p-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileMenuOpen(false)}
                className="mb-4"
              >
                <X className="w-5 h-5" />
              </Button>

              <nav className="space-y-2">
                {getNavItems().map((item) => (
                  <Link
                    key={item.name}
                    to={item.url}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg sidebar-item ${
                      location.pathname === item.url ? 'active' : ''
                    } ${item.urgent ? 'urgent' : ''}`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.name}</span>
                    {item.urgent && <Badge className="bg-red-500 text-white text-xs">חדש</Badge>}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </div>
      )}

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden lg:flex flex-col w-64 bg-white border-r border-orange-200 min-h-screen">
          {/* Logo */}
          <div className="p-6 border-b border-orange-200">
            <div className="flex items-center gap-3">
              {appConfig?.app_logo_url ? (
                <img src={appConfig.app_logo_url} alt="App Logo" className="h-10 max-w-[50px] object-contain" />
              ) : (
                <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center">
                  <Dumbbell className="w-6 h-6 text-white" />
                </div>
              )}
              <div>
                <h1 className="orbitron font-bold text-xl">{appConfig?.app_name || 'JordanPro'}</h1>
                <p className="text-sm text-gray-500">פלטפורמת כושר מתקדמת</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {getNavItems().map((item) => (
              <Link
                key={item.name}
                to={item.url}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg sidebar-item ${
                  location.pathname === item.url ? 'active' : ''
                } ${item.urgent ? 'urgent' : ''}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
                {item.urgent && <Badge className="bg-red-500 text-white text-xs">חדש</Badge>}
              </Link>
            ))}
          </nav>

          {/* User Info */}
          <div className="p-4 border-t border-orange-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 gradient-primary rounded-full flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">{user?.full_name || 'משתמש'}</p>
                <p className="text-xs text-gray-500">{getRoleLabel()}</p>
              </div>
            </div>

            {user?.subscription_type === 'free' && (
              <Badge className="premium-badge text-white w-full justify-center mb-3">
                <Crown className="w-3 h-3 mr-1" />
                גרסת ניסיון - 30 יום
              </Badge>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              התנתק
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Admin Header Bar - RESTORED */}
          {user?.role === 'admin' && !viewAsUser && (
            <div className="bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex-1 max-w-md">
                  <div className="relative">
                    <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="חפש משתמשים, תוכניות..."
                      value={adminSearchTerm}
                      onChange={(e) => setAdminSearchTerm(e.target.value)}
                      className="pr-10"
                    />
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Button variant="ghost" size="icon" className="text-gray-600 hover:text-gray-900 relative">
                    <Bell className="w-5 h-5" />
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">3</span>
                  </Button>
                  
                  <Button variant="ghost" size="icon" className="text-gray-600 hover:text-gray-900">
                    <HelpCircle className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* System Announcement */}
          {appConfig?.system_announcement && (
             <div className="bg-blue-100 text-blue-800 p-4 text-center">
                <p>{appConfig.system_announcement}</p>
             </div>
          )}

          {/* Upgrade Prompt */}
          {isUpgradePromptVisible && user?.subscription_type === 'free' && (
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Crown className="w-5 h-5" />
                <span className="font-bold">תקופת הניסיון שלך הסתיימה</span>
              </div>
              <p className="text-sm mb-3">שדרג עכשיו להמשיך ליהנות מכל הפיצ'רים</p>
              <Button
                className="bg-white text-orange-600 hover:bg-gray-100"
                onClick={() => window.open('#', '_blank')}
              >
                שדרג עכשיו
              </Button>
            </div>
          )}

          <main className="flex-1">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}


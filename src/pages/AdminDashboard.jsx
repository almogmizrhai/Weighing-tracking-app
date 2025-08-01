import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { TrainingProgram } from '@/api/entities';
import { WeeklyCheckin } from '@/api/entities';
import { Message } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Users, Dumbbell, CalendarCheck, Crown, Bell, Edit, MessageCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    premiumUsers: 0,
    activePrograms: 0,
    weeklyCheckins: 0,
  });
  const [editRequests, setEditRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [users, programs, checkins, messages] = await Promise.all([
          User.list(),
          TrainingProgram.list(),
          WeeklyCheckin.filter({
            created_date: { $gte: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString() }
          }),
          Message.filter({
            content: { $regex: 'מבקש לערוך את הצ\'ק-אין השבועי' },
            is_read: false
          }, '-created_date')
        ]);

        setStats({
          totalUsers: users.length,
          premiumUsers: users.filter(u => u.subscription_type === 'premium').length,
          activePrograms: programs.length,
          weeklyCheckins: checkins.length,
        });

        // Get user names for edit requests
        const editRequestsWithUserNames = await Promise.all(
          messages.map(async (msg) => {
            const user = await User.get(msg.from_user);
            return {
              ...msg,
              userName: user.full_name,
              userEmail: user.email
            };
          })
        );

        setEditRequests(editRequestsWithUserNames);

      } catch (error) {
        console.error("Failed to fetch admin data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const markRequestAsRead = async (messageId) => {
    try {
      await Message.update(messageId, { is_read: true });
      setEditRequests(prev => prev.filter(req => req.id !== messageId));
    } catch (error) {
      console.error("Failed to mark message as read:", error);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <Card className="shadow-lg">
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <p className="text-3xl font-bold">{isLoading ? '...' : value}</p>
        </div>
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">דשבורד ניהול</h1>
        {editRequests.length > 0 && (
          <Badge variant="destructive" className="flex items-center gap-1">
            <Bell className="w-4 h-4" />
            {editRequests.length} בקשות עריכה חדשות
          </Badge>
        )}
      </div>

      {/* Edit Requests Alert */}
      {editRequests.length > 0 && (
        <Alert className="border-orange-200 bg-orange-50">
          <Edit className="h-4 w-4 text-orange-600" />
          <AlertDescription>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-orange-600" />
                <span className="font-medium text-orange-800">
                  יש {editRequests.length} בקשות עריכה חדשות לצ'ק-אין שבועי
                </span>
              </div>
              
              <div className="space-y-2">
                {editRequests.slice(0, 3).map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">{request.userName}</span>
                        <Badge variant="outline" className="text-xs">{request.userEmail}</Badge>
                      </div>
                      <div className="flex items-center gap-1 mt-1 text-sm text-gray-600">
                        <Clock className="w-3 h-3" />
                        {new Date(request.created_date).toLocaleDateString('he-IL')} 
                        {' '}
                        {new Date(request.created_date).toLocaleTimeString('he-IL', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                      >
                        <Link to={createPageUrl(`UserProfile?id=${request.from_user}`)}>
                          צפה בפרופיל
                        </Link>
                      </Button>
                      <Button
                        asChild
                        size="sm"
                        className="bg-blue-500 hover:bg-blue-600 text-white"
                      >
                        <Link to={createPageUrl(`Messages?start_chat_with=${request.from_user}`)}>
                          <MessageCircle className="w-4 h-4 mr-1" />
                          מענה
                        </Link>
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => markRequestAsRead(request.id)}
                        className="text-gray-500"
                      >
                        ✓
                      </Button>
                    </div>
                  </div>
                ))}
                
                {editRequests.length > 3 && (
                  <div className="text-center pt-2">
                    <Button variant="ghost" size="sm" asChild>
                      <Link to={createPageUrl("Messages")}>
                        צפה בכל הבקשות ({editRequests.length})
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="סה״כ משתמשים" value={stats.totalUsers} icon={Users} color="bg-blue-500" />
        <StatCard title="מנויי פרימיום" value={stats.premiumUsers} icon={Crown} color="bg-yellow-500" />
        <StatCard title="תוכניות פעילות" value={stats.activePrograms} icon={Dumbbell} color="bg-orange-500" />
        <StatCard title="צ'ק-אינים השבוע" value={stats.weeklyCheckins} icon={CalendarCheck} color="bg-green-500" />
      </div>
    </div>
  );
}
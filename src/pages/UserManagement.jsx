
import React, { useState, useEffect, useMemo } from 'react';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { UserPlus, Settings2, MoreHorizontal, MessageSquare, Trash2, Link as LinkIcon, ShieldCheck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu as ActionDropdownMenu,
  DropdownMenuContent as ActionDropdownMenuContent,
  DropdownMenuItem as ActionDropdownMenuItem,
  DropdownMenuTrigger as ActionDropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from '@/components/ui/card';

const initialVisibleColumns = {
  full_name: true,
  email: true,
  role: true,
  status: true,
  subscription_type: true,
  created_date: true,
  assigned_program: true,
};

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  // NEW: State for admin role confirmation
  const [isConfirmingAdmin, setIsConfirmingAdmin] = useState(false);
  const [userToModify, setUserToModify] = useState(null);


  // Filters and Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [visibleColumns, setVisibleColumns] = useState(initialVisibleColumns);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const userList = await User.list('-created_date');
      setUsers(userList);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSendMessage = (user) => {
    // Navigate to messages page with the user pre-selected for chat
    navigate(createPageUrl(`Messages?start_chat_with=${user.id}`));
  };

  // NEW: Function to handle admin role change
  const handleToggleAdminRole = (user) => {
    setUserToModify(user);
    setIsConfirmingAdmin(true);
  };
  
  const confirmToggleAdminRole = async () => {
    if (!userToModify) return;

    const isCurrentlyAdmin = userToModify.role === 'admin';
    const newRole = isCurrentlyAdmin ? 'user' : 'admin';
    
    try {
      // Admins should have all permissions
      const permissions = newRole === 'admin' 
        ? { can_create_training_programs: true, can_create_nutrition_plans: true }
        : {};

      await User.update(userToModify.id, { role: newRole, ...permissions });
      fetchUsers(); // Refresh the user list
    } catch (error) {
      console.error("Failed to toggle admin role:", error);
    } finally {
      setIsConfirmingAdmin(false);
      setUserToModify(null);
    }
  };


  const handleOpenDeleteDialog = (user) => {
    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
  };

  const handleArchiveUser = async () => {
    if (!userToDelete) return;
    try {
      await User.update(userToDelete.id, { status: 'inactive' });
      fetchUsers();
    } catch (error) {
      console.error("Failed to archive user:", error);
    } finally {
      setIsDeleteDialogOpen(false);
      setUserToDelete(null);
    }
  };

  const handleDeleteUserPermanently = async () => {
    if (!userToDelete) return;
    try {
      await User.delete(userToDelete.id);
      fetchUsers();
    } catch (error) {
      console.error("Failed to delete user permanently:", error);
    } finally {
      setIsDeleteDialogOpen(false);
      setUserToDelete(null);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const searchMatch = user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const roleMatch = roleFilter === 'all' || user.role === roleFilter;
      const statusMatch = statusFilter === 'all' || user.status === statusFilter;
      return searchMatch && roleMatch && statusMatch;
    });
  }, [users, searchTerm, roleFilter, statusFilter]);

  const getRoleBadge = (role) => {
    const roles = {
      admin: { className: "bg-red-100 text-red-800", text: "מנהל" },
      staff: { className: "bg-blue-100 text-blue-800", text: "צוות" },
      user: { className: "bg-gray-100 text-gray-800", text: "משתמש" },
    };
    const { className, text } = roles[role] || roles.user;
    return <Badge variant="outline" className={className}>{text}</Badge>;
  };

  const getSubscriptionBadge = (type) => {
    return type === 'premium' 
      ? <Badge className="bg-yellow-100 text-yellow-800">פרימיום</Badge>
      : <Badge variant="secondary">חינם</Badge>;
  };
  
  const getStatusBadge = (status) => {
     return status === 'active' 
      ? <Badge className="bg-green-100 text-green-800">פעיל</Badge>
      : <Badge className="bg-gray-200 text-gray-600">לא פעיל</Badge>;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">ניהול משתמשים</h1>
          <p className="text-gray-600 mt-1">ניהול, סינון ועריכה של כלל המשתמשים במערכת.</p>
        </div>
        
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button>
              <UserPlus className="w-4 h-4 mr-2" />
              הזמן משתמש חדש
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>כיצד להזמין משתמש חדש?</AlertDialogTitle>
              <AlertDialogDescription>
                כדי להבטיח תהליך מאובטח, הזמנת משתמשים חדשים מתבצעת דרך ממשק הניהול של הפלטפורמה.
                <br/><br/>
                יש לגשת ל-<strong>Workspace</strong> (בתפריט הצדדי), לבחור ב-<strong>Users</strong>, ולחץ על כפתור <strong>Invite User</strong>.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogAction>הבנתי</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row items-center gap-4 p-4 bg-white rounded-lg shadow-sm border">
        <Input
          placeholder="חפש לפי שם או אימייל..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-xs"
        />
        <div className="flex items-center gap-4">
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="סנן לפי תפקיד" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">כל התפקידים</SelectItem>
              <SelectItem value="admin">מנהלים</SelectItem>
              <SelectItem value="staff">צוות</SelectItem>
              <SelectItem value="user">משתמשים</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="סנן לפי סטטוס" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">כל הסטטוסים</SelectItem>
              <SelectItem value="active">פעילים</SelectItem>
              <SelectItem value="inactive">לא פעילים</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="md:ml-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Settings2 className="w-4 h-4 mr-2" />
                הצג עמודות
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>עמודות מוצגות</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {Object.keys(initialVisibleColumns).map((key) => (
                <DropdownMenuCheckboxItem
                  key={key}
                  checked={visibleColumns[key]}
                  onCheckedChange={(value) => setVisibleColumns((prev) => ({ ...prev, [key]: value }))}
                >
                  { {full_name: "שם מלא", email: "אימייל", role: "תפקיד", status: "סטטוס", subscription_type: "מנוי", created_date: "תאריך הצטרפות", assigned_program: "תוכנית מוקצית"}[key] }
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                {visibleColumns.full_name && <TableHead>שם מלא</TableHead>}
                {visibleColumns.email && <TableHead>אימייל</TableHead>}
                {visibleColumns.role && <TableHead>תפקיד</TableHead>}
                {visibleColumns.status && <TableHead>סטטוס</TableHead>}
                {visibleColumns.subscription_type && <TableHead>סוג מנוי</TableHead>}
                {visibleColumns.created_date && <TableHead>תאריך הצטרפות</TableHead>}
                {visibleColumns.assigned_program && <TableHead>תוכנית</TableHead>}
                <TableHead>פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={Object.values(visibleColumns).filter(Boolean).length + 1} className="text-center h-24">טוען משתמשים...</TableCell></TableRow>
              ) : (
                filteredUsers.map(user => (
                  <TableRow key={user.id}>
                    {visibleColumns.full_name && <TableCell className="font-medium">
                        <Link to={createPageUrl(`UserProfile?id=${user.id}`)} className="hover:underline text-blue-600 flex items-center gap-1">
                          <LinkIcon className="w-4 h-4" />
                          {user.full_name}
                        </Link>
                    </TableCell>}
                    {visibleColumns.email && <TableCell>{user.email}</TableCell>}
                    {visibleColumns.role && <TableCell>{getRoleBadge(user.role)}</TableCell>}
                    {visibleColumns.status && <TableCell>{getStatusBadge(user.status)}</TableCell>}
                    {visibleColumns.subscription_type && <TableCell>{getSubscriptionBadge(user.subscription_type)}</TableCell>}
                    {visibleColumns.created_date && <TableCell>{new Date(user.created_date).toLocaleDateString('he-IL')}</TableCell>}
                    {visibleColumns.assigned_program && <TableCell>{user.assigned_program ? 'כן' : 'לא'}</TableCell>}
                    <TableCell>
                      <ActionDropdownMenu>
                        <ActionDropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">פתח תפריט</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </ActionDropdownMenuTrigger>
                        <ActionDropdownMenuContent align="end" className="bg-white border border-gray-200 shadow-lg z-50">
                          <ActionDropdownMenuItem 
                            onClick={() => navigate(createPageUrl(`UserProfile?id=${user.id}`))}
                            className="text-gray-900 hover:bg-gray-100 cursor-pointer"
                          >
                            <LinkIcon className="w-4 h-4 mr-2" />
                             צפה בפרופיל מלא
                          </ActionDropdownMenuItem>
                          <ActionDropdownMenuItem 
                            onClick={() => handleSendMessage(user)}
                            className="text-blue-600 hover:bg-blue-50 cursor-pointer"
                          >
                            <MessageSquare className="w-4 h-4 mr-2" />
                            שלח הודעה
                          </ActionDropdownMenuItem>
                          <DropdownMenuSeparator />
                          {/* NEW: Toggle Admin Role Item */}
                          <ActionDropdownMenuItem
                            onClick={() => handleToggleAdminRole(user)}
                            onSelect={(e) => e.preventDefault()}
                            className={`${user.role === 'admin' ? 'text-yellow-600 hover:bg-yellow-50' : 'text-green-600 hover:bg-green-50'} cursor-pointer`}
                          >
                            <ShieldCheck className="w-4 h-4 mr-2" />
                            {user.role === 'admin' ? 'הסר הרשאות מנהל' : 'הפוך למנהל'}
                          </ActionDropdownMenuItem>
                           <ActionDropdownMenuItem
                              onClick={() => handleOpenDeleteDialog(user)}
                              onSelect={(e) => e.preventDefault()} // Prevent dropdown from closing
                              className="text-red-600 hover:bg-red-50 cursor-pointer focus:text-red-600 focus:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              מחק/העבר לארכיון
                            </ActionDropdownMenuItem>
                        </ActionDropdownMenuContent>
                      </ActionDropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* NEW: Admin Role Confirmation Dialog */}
       {userToModify && (
        <AlertDialog open={isConfirmingAdmin} onOpenChange={setIsConfirmingAdmin}>
          <AlertDialogContent className="bg-white">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-xl font-bold">אישור שינוי הרשאה</AlertDialogTitle>
              <AlertDialogDescription className="text-gray-600 mt-2">
                {userToModify.role === 'admin'
                  ? `האם אתה בטוח שברצונך להסיר הרשאות מנהל מ-${userToModify.full_name}?`
                  : `האם אתה בטוח שברצונך להעניק הרשאות מנהל ל-${userToModify.full_name}?`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-2 mt-4">
              <AlertDialogCancel>ביטול</AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmToggleAdminRole}
                className={userToModify.role === 'admin' ? "bg-yellow-600 hover:bg-yellow-700" : "bg-green-600 hover:bg-green-700"}
              >
                כן, אשר
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {/* Delete Confirmation Dialog */}
      {userToDelete && (
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent className="bg-white">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-xl font-bold">מחיקת משתמש: {userToDelete.full_name}</AlertDialogTitle>
              <AlertDialogDescription className="text-gray-600 mt-2">
                <p>
                  בחר כיצד למחוק את המשתמש. שים לב, מחיקה לצמיתות היא פעולה בלתי הפיכה.
                </p>
                <div className="mt-4 p-3 bg-yellow-50 border-r-4 border-yellow-400">
                  <strong>מומלץ: העברה לארכיון</strong>
                  <p className="text-sm">המשתמש יהפוך ללא פעיל אך כל הנתונים שלו יישמרו.</p>
                </div>
                 <div className="mt-2 p-3 bg-red-50 border-r-4 border-red-400">
                  <strong>מסוכן: מחיקה לצמיתות</strong>
                  <p className="text-sm">המשתמש וכל הנתונים המשויכים אליו יימחקו לתמיד.</p>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-2 mt-4">
              <AlertDialogCancel>ביטול</AlertDialogCancel>
              <Button
                variant="outline"
                onClick={handleArchiveUser}
              >
                העבר לארכיון
              </Button>
              <AlertDialogAction
                onClick={handleDeleteUserPermanently}
                className="bg-red-600 hover:bg-red-700"
              >
                מחק לצמיתות
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}

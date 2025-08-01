import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search } from 'lucide-react';

export default function AssignUsersDialog({ program, isOpen, onClose }) {
  const [users, setUsers] = useState([]);
  const [selectedUserIds, setSelectedUserIds] = useState(new Set());
  const [initiallyAssignedIds, setInitiallyAssignedIds] = useState(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen && program) {
      fetchUsersAndInitialState();
    }
  }, [isOpen, program]);

  const fetchUsersAndInitialState = async () => {
    try {
      const userList = await User.filter({ role: 'user' });
      setUsers(userList);
      
      const currentlyAssigned = new Set(
        userList
          .filter(u => u.assigned_program === program.id)
          .map(u => u.id)
      );
      
      setSelectedUserIds(currentlyAssigned);
      setInitiallyAssignedIds(currentlyAssigned);
    } catch (error) {
      console.error("Failed to fetch users and initial state:", error);
    }
  };

  const handleToggleUser = (userId) => {
    setSelectedUserIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(userId)) {
        newSet.delete(userId);
      } else {
        newSet.add(userId);
      }
      return newSet;
    });
  };

  const handleSave = async () => {
    if (!program) return;
    setIsSaving(true);

    try {
      const idsToAssign = [...selectedUserIds].filter(id => !initiallyAssignedIds.has(id));
      const idsToUnassign = [...initiallyAssignedIds].filter(id => !selectedUserIds.has(id));
      
      const assignPromises = idsToAssign.map(userId => 
        User.update(userId, { assigned_program: program.id })
      );

      const unassignPromises = idsToUnassign.map(userId => 
        User.update(userId, { assigned_program: null })
      );
      
      await Promise.all([...assignPromises, ...unassignPromises]);
      
      alert('הקצאות עודכנו בהצלחה!');
      onClose(true);
    } catch (error) {
      console.error("Failed to assign users:", error);
      alert('שגיאה בעדכון הקצאות.');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!program) return null;

  return (
    <Dialog open={isOpen} onOpenChange={() => onClose(false)}>
      <DialogContent className="bg-white border border-gray-200 shadow-xl max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900">הקצאת תוכנית: {program.name}</DialogTitle>
          <DialogDescription className="text-gray-600">בחר את המשתמשים שברצונך להקצות להם תוכנית זו.</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="חיפוש משתמשים..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <ScrollArea className="h-64 border rounded-md p-4">
            <div className="space-y-3">
              {filteredUsers.map(user => (
                <div key={user.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`user-assign-${user.id}`}
                    checked={selectedUserIds.has(user.id)}
                    onCheckedChange={() => handleToggleUser(user.id)}
                  />
                  <Label htmlFor={`user-assign-${user.id}`} className="flex-1 cursor-pointer">
                    {user.full_name || user.email}
                  </Label>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
        <DialogFooter className="bg-gray-50 px-6 py-4 -mx-6 -mb-6 mt-6">
          <Button variant="outline" onClick={() => onClose(false)}>ביטול</Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "שומר..." : "שמור שינויים"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
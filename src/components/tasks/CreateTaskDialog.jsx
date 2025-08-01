import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Task } from '@/api/entities';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function CreateTaskDialog({ isOpen, onClose, userId, onTaskCreated, editTask = null }) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState(null);
    const [priority, setPriority] = useState('medium');
    const [category, setCategory] = useState('personal');
    const [isSaving, setIsSaving] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        const fetchCurrentUser = async () => {
            try {
                const user = await User.me();
                setCurrentUser(user);
            } catch (e) {
                console.error("Could not fetch current user", e);
            }
        };

        if (isOpen) {
            fetchCurrentUser();
            if (editTask) {
                setTitle(editTask.title || '');
                setDescription(editTask.description || '');
                setDueDate(editTask.due_date ? new Date(editTask.due_date) : null);
                setPriority(editTask.priority || 'medium');
                setCategory(editTask.category || 'personal');
            } else {
                resetForm();
            }
        }
    }, [editTask, isOpen]);

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setDueDate(null);
        setPriority('medium');
        setCategory('personal');
    };

    const handleClose = () => {
        onClose();
    };

    const handleSave = async () => {
        if (!title.trim()) {
            alert('כותרת המשימה היא שדה חובה.');
            return;
        }
        if (!userId) {
            alert('שגיאה: מזהה משתמש חסר.');
            return;
        }

        setIsSaving(true);
        try {
            const taskData = {
                user_id: userId,
                title: title.trim(),
                description: description.trim(),
                due_date: dueDate ? dueDate.toISOString().split('T')[0] : null,
                priority: priority,
                category: category,
                is_completed: editTask?.is_completed || false,
                // On edit, keep original creator. On create, set current user as creator.
                assigned_by: editTask?.assigned_by || currentUser?.id,
            };

            if (editTask) {
                await Task.update(editTask.id, taskData);
            } else {
                await Task.create(taskData);
            }
            
            onTaskCreated();
            handleClose();
        } catch (error) {
            console.error("Error saving task:", error);
            alert('שגיאה בשמירת המשימה. נסה שוב.');
        } finally {
            setIsSaving(false);
        }
    };
    
    const getPriorityLabel = (p) => ({ low: 'נמוכה', medium: 'בינונית', high: 'גבוהה' }[p] || p);
    const getCategoryLabel = (c) => ({ training: 'אימון', nutrition: 'תזונה', admin: 'מנהלה', personal: 'אישי', other: 'אחר' }[c] || c);


    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-md bg-white" dir="rtl">
                <DialogHeader>
                    <DialogTitle>{editTask ? 'עריכת משימה' : 'יצירת משימה חדשה'}</DialogTitle>
                </DialogHeader>
                
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="title">כותרת *</Label>
                        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="description">תיאור</Label>
                        <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="due-date">תאריך יעד</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" className="w-full justify-start text-right font-normal">
                                        <CalendarIcon className="ml-2 h-4 w-4" />
                                        {dueDate ? format(dueDate, 'PPP', { locale: require('date-fns/locale/he') }) : <span>בחר תאריך</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar mode="single" selected={dueDate} onSelect={setDueDate} initialFocus />
                                </PopoverContent>
                            </Popover>
                        </div>
                         <div className="grid gap-2">
                            <Label htmlFor="priority">עדיפות</Label>
                             <Select value={priority} onValueChange={setPriority}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="low">{getPriorityLabel('low')}</SelectItem>
                                    <SelectItem value="medium">{getPriorityLabel('medium')}</SelectItem>
                                    <SelectItem value="high">{getPriorityLabel('high')}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                     <div className="grid gap-2">
                        <Label htmlFor="category">קטגוריה</Label>
                         <Select value={category} onValueChange={setCategory}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="training">{getCategoryLabel('training')}</SelectItem>
                                <SelectItem value="nutrition">{getCategoryLabel('nutrition')}</SelectItem>
                                <SelectItem value="admin">{getCategoryLabel('admin')}</SelectItem>
                                <SelectItem value="personal">{getCategoryLabel('personal')}</SelectItem>
                                <SelectItem value="other">{getCategoryLabel('other')}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="ghost" onClick={handleClose}>ביטול</Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        {editTask ? 'שמור שינויים' : 'צור משימה'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
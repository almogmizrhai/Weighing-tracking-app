
import React, { useState, useEffect } from 'react';
import { Goal } from '@/api/entities';
import { AppConfig } from '@/api/entities';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Calendar as CalendarIcon, Plus, X } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { format } from 'date-fns';

export default function CreateGoalDialog({ isOpen, onClose, userId, onGoalCreated }) {
    const [goalTemplates, setGoalTemplates] = useState([]);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [title, setTitle] = useState('');
    const [isCustomTitle, setIsCustomTitle] = useState(false);
    const [description, setDescription] = useState('');
    const [targetDate, setTargetDate] = useState(null);
    const [subGoals, setSubGoals] = useState([]);
    const [newSubGoal, setNewSubGoal] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchGoalTemplates();
            resetForm();
        }
    }, [isOpen]);

    const fetchGoalTemplates = async () => {
        try {
            const configs = await AppConfig.list();
            // FIX: Add fallback for goal templates
            if (configs.length > 0 && configs[0].goal_templates && configs[0].goal_templates.length > 0) {
                setGoalTemplates(configs[0].goal_templates);
            } else {
                // If no templates are configured, use a default list
                const defaultTemplates = [
                    { title: "ירידה במשקל", suggested_sub_goals: ["להתאמן 3 פעמים בשבוע", "לשתות 2 ליטר מים ביום", "הימנעות מסוכר לבן"] },
                    { title: "עלייה במסת שריר", suggested_sub_goals: ["לאכול 1.5 גרם חלבון לכל קג משקל גוף", "אימוני כוח 4 פעמים בשבוע", "שינה של 8 שעות בלילה"] },
                    { title: "שיפור כושר כללי", suggested_sub_goals: ["ביצוע 2 אימוני אירובי בשבוע", "הגעה ל-10,000 צעדים ביום"] }
                ];
                setGoalTemplates(defaultTemplates);
            }
        } catch (error) {
            console.error("Error fetching goal templates:", error);
        }
    };
    
    const resetForm = () => {
        setSelectedTemplate(null);
        setTitle('');
        setIsCustomTitle(false);
        setDescription('');
        setTargetDate(null);
        setSubGoals([]);
        setNewSubGoal('');
    };

    const handleTemplateChange = (templateTitle) => {
        if (templateTitle === 'custom') {
            setSelectedTemplate(null);
            setTitle('');
            setIsCustomTitle(true);
            setSubGoals([]);
        } else {
            const template = goalTemplates.find(t => t.title === templateTitle);
            setSelectedTemplate(template);
            setTitle(template.title);
            setIsCustomTitle(false);
            const suggested = template.suggested_sub_goals.map(sg => ({ title: sg, selected: false }));
            setSubGoals(suggested);
        }
    };
    
    const handleAddSubGoal = () => {
        if (newSubGoal.trim()) {
            setSubGoals([...subGoals, { title: newSubGoal.trim(), selected: true }]);
            setNewSubGoal('');
        }
    };

    const handleToggleSubGoal = (index) => {
        const updatedSubGoals = [...subGoals];
        updatedSubGoals[index].selected = !updatedSubGoals[index].selected;
        setSubGoals(updatedSubGoals);
    };

    const handleRemoveSubGoal = (index) => {
        const updatedSubGoals = [...subGoals];
        updatedSubGoals.splice(index, 1);
        setSubGoals(updatedSubGoals);
    };

    const handleSave = async () => {
        if (!title || !targetDate || !userId) {
            alert('נא למלא את כל שדות החובה: כותרת ותאריך יעד.');
            return;
        }
        setIsSaving(true);
        try {
            const finalSubGoals = subGoals
                .filter(sg => sg.selected)
                .map(sg => ({ title: sg.title, completed: false }));

            await Goal.create({
                user_id: userId,
                title,
                description,
                target_date: targetDate.toISOString().split('T')[0],
                sub_goals: finalSubGoals
            });
            onGoalCreated();
            onClose();
        } catch (error) {
            console.error("Error creating goal:", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl bg-white">
                <DialogHeader>
                    <DialogTitle>יצירת יעד חדש</DialogTitle>
                    <DialogDescription>הגדר את היעד הראשי שלך והוסף יעדי משנה שיעזרו לך להגיע לשם.</DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                    {/* Main Goal */}
                    <div>
                        <Label>בחר יעד עיקרי</Label>
                        <Select onValueChange={handleTemplateChange}>
                            <SelectTrigger><SelectValue placeholder="בחר מהרשימה..." /></SelectTrigger>
                            <SelectContent>
                                {goalTemplates.map((template, index) => (
                                    <SelectItem key={index} value={template.title}>{template.title}</SelectItem>
                                ))}
                                <SelectItem value="custom">אחר (יעד מותאם אישית)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {isCustomTitle && (
                        <div>
                            <Label htmlFor="custom-title">שם היעד שלך</Label>
                            <Input id="custom-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="לדוגמה: לרוץ 5 קילומטר" />
                        </div>
                    )}

                    <div>
                        <Label htmlFor="description">תיאור (אופציונלי)</Label>
                        <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="תאר את היעד שלך..." />
                    </div>

                    <div>
                        <Label>תאריך יעד *</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="outline" className="w-full justify-start text-left font-normal">
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {targetDate ? format(targetDate, 'PPP') : <span>בחר תאריך</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={targetDate} onSelect={setTargetDate} initialFocus /></PopoverContent>
                        </Popover>
                    </div>

                    {/* Sub Goals */}
                    <div className="space-y-2">
                        <Label>יעדים קטנים לאורך הדרך</Label>
                        {selectedTemplate && subGoals.length > 0 && (
                            <div className="p-3 bg-gray-50 border rounded-md space-y-2">
                                <p className="text-sm font-medium">הצעות ליעדי משנה:</p>
                                {subGoals.map((subGoal, index) => (
                                    !subGoal.custom && (
                                        <div key={index} className="flex items-center space-x-2">
                                            <Checkbox id={`subgoal-${index}`} checked={subGoal.selected} onCheckedChange={() => handleToggleSubGoal(index)} />
                                            <label htmlFor={`subgoal-${index}`} className="text-sm font-normal cursor-pointer">{subGoal.title}</label>
                                        </div>
                                    )
                                ))}
                            </div>
                        )}
                         <div className="flex gap-2">
                            <Input value={newSubGoal} onChange={(e) => setNewSubGoal(e.target.value)} placeholder="הוסף יעד משנה מותאם אישית" onKeyPress={(e) => e.key === 'Enter' && handleAddSubGoal()} />
                            <Button type="button" variant="outline" onClick={handleAddSubGoal}><Plus className="w-4 h-4" /></Button>
                        </div>
                        <div className="space-y-1">
                            {subGoals.map((subGoal, index) => (
                                subGoal.selected && (
                                    <div key={index} className="flex items-center justify-between text-sm bg-blue-50 p-2 rounded-md">
                                        <span>{subGoal.title}</span>
                                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveSubGoal(index)}><X className="h-3 w-3"/></Button>
                                    </div>
                                )
                            ))}
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>ביטול</Button>
                    <Button onClick={handleSave} disabled={isSaving || !title || !targetDate}>{isSaving ? "שומר..." : "צור יעד"}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

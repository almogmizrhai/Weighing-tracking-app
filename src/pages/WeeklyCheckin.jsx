
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { WeeklyCheckin as WeeklyCheckinEntity } from "@/api/entities";
import { Message } from "@/api/entities";
import { UploadFile } from "@/api/integrations";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Calendar,
  Scale,
  Camera,
  X,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Save,
  Upload,
  Dumbbell,
  MessageSquare,
  Lock,
  Edit,
  Send
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

const daysOfWeek = [
  'יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'יום שבת'
];

export default function WeeklyCheckin() {
  const [user, setUser] = useState(null);
  const [pageState, setPageState] = useState('loading'); // loading, showForm, showSubmitted, showLocked
  const [submittedCheckin, setSubmittedCheckin] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editRequestSent, setEditRequestSent] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    week_start: new Date().toISOString().split('T')[0],
    weight: '',
    waist: '',
    hips: '',
    arm: '',
    custom_measurements: {},
    workouts: [
      { date: '', type: '', completed: false, comment: '' },
      { date: '', type: '', completed: false, comment: '' },
      { date: '', type: '', completed: false, comment: '' },
      { date: '', type: '', completed: false, comment: '' }
    ],
    what_went_well: '',
    what_didnt_work: '',
    weekly_summary: '',
    progress_photos: []
  });

  useEffect(() => {
    checkSubmissionEligibility();
  }, []);

  const checkSubmissionEligibility = async () => {
    try {
      const userData = await User.me();
      setUser(userData);

      if (userData.checkin_day === undefined || userData.checkin_day === null) {
          setPageState('locked');
          setError('יום הצ\'ק-אין השבועי שלך עדיין לא הוגדר. פנה למנהל המערכת.');
          return;
      }

      const today = new Date();
      const todayDay = today.getDay(); // 0 for Sunday
      const checkinDay = userData.checkin_day;

      // Calculate current check-in window
      let daysSinceCheckinDay = todayDay - checkinDay;
      if (daysSinceCheckinDay < 0) daysSinceCheckinDay += 7;
      const windowStart = new Date(today);
      windowStart.setDate(today.getDate() - daysSinceCheckinDay);
      windowStart.setHours(0, 0, 0, 0);

      // Get all check-ins for the user, most recent first
      const allUserCheckins = await WeeklyCheckinEntity.filter(
        { user_id: userData.id },
        '-created_date'
      );

      // Find if a check-in for the current period exists
      const checkinForCurrentPeriod = allUserCheckins.find(c => new Date(c.created_date) >= windowStart);

      if (checkinForCurrentPeriod) {
        // Case 1: User has submitted THIS WEEK -> show read-only
        setSubmittedCheckin(checkinForCurrentPeriod);
        setFormData(checkinForCurrentPeriod);
        setPageState('showSubmitted');
        
        // Check if an edit request was already sent for this specific check-in
        const editRequests = await Message.filter({
            from_user: userData.id,
            content: { $regex: `צ'ק-אין השבועי שלו מתאריך ${new Date(checkinForCurrentPeriod.created_date).toLocaleDateString('he-IL')}` }
        });
        if (editRequests.length > 0) {
            setEditRequestSent(true);
        }

      } else if (todayDay === checkinDay) {
        // Case 2: User has NOT submitted this week, AND it's check-in day -> show form
        setFormData(prev => ({...prev, week_start: windowStart.toISOString().split('T')[0], user_id: userData.id }));
        setPageState('showForm');
      } else {
        // Case 3: User has NOT submitted this week, and it's NOT check-in day.
        if (allUserCheckins.length > 0) {
            // Show the LATEST submission (from a previous week) in read-only mode
            setSubmittedCheckin(allUserCheckins[0]);
            setFormData(allUserCheckins[0]);
            setPageState('showSubmitted');
        } else {
            // No check-ins exist at all -> Lock the page
            setPageState('locked');
            setError(`הצ'ק-אין השבועי שלך הוא ביום ${daysOfWeek[checkinDay]}. תוכל למלא אותו אז.`);
        }
      }

    } catch (error) {
      console.error("Error checking submission eligibility:", error);
      setPageState('locked');
      setError('שגיאה בבדיקת זכאות הגשה. נסה לרענן את הדף.');
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleWorkoutChange = (index, field, value) => {
    const newWorkouts = [...formData.workouts];
    newWorkouts[index][field] = value;
    setFormData(prev => ({ ...prev, workouts: newWorkouts }));
  };

  const handlePhotoUpload = async (file) => {
    if (!file) return;

    setIsUploading(true);
    try {
      const { file_url } = await UploadFile({ file });

      const photoData = {
        image_url: file_url,
        label: `תמונת מעקב ${new Date().toLocaleDateString('he-IL')}`,
        comment: ''
      };

      setFormData(prev => ({
        ...prev,
        progress_photos: [...prev.progress_photos, photoData]
      }));
    } catch (error) {
      setError('שגיאה בהעלאת התמונה');
    } finally {
      setIsUploading(false);
    }
  };

  const removePhoto = (index) => {
    setFormData(prev => ({
      ...prev,
      progress_photos: prev.progress_photos.filter((_, i) => i !== index)
    }));
  };

  const updatePhotoComment = (index, comment) => {
    const newPhotos = [...formData.progress_photos];
    newPhotos[index].comment = comment;
    setFormData(prev => ({ ...prev, progress_photos: newPhotos }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.weight) {
      setError('משקל הוא שדה חובה');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const processedData = {
        ...formData,
        weight: parseFloat(formData.weight),
        waist: formData.waist ? parseFloat(formData.waist) : null,
        hips: formData.hips ? parseFloat(formData.hips) : null,
        arm: formData.arm ? parseFloat(formData.arm) : null,
        workouts: formData.workouts.filter(workout => workout.type && workout.date)
      };

      await WeeklyCheckinEntity.create(processedData);

      setSuccess('הצ׳ק-אין השבועי נשמר בהצלחה!');
      setPageState('success');

      setTimeout(() => navigate(createPageUrl("Home")), 2000);

    } catch (error) {
      setError('שגיאה בשמירת הצ׳ק-אין. אנא נסה שוב.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditRequest = async () => {
    try {
      const admins = await User.filter({ role: 'admin' });
      if (admins.length === 0) {
          setError("לא נמצא מנהל מערכת לשלוח אליו בקשה.");
          return;
      }
      const admin = admins[0];

      await Message.create({
          from_user: user.id,
          to_user: admin.id,
          content: `המשתמש ${user.full_name} מבקש לערוך את הצ'ק-אין השבועי שלו מתאריך ${new Date(submittedCheckin.created_date).toLocaleDateString('he-IL')}.`,
          channel: 'in-app',
          priority: 'high'
      });

      setEditRequestSent(true);

    } catch (err) {
      setError("שגיאה בשליחת הבקשה. נסה שוב מאוחר יותר.");
    }
  };

  const renderLockedView = () => (
     <div className="p-6">
        <div className="max-w-2xl mx-auto">
          <Card className="text-center">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-gray-500" />
              </div>
              <h2 className="text-2xl font-bold mb-4">צ׳ק-אין שבועי</h2>
              <Alert variant="default" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
              <Button variant="outline" onClick={() => navigate(createPageUrl("Home"))}>
                <ArrowLeft className="w-4 h-4 ml-2" />
                חזור לדף הבית
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
  );

  const renderSuccessView = () => (
     <div className="p-6">
        <div className="max-w-2xl mx-auto">
          <Card className="text-center">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold mb-4">הצ׳ק-אין הושלם!</h2>
              <Alert className="mb-6 border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">{success}</AlertDescription>
              </Alert>
              <Button onClick={() => navigate(createPageUrl("Home"))} className="gradient-primary text-white">
                <ArrowLeft className="w-4 h-4 ml-2" />
                חזור לדף הבית
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
  );

  const renderForm = ({ readOnly = false }) => (
     <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
                {readOnly ? 'צפייה בצ׳ק-אין שבועי' : 'צ׳ק-אין שבועי'}
            </h1>
            <p className="text-gray-600 mt-1">
                {readOnly
                    ? `עדכון אחרון מתאריך ${new Date(submittedCheckin.created_date).toLocaleDateString('he-IL')}`
                    : 'עדכן את ההתקדמות שלך השבוע'}
            </p>
          </div>
          <Button variant="outline" onClick={() => navigate(createPageUrl("Home"))}>
            <ArrowLeft className="w-4 h-4 ml-2" />
            חזור
          </Button>
        </div>

        {readOnly && !editRequestSent && (
            <Alert className="mb-6 bg-blue-50 border-blue-200">
                <div className="flex items-center justify-between">
                    <p className="text-blue-800">הצ'ק-אין נשלח. לעריכה, יש לשלוח בקשה למנהל.</p>
                    <Button onClick={handleEditRequest} size="sm" className="bg-blue-500 text-white hover:bg-blue-600">
                        <Edit className="w-4 h-4 ml-2" />
                        בקשת עריכה
                    </Button>
                </div>
            </Alert>
        )}

        {readOnly && editRequestSent && (
            <Alert className="mb-6 bg-green-50 border-green-200">
                 <div className="flex items-center gap-2">
                    <Send className="w-4 h-4 text-green-700"/>
                    <p className="text-green-800 font-medium">בקשת העריכה נשלחה למנהל! תקבל מענה בהקדם.</p>
                </div>
            </Alert>
        )}

        <form onSubmit={readOnly ? (e) => e.preventDefault() : handleSubmit} className="space-y-8">
          {/* Body Measurements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-orange-500" />
                מדידות גוף
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="weight">משקל (ק״ג) *</Label>
                  <Input id="weight" type="number" step="0.1" value={formData.weight}
                    onChange={(e) => handleInputChange('weight', e.target.value)}
                    placeholder="70.5" className="mt-1" required disabled={readOnly} />
                </div>
                <div>
                  <Label htmlFor="waist">מותניים (ס״מ)</Label>
                  <Input id="waist" type="number" step="0.1" value={formData.waist}
                    onChange={(e) => handleInputChange('waist', e.target.value)}
                    placeholder="80" className="mt-1" disabled={readOnly} />
                </div>
                <div>
                  <Label htmlFor="hips">ירכיים (ס״מ)</Label>
                  <Input id="hips" type="number" step="0.1" value={formData.hips}
                    onChange={(e) => handleInputChange('hips', e.target.value)}
                    placeholder="90" className="mt-1" disabled={readOnly} />
                </div>
                <div>
                  <Label htmlFor="arm">זרוע (ס״מ)</Label>
                  <Input id="arm" type="number" step="0.1" value={formData.arm}
                    onChange={(e) => handleInputChange('arm', e.target.value)}
                    placeholder="30" className="mt-1" disabled={readOnly} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Workouts */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Dumbbell className="w-5 h-5 text-blue-500" />האימונים שלך השבוע</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {formData.workouts.map((workout, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-3">
                  <Badge variant="outline">אימון {index + 1}</Badge>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor={`workout-date-${index}`}>תאריך</Label>
                      <Input id={`workout-date-${index}`} type="date" value={workout.date} onChange={(e) => handleWorkoutChange(index, 'date', e.target.value)} className="mt-1" disabled={readOnly} />
                    </div>
                    <div>
                      <Label htmlFor={`workout-type-${index}`}>סוג אימון</Label>
                      <Input id={`workout-type-${index}`} value={workout.type} onChange={(e) => handleWorkoutChange(index, 'type', e.target.value)} placeholder="חזה וכתפיים" className="mt-1" disabled={readOnly}/>
                    </div>
                    <div className="flex items-center gap-2 mt-6">
                      <Checkbox id={`workout-completed-${index}`} checked={workout.completed} onCheckedChange={(checked) => handleWorkoutChange(index, 'completed', checked)} disabled={readOnly}/>
                      <Label htmlFor={`workout-completed-${index}`}>הושלם</Label>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor={`workout-comment-${index}`}>הערות</Label>
                    <Textarea id={`workout-comment-${index}`} value={workout.comment} onChange={(e) => handleWorkoutChange(index, 'comment', e.target.value)} placeholder="איך הרגשת באימון?" className="mt-1" disabled={readOnly}/>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Weekly Reflection */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><MessageSquare className="w-5 h-5 text-green-500" />רפלקציה שבועית</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="what_went_well">מה הלך טוב השבוע?</Label>
                <Textarea id="what_went_well" value={formData.what_went_well} onChange={(e) => handleInputChange('what_went_well', e.target.value)} placeholder="תאר הישגים..." className="mt-1" rows={3} disabled={readOnly} />
              </div>
              <div>
                <Label htmlFor="what_didnt_work">מה לא עבד כל כך טוב?</Label>
                <Textarea id="what_didnt_work" value={formData.what_didnt_work} onChange={(e) => handleInputChange('what_didnt_work', e.target.value)} placeholder="תאר אתגרים..." className="mt-1" rows={3} disabled={readOnly} />
              </div>
              <div>
                <Label htmlFor="weekly_summary">סיכום השבוע</Label>
                <Textarea id="weekly_summary" value={formData.weekly_summary} onChange={(e) => handleInputChange('weekly_summary', e.target.value)} placeholder="סיכום כללי..." className="mt-1" rows={4} disabled={readOnly}/>
              </div>
            </CardContent>
          </Card>

          {/* Progress Photos */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Camera className="w-5 h-5 text-purple-500" />תמונות מעקב</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {!readOnly && (
                 <div>
                    <input type="file" accept="image/*" onChange={(e) => handlePhotoUpload(e.target.files[0])} className="hidden" id="photo-upload" disabled={readOnly}/>
                    <label htmlFor="photo-upload" className={`flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg ${!readOnly && 'cursor-pointer hover:bg-gray-50'}`}>
                      <div className="text-center">
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">{isUploading ? 'מעלה תמונה...' : 'לחץ להעלאת תמונה'}</p>
                      </div>
                    </label>
                  </div>
              )}
              {formData.progress_photos && formData.progress_photos.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {formData.progress_photos.map((photo, index) => (
                    <div key={index} className="relative border rounded-lg p-4">
                      <img src={photo.image_url} alt={photo.label} className="w-full h-48 object-cover rounded-lg mb-3" />
                      <div className="space-y-2">
                        <Input value={photo.label} placeholder="תווית לתמונה" disabled={readOnly}
                            onChange={(e) => {
                                const newPhotos = [...formData.progress_photos];
                                newPhotos[index].label = e.target.value;
                                setFormData(prev => ({ ...prev, progress_photos: newPhotos }));
                            }}/>
                        <Textarea value={photo.comment} onChange={(e) => updatePhotoComment(index, e.target.value)} placeholder="הערה לתמונה" rows={2} disabled={readOnly}/>
                      </div>
                      {!readOnly && (
                        <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 bg-white shadow-md" onClick={() => removePhoto(index)}>
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {error && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>}

          {!readOnly && (
            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting} className="gradient-primary text-white px-8 py-3 text-lg">
                {isSubmitting ? 'שומר...' : <><Save className="w-5 h-5 ml-2" />שמור צ׳ק-אין</>}
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );

  switch (pageState) {
      case 'loading':
          return <div className="p-6 text-center">טוען נתונים...</div>;
      case 'showForm':
          return renderForm({ readOnly: false });
      case 'showSubmitted':
          return renderForm({ readOnly: true });
      case 'locked':
          return renderLockedView();
      case 'success':
          return renderSuccessView();
      default:
          return renderLockedView();
  }
}


import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { UploadFile } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  User as UserIcon,
  Edit,
  Save,
  Upload,
  FileText,
  Crown,
  Lock,
  Mail,
  Phone,
  Calendar,
  Scale,
  Ruler,
  Calculator,
  Settings as SettingsIcon,
  Eye,
  Utensils,
  ShieldCheck,
  Star, // Added for Quick Actions
  HelpCircle // Added for Quick Actions
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from 'react-router-dom'; // Assuming Link comes from react-router-dom

// Dummy function for createPageUrl to make the code runnable
// In a real application, this would likely be part of your routing utilities
const createPageUrl = (pageName) => {
  switch (pageName) {
    case "FAQ": return "/faq";
    case "Contact": return "/contact";
    default: return `/${pageName.toLowerCase()}`;
  }
};

// חישוב מדדי חילוף חומרים לפי הנוסחאות המדויקות
const calculateMetabolism = (user) => {
    console.log('Calculating metabolism for user:', user); // Debug

    if (!user || !user.gender || !user.weight || !user.height || !user.age) {
        console.log('Missing required data for metabolism calculation:', {
            gender: user?.gender,
            weight: user?.weight,
            height: user?.height,
            age: user?.age
        }); // Debug
        return { bmr: 0, rmr: 0, tdee: 0, tef: 0 };
    }

    let bmr = 0;

    // נוסחת Mifflin-St Jeor
    if (user.gender === 'male') {
        bmr = (10 * user.weight) + (6.25 * user.height) - (5 * user.age) + 5;
    } else if (user.gender === 'female') {
        bmr = (10 * user.weight) + (6.25 * user.height) - (5 * user.age) - 161;
    }

    console.log('Calculated BMR:', bmr); // Debug

    // RMR ≈ BMR (ניתן להוסיף 5% אם רוצים הבחנה)
    const rmr = Math.round(bmr * 1.05);

    // מקדמי פעילות לחישוב TDEE
    const activityFactors = {
        sedentary: 1.2,        // יושבני
        light: 1.375,          // פעילות קלה (1-3 בשבוע)
        moderate: 1.55,        // פעילות בינונית (3-5 בשבוע)
        active: 1.725,         // פעיל (6-7 בשבוע)
        very_active: 1.9       // פעיל מאוד (עבודה פיזית + אימונים)
    };

    const activityFactor = activityFactors[user.activity_level] || 1.2; // ברירת מחדל: יושבני
    const tdee = bmr * activityFactor;

    // TEF = 10% מה-TDEE
    const tef = tdee * 0.1;

    const result = {
        bmr: Math.round(bmr),
        rmr: rmr,
        tdee: Math.round(tdee),
        tef: Math.round(tef)
    };

    console.log('Final calculated values:', result); // Debug
    return result;
};

export default function Profile() {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [metabolicData, setMetabolicData] = useState({ bmr: 0, rmr: 0, tdee: 0, tef: 0 });

  useEffect(() => {
    loadUserData();
  }, []);

  // חישוב אוטומטי של המדדים כאשר משתנים הנתונים
  useEffect(() => {
      console.log('FormData changed, recalculating...', formData); // Debug
      const calculatedData = calculateMetabolism(formData);
      setMetabolicData(calculatedData);
  }, [formData.weight, formData.height, formData.age, formData.gender, formData.activity_level]);

  const loadUserData = async () => {
    try {
      const userData = await User.me();
      console.log('Loaded user data:', userData); // Debug
      setUser(userData);
      const initialFormData = {
        ...userData,
        // הוספת ברירות מחדל אם הנתונים חסרים
        activity_level: userData.activity_level || 'sedentary',
        notification_preferences: userData.notification_preferences || {
          email_new_message: false,
          in_app_new_message: false
        },
        nutrition_display_mode: userData.nutrition_display_mode || 'portions', // Default for new setting
        admin_view_mode: userData.admin_view_mode || 'full', // Default for new admin setting
        admin_can_edit_all_data: userData.admin_can_edit_all_data || false // Default for new admin setting
      };
      console.log('Initial form data:', initialFormData); // Debug
      setFormData(initialFormData);
    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await User.updateMyUserData(formData);
      setUser(formData);
      setEditMode(false);
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      setIsUploading(true);
      try {
          const { file_url } = await UploadFile({ file });
          handleInputChange('medical_document_url', file_url);
      } catch (error) {
          console.error("Error uploading file:", error);
      } finally {
          setIsUploading(false);
      }
  };

  const checkFreeAccess = () => {
    if (user?.subscription_type === 'premium') return true;

    if (user?.subscription_start) {
      const startDate = new Date(user.subscription_start);
      const now = new Date();
      const daysDiff = Math.floor((now - startDate) / (1000 * 60 * 60 * 24));
      return daysDiff <= 30;
    }
    return false;
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <UserIcon className="w-16 h-16 text-orange-500 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">טוען פרופיל...</p>
        </div>
      </div>
    );
  }

  const hasFullAccess = checkFreeAccess();

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">הפרופיל שלי</h1>
            <p className="text-gray-600 mt-1">נהל את הפרטים האישיים שלך</p>
          </div>
          <div className="flex items-center gap-2">
            {user?.subscription_type === 'premium' ? (
              <Badge className="bg-yellow-100 text-yellow-800">
                <Crown className="w-3 h-3 ml-1" />
                פרימיום
              </Badge>
            ) : (
              <Badge variant="secondary">חינם</Badge>
            )}
            <Button
              onClick={() => editMode ? handleSave() : setEditMode(true)}
              disabled={isSaving}
              className="gradient-primary text-white"
            >
              {editMode ? (
                <>
                  <Save className="w-4 h-4 ml-2" />
                  {isSaving ? 'שומר...' : 'שמור'}
                </>
              ) : (
                <>
                  <Edit className="w-4 h-4 ml-2" />
                  עריכה
                </>
              )}
            </Button>
          </div>
        </div>

        <Tabs defaultValue="personal" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="personal">פרטים אישיים</TabsTrigger>
            <TabsTrigger value="fitness">נתוני כושר</TabsTrigger>
            <TabsTrigger value="goals">יעדים</TabsTrigger>
            <TabsTrigger value="settings">הגדרות</TabsTrigger>
          </TabsList>

          <TabsContent value="personal">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5" />
                  פרטים אישיים
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="full_name">שם מלא</Label>
                    <Input
                      id="full_name"
                      value={formData.full_name || ''}
                      onChange={(e) => handleInputChange('full_name', e.target.value)}
                      disabled={!editMode}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">אימייל</Label>
                    <Input
                      id="email"
                      value={formData.email || ''}
                      disabled={true}
                      className="mt-1 bg-gray-50"
                      icon={<Mail className="w-4 h-4" />}
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">טלפון</Label>
                    <Input
                      id="phone"
                      value={formData.phone || ''}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      disabled={!editMode}
                      className="mt-1"
                      icon={<Phone className="w-4 h-4" />}
                    />
                  </div>
                  <div>
                    <Label htmlFor="age">גיל</Label>
                    <Input
                      id="age"
                      type="number"
                      value={formData.age || ''}
                      onChange={(e) => handleInputChange('age', parseInt(e.target.value))}
                      disabled={!editMode}
                      className="mt-1"
                      icon={<Calendar className="w-4 h-4" />}
                    />
                  </div>
                  {/* Moved Gender field here */}
                  <div>
                      <Label htmlFor="gender">מגדר</Label>
                      <Select
                          value={formData.gender || ''}
                          onValueChange={(value) => handleInputChange('gender', value)}
                          disabled={!editMode}
                      >
                          <SelectTrigger className="mt-1">
                              <SelectValue placeholder="בחר מגדר" />
                          </SelectTrigger>
                          <SelectContent>
                              <SelectItem value="male">זכר</SelectItem>
                              <SelectItem value="female">נקבה</SelectItem>
                              <SelectItem value="other">אחר</SelectItem>
                          </SelectContent>
                      </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="fitness">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Scale className="w-5 h-5" />
                    מדדי גוף
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="weight">משקל (ק״ג)</Label>
                      <Input
                        id="weight"
                        type="number"
                        step="0.1"
                        value={formData.weight || ''}
                        onChange={(e) => handleInputChange('weight', parseFloat(e.target.value))}
                        disabled={!editMode}
                        className="mt-1"
                        icon={<Scale className="w-4 h-4" />}
                      />
                    </div>
                    <div>
                      <Label htmlFor="height">גובה (ס״מ)</Label>
                      <Input
                        id="height"
                        type="number"
                        value={formData.height || ''}
                        onChange={(e) => handleInputChange('height', parseInt(e.target.value))}
                        disabled={!editMode}
                        className="mt-1"
                        icon={<Ruler className="w-4 h-4" />}
                      />
                    </div>
                  </div>
                  {formData.weight && formData.height && (
                    <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm font-medium text-blue-900">
                        BMI: {((formData.weight / Math.pow(formData.height / 100, 2)).toFixed(1))}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="w-5 h-5"/>
                    מחשבונים מטבוליים
                  </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <Label htmlFor="activity_level">רמת פעילות</Label>
                            <Select
                                value={formData.activity_level || 'sedentary'}
                                onValueChange={(value) => handleInputChange('activity_level', value)}
                                disabled={!editMode}
                            >
                                <SelectTrigger className="mt-1">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="sedentary">יושבני (ללא פעילות)</SelectItem>
                                    <SelectItem value="light">פעילות קלה (1-3 אימונים/שבוע)</SelectItem>
                                    <SelectItem value="moderate">פעילות מתונה (3-5 אימונים/שבוע)</SelectItem>
                                    <SelectItem value="active">פעילות גבוהה (6-7 אימונים/שבוע)</SelectItem>
                                    <SelectItem value="very_active">פעילות עצימה מאוד / עבודה פיזית</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        {/* Gender field moved to "personal" tab */}
                    </div>

                    {/* תצוגת המדדים המחושבים */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div className="p-4 bg-blue-50 rounded-lg">
                            <p className="text-xs font-medium text-blue-900 mb-1">BMR</p>
                            <p className="text-sm text-blue-700 mb-2">חילוף חומרים בסיסי</p>
                            <p className="text-2xl font-bold text-blue-900">{metabolicData.bmr}</p>
                            <p className="text-xs text-blue-600">קלוריות/יום</p>
                        </div>
                        <div className="p-4 bg-green-50 rounded-lg">
                            <p className="text-xs font-medium text-green-900 mb-1">RMR</p>
                            <p className="text-sm text-green-700 mb-2">חילוף חומרים במנוחה</p>
                            <p className="text-2xl font-bold text-green-900">{metabolicData.rmr}</p>
                            <p className="text-xs text-green-600">קלוריות/יום</p>
                        </div>
                        <div className="p-4 bg-orange-50 rounded-lg">
                            <p className="text-xs font-medium text-orange-900 mb-1">TDEE</p>
                            <p className="text-sm text-orange-700 mb-2">הוצאה קלורית יומית</p>
                            <p className="text-2xl font-bold text-orange-900">{metabolicData.tdee}</p>
                            <p className="text-xs text-orange-600">קלוריות/יום</p>
                        </div>
                        <div className="p-4 bg-purple-50 rounded-lg">
                            <p className="text-xs font-medium text-purple-900 mb-1">TEF</p>
                            <p className="text-sm text-purple-700 mb-2">אפקט תרמי של מזון</p>
                            <p className="text-2xl font-bold text-purple-900">{metabolicData.tef}</p>
                            <p className="text-xs text-purple-600">קלוריות/יום</p>
                        </div>
                    </div>

                    {/* הסבר על המדדים וכלי דיבאג */}
                    <div className="mt-6 space-y-4">
                        {metabolicData.bmr > 0 ? (
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <h4 className="font-semibold mb-2">הסבר על המדדים:</h4>
                                <div className="text-sm text-gray-700 space-y-1">
                                    <p><strong>BMR:</strong> כמות הקלוריות שהגוף שורף במנוחה מוחלטת</p>
                                    <p><strong>RMR:</strong> כמות הקלוריות שהגוף שורף במצב רגוע</p>
                                    <p><strong>TDEE:</strong> סך כל הקלוריות שאתה שורף ביום (כולל פעילות)</p>
                                    <p><strong>TEF:</strong> קלוריות שנשרפות בעיכול המזון (10% מה-TDEE)</p>
                                </div>
                            </div>
                        ) : (
                            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                <h4 className="font-semibold mb-2 text-yellow-800">להצגת המדדים, נדרשים הנתונים הבאים:</h4>
                                <div className="text-sm text-yellow-700 space-y-1">
                                    <p>• גיל: {formData.age ? `${formData.age} שנים` : '❌ חסר'}</p>
                                    <p>• מגדר: {formData.gender ? (formData.gender === 'male' ? 'זכר' : formData.gender === 'female' ? 'נקבה' : 'אחר') : '❌ חסר'}</p>
                                    <p>• משקל: {formData.weight ? `${formData.weight} ק"ג` : '❌ חסר'}</p>
                                    <p>• גובה: {formData.height ? `${formData.height} ס"מ` : '❌ חסר'}</p>
                                    <p>• רמת פעילות: {formData.activity_level ? '✅ מוגדר' : '❌ חסר'}</p>
                                </div>
                                <p className="text-sm text-yellow-600 mt-2 font-medium">
                                    לחץ על "עריכה" ומלא את הפרטים החסרים כדי לראות את החישובים
                                </p>
                            </div>
                        )}
                    </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>בעיות בריאות</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="health_condition"
                      checked={formData.health_condition || false}
                      onCheckedChange={(checked) => handleInputChange('health_condition', checked)}
                      disabled={!editMode}
                    />
                    <Label htmlFor="health_condition">יש לי בעיות בריאות</Label>
                  </div>
                  {formData.health_condition && (
                    <>
                      <div>
                        <Label htmlFor="health_details">פרטי בעיות בריאות</Label>
                        <Textarea
                          id="health_details"
                          value={formData.health_details || ''}
                          onChange={(e) => handleInputChange('health_details', e.target.value)}
                          disabled={!editMode}
                          placeholder="תאר את בעיות הבריאות שלך..."
                          className="mt-1"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>אישור רפואי</Label>
                        <input
                          id="medical-doc-upload"
                          type="file"
                          accept="image/*,application/pdf,.doc,.docx"
                          onChange={handleFileUpload}
                          disabled={!editMode || isUploading}
                          className="hidden"
                        />
                        <label
                          htmlFor="medical-doc-upload"
                          className={`flex items-center gap-2 p-2 border rounded-md ${!editMode ? 'bg-gray-100' : 'cursor-pointer hover:bg-gray-50'}`}
                        >
                            {isUploading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
                                    <span>מעלה...</span>
                                </>
                            ) : (
                                <Upload className="w-4 h-4"/>
                            )}
                            {formData.medical_document_url ? 'החלף קובץ' : 'העלה קובץ'}
                        </label>
                        {formData.medical_document_url && (
                            <div className="flex items-center gap-2 text-sm text-blue-600">
                                <FileText className="w-4 h-4" />
                                <a href={formData.medical_document_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                    צפה במסמך שהועלה
                                </a>
                            </div>
                        )}
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="goals">
            {hasFullAccess ? (
              <Card>
                <CardHeader>
                  <CardTitle>היעדים שלי</CardTitle>
                </CardHeader>
                <CardContent>
                  <div>
                    <Label htmlFor="goals">יעדי אימון</Label>
                    <Textarea
                      id="goals"
                      value={formData.goals?.join('\n') || ''}
                      onChange={(e) => handleInputChange('goals', e.target.value.split('\n').filter(g => g.trim()))}
                      disabled={!editMode}
                      placeholder="רשום את היעדים שלך, כל יעד בשורה נפרדת..."
                      className="mt-1"
                      rows={5}
                    />
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-orange-50 border-orange-200">
                <CardContent className="p-8 text-center">
                  <Lock className="w-16 h-16 text-orange-500 mx-auto mb-4" />
                  <h3 className="text-lg font-bold mb-2">גישה מוגבלת</h3>
                  <p className="text-gray-600 mb-4">ניתן לשדרג לתוכנית מלאה</p>
                  <Button
                    onClick={() => window.open('https://jordanpro.pay/upgrade', '_blank')}
                    className="gradient-primary text-white"
                  >
                    <Crown className="w-4 h-4 ml-2" />
                    שדרג לתוכנית מלאה
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <SettingsIcon className="w-5 h-5" />
                  הגדרות
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Quick Actions - MOVED HERE */}
                <div className="space-y-4 p-4 border rounded-lg bg-blue-50 border-blue-200">
                  <h3 className="font-medium text-lg flex items-center gap-2">
                    <Star className="w-5 h-5 text-blue-600" />
                    פעולות מהירות
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    <Button asChild variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-100">
                      <Link to={createPageUrl("FAQ")} className="flex items-center gap-2">
                        <HelpCircle className="w-4 h-4" />
                        שאלות נפוצות
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="border-green-300 text-green-700 hover:bg-green-100">
                      <Link to={createPageUrl("Contact")} className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        צור קשר
                      </Link>
                    </Button>
                  </div>
                </div>

                 <div className="space-y-4 p-4 border rounded-lg">
                    <h3 className="font-medium text-lg flex items-center gap-2"><Eye/>העדפות תצוגה</h3>
                    <div>
                        <Label>תצוגת תכנית תזונה</Label>
                        <p className="text-sm text-gray-600 mb-2">בחר את תצוגת ברירת המחדל עבור תכניות תזונה.</p>
                        <Select
                            value={formData.nutrition_display_mode || 'portions'}
                            onValueChange={(value) => handleInputChange('nutrition_display_mode', value)}
                            disabled={!editMode}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="portions">
                                    <div className="flex items-center gap-2"><Utensils className="w-4 h-4" />תצוגת מנות (פשוט)</div>
                                </SelectItem>
                                <SelectItem value="calories">
                                    <div className="flex items-center gap-2"><Calculator className="w-4 h-4" />תצוגת קלוריות (מפורט)</div>
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="space-y-4 p-4 border rounded-lg">
                  <h3 className="font-medium text-lg">התראות</h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>התראות אימייל</Label>
                      <p className="text-sm text-gray-600">קבל התראות על הודעות חדשות באימייל</p>
                    </div>
                    <Checkbox
                      checked={formData.notification_preferences?.email_new_message || false}
                      onCheckedChange={(checked) => handleInputChange('notification_preferences', {
                        ...formData.notification_preferences,
                        email_new_message: checked
                      })}
                      disabled={!editMode}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>התראות באפליקציה</Label>
                      <p className="text-sm text-gray-600">קבל התראות על הודעות חדשות באפליקציה</p>
                    </div>
                    <Checkbox
                      checked={formData.notification_preferences?.in_app_new_message || false}
                      onCheckedChange={(checked) => handleInputChange('notification_preferences', {
                        ...formData.notification_preferences,
                        in_app_new_message: checked
                      })}
                      disabled={!editMode}
                    />
                  </div>
                </div>

                {/* Admin-only settings */}
                {user?.role === 'admin' && (
                    <div className="space-y-4 p-4 border rounded-lg bg-red-50 border-red-200">
                        <h3 className="font-medium text-lg flex items-center gap-2 text-red-800">
                            <ShieldCheck className="w-5 h-5 text-red-600" />
                            הגדרות מנהל
                        </h3>
                        <div>
                            <Label htmlFor="admin_view_mode">מצב תצוגה עבור משתמשים</Label>
                            <p className="text-sm text-gray-600 mb-2">קבע את מצב התצוגה הכללי עבור משתמשים בפלטפורמה.</p>
                            <Select
                                value={formData.admin_view_mode || 'full'}
                                onValueChange={(value) => handleInputChange('admin_view_mode', value)}
                                disabled={!editMode}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="בחר מצב תצוגה" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="full">גישה מלאה</SelectItem>
                                    <SelectItem value="restricted">גישה מוגבלת</SelectItem>
                                    <SelectItem value="trial">תקופת ניסיון</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <Label htmlFor="admin_can_edit_all_data">הרשאת עריכת נתונים כוללת</Label>
                                <p className="text-sm text-gray-600">אפשר למשתמשים בעלי הרשאה מתאימה לערוך את כל נתוני המערכת.</p>
                            </div>
                            <Checkbox
                                id="admin_can_edit_all_data"
                                checked={formData.admin_can_edit_all_data || false}
                                onCheckedChange={(checked) => handleInputChange('admin_can_edit_all_data', checked)}
                                disabled={!editMode}
                            />
                        </div>
                    </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

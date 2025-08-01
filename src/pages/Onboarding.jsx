
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { UploadFile } from "@/api/integrations";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  ArrowLeft, 
  ArrowRight, 
  User as UserIcon, 
  Phone, 
  Mail,
  Calendar,
  Scale,
  Ruler,
  Heart,
  Target,
  Camera,
  Briefcase,
  Dumbbell,
  Apple,
  AlertTriangle,
  CheckCircle,
  Upload
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";

const TOTAL_STEPS = 7;

const GOALS_OPTIONS = [
  'ירידה במשקל',
  'עלייה במשקל',
  'בניית שריר',
  'שיפור כושר',
  'הגברת כוח',
  'הדרכה תזונתית',
  'שיקום',
  'אחר'
];

const TRAINING_TYPES = [
  'חדר כושר',
  'ריצה',
  'אימון פונקציונאלי',
  'יוגה',
  'פילאטיס',
  'שחייה',
  'רכיבה על אופניים',
  'אימון בבית',
  'אחר'
];

export default function Onboarding() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    email: '',
    age: '',
    gender: '',
    weight: '',
    height: '',
    health_condition: false,
    health_details: '',
    goals: [],
    current_photo: '',
    desired_photo: '',
    job_type: '',
    currently_training: false,
    training_types: [],
    training_description: '',
    nutrition_description: '',
    allergies: false,
    allergy_details: ''
  });
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    checkIfOnboardingNeeded();
  }, []);

  const checkIfOnboardingNeeded = async () => {
    try {
      const user = await User.me();
      // Only force onboarding for users with 'user' role
      if (user.role !== 'user' || user.onboarding_completed) {
        navigate(createPageUrl("Dashboard"));
      }
    } catch (error) {
      console.error("Error checking onboarding status:", error);
      navigate(createPageUrl("Dashboard")); // Failsafe
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError('');
  };

  const handleArrayChange = (field, value, checked) => {
    setFormData(prev => ({
      ...prev,
      [field]: checked 
        ? [...prev[field], value]
        : prev[field].filter(item => item !== value)
    }));
  };

  const handleFileUpload = async (file, field) => {
    if (!file) return;
    
    setIsUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      handleInputChange(field, file_url);
    } catch (error) {
      setError('שגיאה בהעלאת הקובץ');
    } finally {
      setIsUploading(false);
    }
  };

  const validateStep = () => {
    switch (currentStep) {
      case 1:
        return formData.full_name && formData.phone && formData.email;
      case 2:
        return formData.age && formData.gender && formData.weight && formData.height;
      case 3:
        return true; // Health condition is optional
      case 4:
        return formData.goals.length > 0 && formData.current_photo;
      case 5:
        return formData.job_type;
      case 6:
        return true; // Training info is optional
      case 7:
        return true; // Nutrition info is optional
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (validateStep()) {
      setCurrentStep(prev => Math.min(prev + 1, TOTAL_STEPS));
    } else {
      setError('אנא השלם את כל השדות הנדרשים');
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const submitForm = async () => {
    if (!validateStep()) {
      setError('אנא השלם את כל השדות הנדרשים');
      return;
    }

    setIsSubmitting(true);
    try {
      await User.updateMyUserData({
        ...formData,
        onboarding_completed: true,
        subscription_type: 'free',
        subscription_start: new Date().toISOString().split('T')[0]
      });
      
      navigate(createPageUrl("Dashboard"));
    } catch (error) {
      setError('שגיאה בשמירת הנתונים. אנא נסה שוב.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <UserIcon className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-2">בואו נכיר!</h2>
              <p className="text-gray-600">נתחיל עם הפרטים הבסיסיים שלך</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="full_name">שם מלא *</Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => handleInputChange('full_name', e.target.value)}
                  placeholder="הכנס את שמך המלא"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="phone">מספר טלפון *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="050-1234567"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="email">כתובת אימייל *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="example@email.com"
                  className="mt-1"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Scale className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">נתונים פיזיים</h2>
              <p className="text-gray-600">הנתונים יעזרו לנו לבנות תוכנית מותאמת</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="age">גיל *</Label>
                <Input
                  id="age"
                  type="number"
                  value={formData.age}
                  onChange={(e) => handleInputChange('age', parseInt(e.target.value))}
                  placeholder="25"
                  className="mt-1"
                />
              </div>

              <div>
                <Label>מגדר *</Label>
                <RadioGroup 
                  value={formData.gender} 
                  onValueChange={(value) => handleInputChange('gender', value)}
                  className="mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="male" id="male" />
                    <Label htmlFor="male">זכר</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="female" id="female" />
                    <Label htmlFor="female">נקבה</Label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <Label htmlFor="weight">משקל (ק״ג) *</Label>
                <Input
                  id="weight"
                  type="number"
                  value={formData.weight}
                  onChange={(e) => handleInputChange('weight', parseFloat(e.target.value))}
                  placeholder="70"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="height">גובה (ס״מ) *</Label>
                <Input
                  id="height"
                  type="number"
                  value={formData.height}
                  onChange={(e) => handleInputChange('height', parseFloat(e.target.value))}
                  placeholder="170"
                  className="mt-1"
                />
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">מצב בריאותי</h2>
              <p className="text-gray-600">חשוב לנו לדעת על מגבלות או בעיות בריאות</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="health_condition"
                  checked={formData.health_condition}
                  onCheckedChange={(checked) => handleInputChange('health_condition', checked)}
                />
                <Label htmlFor="health_condition">יש לי בעיות בריאות או מגבלות</Label>
              </div>

              {formData.health_condition && (
                <div>
                  <Label htmlFor="health_details">פרט על הבעיות הבריאותיות</Label>
                  <Textarea
                    id="health_details"
                    value={formData.health_details}
                    onChange={(e) => handleInputChange('health_details', e.target.value)}
                    placeholder="פרט על בעיות בריאות, פציעות, או מגבלות"
                    className="mt-1"
                  />
                </div>
              )}

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="allergies"
                  checked={formData.allergies}
                  onCheckedChange={(checked) => handleInputChange('allergies', checked)}
                />
                <Label htmlFor="allergies">יש לי אלרגיות</Label>
              </div>

              {formData.allergies && (
                <div>
                  <Label htmlFor="allergy_details">פרט על האלרגיות</Label>
                  <Textarea
                    id="allergy_details"
                    value={formData.allergy_details}
                    onChange={(e) => handleInputChange('allergy_details', e.target.value)}
                    placeholder="פרט על אלרגיות למזון או לחומרים"
                    className="mt-1"
                  />
                </div>
              )}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">היעדים שלך</h2>
              <p className="text-gray-600">בחר את היעדים שלך ועלה תמונה נוכחית</p>
            </div>

            <div className="space-y-6">
              <div>
                <Label>יעדי האימון *</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {GOALS_OPTIONS.map((goal) => (
                    <div key={goal} className="flex items-center space-x-2">
                      <Checkbox
                        id={goal}
                        checked={formData.goals.includes(goal)}
                        onCheckedChange={(checked) => handleArrayChange('goals', goal, checked)}
                      />
                      <Label htmlFor={goal} className="text-sm">{goal}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label>תמונה נוכחית *</Label>
                <div className="mt-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e.target.files[0], 'current_photo')}
                    className="hidden"
                    id="current_photo"
                  />
                  <label
                    htmlFor="current_photo"
                    className="flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"
                  >
                    {formData.current_photo ? (
                      <img 
                        src={formData.current_photo} 
                        alt="Current" 
                        className="h-full w-full object-cover rounded-lg"
                      />
                    ) : (
                      <div className="text-center">
                        <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">
                          {isUploading ? 'מעלה...' : 'לחץ להעלאת תמונה'}
                        </p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div>
                <Label>תמונה רצויה (אופציונאלי)</Label>
                <div className="mt-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e.target.files[0], 'desired_photo')}
                    className="hidden"
                    id="desired_photo"
                  />
                  <label
                    htmlFor="desired_photo"
                    className="flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"
                  >
                    {formData.desired_photo ? (
                      <img 
                        src={formData.desired_photo} 
                        alt="Desired" 
                        className="h-full w-full object-cover rounded-lg"
                      />
                    ) : (
                      <div className="text-center">
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">
                          {isUploading ? 'מעלה...' : 'לחץ להעלאת תמונה'}
                        </p>
                      </div>
                    )}
                  </label>
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase className="w-8 h-8 text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">סגנון חיים</h2>
              <p className="text-gray-600">נרצה לדעת על סגנון החיים שלך</p>
            </div>

            <div>
              <Label>סוג העבודה *</Label>
              <RadioGroup 
                value={formData.job_type} 
                onValueChange={(value) => handleInputChange('job_type', value)}
                className="mt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="office" id="office" />
                  <Label htmlFor="office">עבודה משרדית (יושב רוב הזמן)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="physical" id="physical" />
                  <Label htmlFor="physical">עבודה פיזית (עומד ונע)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="intense" id="intense" />
                  <Label htmlFor="intense">עבודה פיזית כבדה</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Dumbbell className="w-8 h-8 text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">רקע אימונים</h2>
              <p className="text-gray-600">ספר לנו על הניסיון שלך באימונים</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="currently_training"
                  checked={formData.currently_training}
                  onCheckedChange={(checked) => handleInputChange('currently_training', checked)}
                />
                <Label htmlFor="currently_training">אני מתאמן כרגע</Label>
              </div>

              {formData.currently_training && (
                <>
                  <div>
                    <Label>סוגי אימון שאני עושה</Label>
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      {TRAINING_TYPES.map((type) => (
                        <div key={type} className="flex items-center space-x-2">
                          <Checkbox
                            id={type}
                            checked={formData.training_types.includes(type)}
                            onCheckedChange={(checked) => handleArrayChange('training_types', type, checked)}
                          />
                          <Label htmlFor={type} className="text-sm">{type}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="training_description">תיאור האימון הנוכחי</Label>
                    <Textarea
                      id="training_description"
                      value={formData.training_description}
                      onChange={(e) => handleInputChange('training_description', e.target.value)}
                      placeholder="תאר את שגרת האימון שלך..."
                      className="mt-1"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        );

      case 7:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Apple className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">תזונה</h2>
              <p className="text-gray-600">כמעט סיימנו! ספר לנו על הרגלי התזונה שלך</p>
            </div>

            <div>
              <Label htmlFor="nutrition_description">תיאור התזונה הנוכחית</Label>
              <Textarea
                id="nutrition_description"
                value={formData.nutrition_description}
                onChange={(e) => handleInputChange('nutrition_description', e.target.value)}
                placeholder="תאר את הרגלי התזונה שלך, מה אתה אוהב לאכול, מה אתה נמנע ממנו..."
                className="mt-1"
                rows={4}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <Dumbbell className="w-8 h-8 text-white" />
          </div>
          <h1 className="orbitron text-3xl font-bold text-gray-900 mb-2">JordanPro</h1>
          <p className="text-gray-600">בואו נכיר אותך טוב יותר</p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">שלב {currentStep} מתוך {TOTAL_STEPS}</span>
            <span className="text-sm text-gray-500">{Math.round((currentStep / TOTAL_STEPS) * 100)}%</span>
          </div>
          <Progress value={(currentStep / TOTAL_STEPS) * 100} className="h-2" />
        </div>

        {/* Form */}
        <Card className="shadow-lg">
          <CardContent className="p-8">
            {renderStep()}

            {error && (
              <Alert variant="destructive" className="mt-6">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                className="flex items-center gap-2"
              >
                <ArrowRight className="w-4 h-4" />
                הקודם
              </Button>

              {currentStep < TOTAL_STEPS ? (
                <Button
                  onClick={nextStep}
                  disabled={!validateStep()}
                  className="flex items-center gap-2 gradient-primary text-white"
                >
                  הבא
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  onClick={submitForm}
                  disabled={!validateStep() || isSubmitting}
                  className="flex items-center gap-2 gradient-primary text-white"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      שומר...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      סיים הכנה
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

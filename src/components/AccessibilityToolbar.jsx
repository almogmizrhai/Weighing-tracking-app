import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Accessibility, 
  Type, 
  Eye, 
  Contrast, 
  RotateCcw,
  X,
  Minus,
  Plus,
  Keyboard
} from 'lucide-react';

const AccessibilityToolbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState({
    fontSize: 100,
    highContrast: false,
    dyslexiaMode: false,
    linkHighlight: false,
    keyboardNavigation: true
  });

  // Load settings from localStorage on component mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('accessibility-settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
        applySettings(parsed);
      } catch (error) {
        console.error('Error loading accessibility settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('accessibility-settings', JSON.stringify(settings));
    applySettings(settings);
  }, [settings]);

  const applySettings = (newSettings) => {
    const root = document.documentElement;
    
    // Apply font size
    root.style.fontSize = `${newSettings.fontSize}%`;
    
    // Apply high contrast
    if (newSettings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
    
    // Apply dyslexia mode
    if (newSettings.dyslexiaMode) {
      root.classList.add('dyslexia-mode');
    } else {
      root.classList.remove('dyslexia-mode');
    }
    
    // Apply link highlight
    if (newSettings.linkHighlight) {
      root.classList.add('link-highlight');
    } else {
      root.classList.remove('link-highlight');
    }
    
    // Apply keyboard navigation
    if (newSettings.keyboardNavigation) {
      root.classList.add('keyboard-navigation');
    } else {
      root.classList.remove('keyboard-navigation');
    }
  };

  const updateSetting = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const resetSettings = () => {
    const defaultSettings = {
      fontSize: 100,
      highContrast: false,
      dyslexiaMode: false,
      linkHighlight: false,
      keyboardNavigation: true
    };
    setSettings(defaultSettings);
  };

  const increaseFontSize = () => {
    if (settings.fontSize < 150) {
      updateSetting('fontSize', Math.min(settings.fontSize + 10, 150));
    }
  };

  const decreaseFontSize = () => {
    if (settings.fontSize > 100) {
      updateSetting('fontSize', Math.max(settings.fontSize - 10, 100));
    }
  };

  return (
    <>
      {/* Accessibility Button - Fixed Position */}
      <div className="fixed bottom-4 left-4 z-50">
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-3 shadow-lg"
          title="פתח תפריט נגישות"
          aria-label="פתח תפריט נגישות"
        >
          <Accessibility className="w-6 h-6" />
        </Button>
      </div>

      {/* Accessibility Panel */}
      {isOpen && (
        <div className="fixed bottom-20 left-4 z-50 w-80">
          <Card className="shadow-xl border-2 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Accessibility className="w-5 h-5 text-blue-600" />
                  נגישות
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  aria-label="סגור תפריט נגישות"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-4">
                {/* Font Size */}
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Type className="w-4 h-4" />
                    גודל גופן: {settings.fontSize}%
                  </label>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={decreaseFontSize}
                      disabled={settings.fontSize <= 100}
                      aria-label="הקטן גופן"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <div className="flex-1 text-center text-sm">
                      {settings.fontSize === 100 ? 'רגיל' : 
                       settings.fontSize === 110 ? 'גדול' :
                       settings.fontSize === 120 ? 'גדול יותר' :
                       settings.fontSize === 130 ? 'גדול מאוד' :
                       settings.fontSize === 140 ? 'הכי גדול' :
                       settings.fontSize === 150 ? 'מקסימלי' : `${settings.fontSize}%`}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={increaseFontSize}
                      disabled={settings.fontSize >= 150}
                      aria-label="הגדל גופן"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* High Contrast */}
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Contrast className="w-4 h-4" />
                    ניגודיות גבוהה
                  </label>
                  <Button
                    variant={settings.highContrast ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateSetting('highContrast', !settings.highContrast)}
                    aria-pressed={settings.highContrast}
                  >
                    {settings.highContrast ? 'פעיל' : 'כבוי'}
                  </Button>
                </div>

                {/* Dyslexia Mode */}
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    מצב דיסלקסיה
                  </label>
                  <Button
                    variant={settings.dyslexiaMode ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateSetting('dyslexiaMode', !settings.dyslexiaMode)}
                    aria-pressed={settings.dyslexiaMode}
                  >
                    {settings.dyslexiaMode ? 'פעיל' : 'כבוי'}
                  </Button>
                </div>

                {/* Link Highlight */}
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Type className="w-4 h-4" />
                    הדגשת קישורים
                  </label>
                  <Button
                    variant={settings.linkHighlight ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateSetting('linkHighlight', !settings.linkHighlight)}
                    aria-pressed={settings.linkHighlight}
                  >
                    {settings.linkHighlight ? 'פעיל' : 'כבוי'}
                  </Button>
                </div>

                {/* Keyboard Navigation */}
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Keyboard className="w-4 h-4" />
                    ניווט במקלדת
                  </label>
                  <Button
                    variant={settings.keyboardNavigation ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateSetting('keyboardNavigation', !settings.keyboardNavigation)}
                    aria-pressed={settings.keyboardNavigation}
                  >
                    {settings.keyboardNavigation ? 'פעיל' : 'כבוי'}
                  </Button>
                </div>

                {/* Reset Button */}
                <div className="pt-2 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={resetSettings}
                    className="w-full"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    איפוס הגדרות
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Accessibility Styles */}
      <style jsx global>{`
        /* High Contrast Mode */
        .high-contrast {
          background: #000000 !important;
          color: #ffffff !important;
        }
        
        .high-contrast * {
          background-color: #000000 !important;
          color: #ffffff !important;
          border-color: #ffffff !important;
        }
        
        .high-contrast .bg-white {
          background-color: #1a1a1a !important;
        }
        
        .high-contrast .bg-gray-50, .high-contrast .bg-gray-100 {
          background-color: #2a2a2a !important;
        }
        
        .high-contrast .text-gray-600, .high-contrast .text-gray-500 {
          color: #cccccc !important;
        }
        
        .high-contrast .gradient-primary {
          background: linear-gradient(135deg, #ffffff 0%, #cccccc 100%) !important;
          color: #000000 !important;
        }
        
        /* Dyslexia Mode */
        .dyslexia-mode {
          font-family: 'Comic Sans MS', cursive !important;
          letter-spacing: 0.12em !important;
          line-height: 1.6 !important;
        }
        
        .dyslexia-mode * {
          font-family: 'Comic Sans MS', cursive !important;
          letter-spacing: 0.12em !important;
          line-height: 1.6 !important;
        }
        
        .dyslexia-mode .gradient-primary {
          background: #4a90e2 !important;
          animation: none !important;
        }
        
        .dyslexia-mode .animate-pulse {
          animation: none !important;
        }
        
        /* Link Highlight */
        .link-highlight a,
        .link-highlight button,
        .link-highlight [role="button"] {
          outline: 3px solid #ff6b35 !important;
          outline-offset: 2px !important;
        }
        
        .link-highlight a:hover,
        .link-highlight button:hover,
        .link-highlight [role="button"]:hover {
          outline: 3px solid #ff8c00 !important;
          outline-offset: 2px !important;
        }
        
        /* Keyboard Navigation */
        .keyboard-navigation *:focus {
          outline: 3px solid #0066cc !important;
          outline-offset: 2px !important;
        }
        
        .keyboard-navigation button:focus,
        .keyboard-navigation a:focus,
        .keyboard-navigation input:focus,
        .keyboard-navigation textarea:focus,
        .keyboard-navigation select:focus {
          outline: 3px solid #0066cc !important;
          outline-offset: 2px !important;
          box-shadow: 0 0 0 3px rgba(0, 102, 204, 0.3) !important;
        }
        
        /* Font Size Scaling */
        html {
          font-size: 16px; /* Base font size */
        }
        
        /* Ensure readability */
        .high-contrast .text-orange-500,
        .high-contrast .text-orange-600 {
          color: #ffaa00 !important;
        }
        
        .high-contrast .bg-orange-50,
        .high-contrast .bg-orange-100 {
          background-color: #333333 !important;
        }
        
        .high-contrast .border-orange-200 {
          border-color: #666666 !important;
        }
        
        /* Improve form elements in high contrast */
        .high-contrast input,
        .high-contrast textarea,
        .high-contrast select {
          background-color: #1a1a1a !important;
          color: #ffffff !important;
          border: 2px solid #ffffff !important;
        }
        
        .high-contrast input:focus,
        .high-contrast textarea:focus,
        .high-contrast select:focus {
          border-color: #ffaa00 !important;
        }
      `}</style>
    </>
  );
};

export default AccessibilityToolbar;
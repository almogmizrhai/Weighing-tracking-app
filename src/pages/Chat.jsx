import React, { useState, useEffect, useRef } from 'react';
import { User } from '@/api/entities';
import { Message } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Loader2, AlertTriangle, MessageSquare } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';

export default function Chat() {
  const [currentUser, setCurrentUser] = useState(null);
  const [staffMember, setStaffMember] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const scrollAreaRef = useRef(null);

  // ✅ טוען Token פעם אחת לשימוש בכל הקריאות
  const token = localStorage.getItem('authToken');

  // Header אחיד לכל הקריאות
  const authHeaders = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  useEffect(() => {
    loadChatData();
  }, []);

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    if (scrollAreaRef.current) {
      setTimeout(() => {
        const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
          viewport.scrollTop = viewport.scrollHeight;
        }
      }, 100);
    }
  }, [messages]);

  const loadChatData = async () => {
    setIsLoading(true);
    setError(null);
    console.log("🔄 Starting to load chat data...");
    
    try {
      // 1️⃣ טוען משתמש נוכחי
      const user = await User.me(authHeaders);
      console.log("✅ Current user loaded:", user);
      setCurrentUser(user);

      // 2️⃣ מאתר איש צוות
      let staff;
      if (user.assigned_staff) {
        try {
          staff = await User.get(user.assigned_staff, authHeaders);
          console.log("✅ Assigned staff found:", staff);
        } catch (e) {
          console.warn("⚠️ Assigned staff not found, falling back to admin.", e);
        }
      } 
      
      if (!staff) {
        const admins = await User.filter({ role: 'admin' }, '', 1, authHeaders);
        if (admins.length > 0) {
          staff = admins[0];
          console.log("✅ Admin fallback found:", staff);
        } else {
          throw new Error("לא נמצא איש צוות או מנהל ליצירת קשר.");
        }
      }

      setStaffMember(staff);
      
      // 3️⃣ טוען הודעות בין המשתמש לאיש הצוות
      console.log("🔄 Loading messages between:", user.id, "and", staff.id);
      
      const loadedMessages = await Message.filter({
        $or: [
          { from_user: user.id, to_user: staff.id },
          { from_user: staff.id, to_user: user.id }
        ]
      }, 'created_date', authHeaders);
      
      console.log("✅ Messages loaded:", loadedMessages.length, "messages");
      console.log("📝 Messages detail:", loadedMessages);
      
      setMessages(loadedMessages);

    } catch (err) {
      console.error("❌ Error loading chat data:", err);
      setError(err.message || "אירעה שגיאה בטעינת הצ'אט.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !staffMember || !currentUser) {
      console.warn("⚠️ Cannot send message - missing data");
      return;
    }

    const content = newMessage.trim();
    setNewMessage('');
    setIsSending(true);

    console.log("🔄 Sending message:", content);
    console.log("📤 From:", currentUser.id, "To:", staffMember.id);

    try {
      // 4️⃣ שליחת הודעה עם Token
      const createdMessage = await Message.create({
        from_user: currentUser.id,
        to_user: staffMember.id,
        content: content,
        channel: 'in-app'
      }, authHeaders);
      
      console.log("✅ Message created successfully:", createdMessage);
      
      setMessages(prev => [...prev, createdMessage]);
      console.log("✅ Message added to local state");

    } catch (error) {
      console.error("❌ Error sending message:", error);
      setError("שגיאה בשליחת ההודעה. נסה שוב.");
      setNewMessage(content);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // פונקציה לבדיקה של הודעות קיימות
  const debugMessages = async () => {
    try {
      const allMessages = await Message.list('-created_date', authHeaders);
      console.log("🔍 ALL MESSAGES IN DATABASE:", allMessages);
      
      const myMessages = allMessages.filter(msg => 
        (msg.from_user === currentUser?.id || msg.to_user === currentUser?.id)
      );
      console.log("🔍 MY MESSAGES:", myMessages);
    } catch (error) {
      console.error("❌ Debug error:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full p-6">
        <div className="flex items-center gap-2 text-gray-500">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-lg">טוען צ'אט...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full p-6">
        <div className="text-center text-red-600">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4" />
          <p className="text-xl font-bold">אירעה שגיאה</p>
          <p>{error}</p>
          <div className="flex gap-2 mt-4">
            <Button onClick={loadChatData}>נסה שוב</Button>
            <Button variant="outline" onClick={debugMessages}>
              🔍 בדוק הודעות
            </Button>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="p-4 md:p-6 flex justify-center items-center bg-gray-50 min-h-[calc(100vh-100px)]" dir="rtl">
      <Card className="w-full max-w-2xl h-[75vh] flex flex-col shadow-2xl">
        <CardHeader className="border-b">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={staffMember?.avatar_url} />
              <AvatarFallback>{staffMember?.full_name?.[0] || 'M'}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <CardTitle>שיחה עם {staffMember?.full_name || 'הצוות'}</CardTitle>
              <p className="text-sm text-gray-500">{messages.length} הודעות</p>
            </div>
            {/* Debug button - remove in production */}
            <Button variant="ghost" size="sm" onClick={debugMessages}>
              🔍
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 p-0">
          <ScrollArea ref={scrollAreaRef} className="h-full p-6">
            {messages.length > 0 ? (
              <div className="space-y-4">
                {messages.map((msg) => {
                  console.log("🎨 Rendering message:", msg);
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-end gap-2 ${msg.from_user === currentUser.id ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.from_user !== currentUser.id && (
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={staffMember?.avatar_url} />
                          <AvatarFallback>{staffMember?.full_name?.[0] || 'M'}</AvatarFallback>
                        </Avatar>
                      )}
                      <div
                        className={`max-w-md p-3 rounded-2xl ${
                          msg.from_user === currentUser.id
                            ? 'bg-orange-500 text-white rounded-br-none'
                            : 'bg-gray-200 text-black rounded-bl-none'
                        }`}
                      >
                        <p>{msg.content}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {new Date(msg.created_date).toLocaleTimeString('he-IL', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      {msg.from_user === currentUser.id && (
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={currentUser?.avatar_url} />
                          <AvatarFallback>{currentUser?.full_name?.[0] || 'U'}</AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                <MessageSquare className="w-16 h-16 text-gray-300 mb-4"/>
                <p className="font-medium">זוהי ההתחלה של השיחה שלכם.</p>
                <p className="text-sm">שלח הודעה כדי להתחיל.</p>
              </div>
            )}
          </ScrollArea>
        </CardContent>

        <CardFooter className="p-4 border-t bg-gray-50">
          <div className="flex items-center gap-2 w-full">
            <Textarea
              placeholder="כתוב הודעה..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-1 resize-none bg-white"
              rows={1}
              onKeyPress={handleKeyPress}
              disabled={isSending}
            />
            <Button 
              onClick={handleSendMessage} 
              className="gradient-primary text-white" 
              disabled={!newMessage.trim() || isSending}
            >
              {isSending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

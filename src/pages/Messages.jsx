import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { User } from '@/api/entities';
import { Message } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, MessageSquare, Plus, Loader2, Users, UserPlus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export default function Messages() {
  // State for data
  const [currentUser, setCurrentUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [hasOtherUsers, setHasOtherUsers] = useState(false);
  
  // State for UI control
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isMessagesLoading, setIsMessagesLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef(null);
  const location = useLocation();

  // Effect for initial data load
  useEffect(() => {
    loadInitialData();
  }, []);

  // Effect to handle start_chat_with URL parameter
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const userIdToChat = params.get('start_chat_with');

    if (userIdToChat && allUsers.length > 0 && currentUser) {
        if (userIdToChat === currentUser.id) return;
        
        const userToChatWith = allUsers.find(u => u.id === userIdToChat);
        if (userToChatWith) {
            startNewConversation(userToChatWith);
        }
    }
  }, [location.search, allUsers, currentUser]);

  // Effect to load messages when a conversation is selected
  useEffect(() => {
    if (!activeConversationId || !currentUser) {
      setMessages([]);
      return;
    }

    loadMessagesForConversation(activeConversationId);
  }, [activeConversationId, currentUser]);

  // Effect to scroll to the bottom of the messages list
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadInitialData = async () => {
    console.log("🔄 Loading initial data for Messages page...");
    try {
      const user = await User.me();
      console.log("✅ Current user loaded:", user);
      setCurrentUser(user);
      
      const users = await User.list();
      console.log("✅ All users loaded:", users.length, users);
      setAllUsers(users);
      setHasOtherUsers(users.some(u => u.id !== user.id));
      
      // Load all messages involving this user
      const userMessages = await Message.filter({
        $or: [{ from_user: user.id }, { to_user: user.id }]
      }, '-created_date');
      
      console.log("✅ User messages loaded:", userMessages.length);
      
      // Group messages into conversations
      const conversationsMap = new Map();
      // FIX: Use for...of loop to allow async operations inside
      for (const msg of userMessages) {
        const otherUserId = msg.from_user === user.id ? msg.to_user : msg.from_user;
        
        if (otherUserId !== user.id && !conversationsMap.has(otherUserId)) {
          let participant = users.find(u => u.id === otherUserId);
          
          // WORKAROUND: If participant is not in the initial list, fetch them directly.
          if (!participant) {
            try {
              console.warn(`Participant ${otherUserId} not in initial list, fetching directly...`);
              participant = await User.get(otherUserId);
            } catch (e) {
              console.error(`Failed to fetch participant ${otherUserId}`, e);
              participant = null; // Ensure it's null if fetch fails
            }
          }

          if (participant) {
            conversationsMap.set(otherUserId, {
              participant,
              lastMessage: msg.content,
              lastDate: msg.created_date,
            });
          }
        }
      }
      
      const convArray = Array.from(conversationsMap.values())
        .sort((a, b) => new Date(b.lastDate) - new Date(a.lastDate));
      
      console.log("✅ Conversations processed:", convArray.length);
      setConversations(convArray);
      
    } catch (error) {
      console.error("❌ Error loading initial data:", error);
    } finally {
      setIsInitialLoading(false);
    }
  };

  const loadMessagesForConversation = async (otherUserId) => {
    setIsMessagesLoading(true);
    console.log("🔄 Loading messages for conversation with:", otherUserId);
    
    try {
      const fetchedMessages = await Message.filter({
        $or: [
          { from_user: currentUser.id, to_user: otherUserId },
          { from_user: otherUserId, to_user: currentUser.id }
        ]
      }, 'created_date');
      
      console.log("✅ Messages loaded for conversation:", fetchedMessages.length);
      setMessages(fetchedMessages);

      // Update conversation list with latest message
      if (fetchedMessages.length > 0) {
        updateConversationInList(otherUserId, fetchedMessages[fetchedMessages.length - 1]);
      }

    } catch (error) {
      console.error("❌ Error loading messages:", error);
      setMessages([]);
    } finally {
      setIsMessagesLoading(false);
    }
  };

  const updateConversationInList = (otherUserId, lastMessage) => {
    setConversations(prev => {
      const newConversations = prev.map(conv => {
        if (conv.participant.id === otherUserId) {
          return { 
            ...conv, 
            lastMessage: lastMessage.content, 
            lastDate: lastMessage.created_date 
          };
        }
        return conv;
      });
      return newConversations.sort((a, b) => new Date(b.lastDate) - new Date(a.lastDate));
    });
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !activeConversationId || !currentUser) {
      console.warn("⚠️ Cannot send message - missing data");
      return;
    }

    const content = newMessage.trim();
    setNewMessage('');
    setIsSending(true);

    console.log("🔄 Sending message in Messages page:", content);

    try {
      const sentMessage = await Message.create({
        from_user: currentUser.id,
        to_user: activeConversationId,
        content: content,
        channel: 'in-app'
      });
      
      console.log("✅ Message sent successfully:", sentMessage);
      
      // Add message to local state
      setMessages(prev => [...prev, sentMessage]);
      
      // Update conversation list
      updateConversationInList(activeConversationId, sentMessage);

    } catch (error) {
      console.error("❌ Error sending message:", error);
      setNewMessage(content); // Restore on error
    } finally {
      setIsSending(false);
    }
  };

  const startNewConversation = (user) => {
    console.log("🔄 Starting new conversation with:", user);
    
    const existingConv = conversations.find(c => c.participant.id === user.id);
    
    if (!existingConv) {
      const newConv = {
        participant: user,
        lastMessage: 'טוען היסטוריית שיחה...',
        lastDate: new Date().toISOString()
      };
      setConversations(prev => [newConv, ...prev]);
    }
    
    setActiveConversationId(user.id);
    setIsNewChatOpen(false);
  };

  // Debug function
  const debugAllMessages = async () => {
    try {
      const all = await Message.list('-created_date');
      console.log("🔍 ALL MESSAGES IN SYSTEM:", all);
    } catch (error) {
      console.error("❌ Debug error:", error);
    }
  };
  
  const activeParticipant = conversations.find(c => c.participant.id === activeConversationId)?.participant;

  if (isInitialLoading) {
    return (
      <div className="flex items-center justify-center h-full p-6">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">טוען הודעות...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-100px)] flex" dir="rtl">
      {/* Conversations Sidebar */}
      <div className="w-1/3 border-l border-gray-200 bg-white flex flex-col">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">הודעות</h2>
            <Button variant="ghost" size="sm" onClick={debugAllMessages}>
              🔍
            </Button>
          </div>
          <Dialog open={isNewChatOpen} onOpenChange={setIsNewChatOpen}>
            <DialogTrigger asChild>
              <Button className="w-full" variant="outline">
                <Plus className="w-4 h-4 ml-2" />
                שיחה חדשה
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>התחל שיחה חדשה</DialogTitle>
              </DialogHeader>
              <ScrollArea className="max-h-64">
                {allUsers.filter(user => user.id !== currentUser?.id).length > 0 ? (
                  allUsers
                    .filter(user => user.id !== currentUser?.id)
                    .map(user => (
                      <div
                        key={user.id}
                        className="flex items-center gap-3 p-2 hover:bg-gray-100 cursor-pointer rounded"
                        onClick={() => startNewConversation(user)}
                      >
                        <Avatar>
                          <AvatarFallback>{user.full_name?.[0] || 'U'}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{user.full_name}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    ))
                ) : (
                  <div className="text-center p-6">
                    <Users className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                    <h3 className="font-semibold text-lg">לא נמצאו משתמשים אחרים</h3>
                    <p className="text-sm text-gray-500 mt-1">כדי להתחיל שיחה, צריך להזמין מישהו לאפליקציה.</p>
                     <AlertDialog>
                      <AlertDialogTrigger asChild>
                         <Button className="mt-4" variant="outline">
                          <UserPlus className="w-4 h-4 ml-2" />
                          איך מזמינים?
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>כיצד להזמין משתמש חדש?</AlertDialogTitle>
                          <AlertDialogDescription>
                            כדי להבטיח תהליך מאובטח, הזמנת משתמשים חדשים מתבצעת דרך ממשק הניהול של הפלטפורמה.
                            <br/><br/>
                            יש לגשת ל-<strong>Workspace</strong> (בתפריט הצדדי), לבחור ב-<strong>Users</strong>, וללחוץ על כפתור <strong>Invite User</strong>.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogAction>הבנתי</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )}
              </ScrollArea>
            </DialogContent>
          </Dialog>
        </div>

        <ScrollArea className="flex-1">
          {conversations.length > 0 ? (
            conversations.map((conv) => (
              <div
                key={conv.participant.id}
                className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                  activeConversationId === conv.participant.id ? 'bg-orange-50' : ''
                }`}
                onClick={() => setActiveConversationId(conv.participant.id)}
              >
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{conv.participant.full_name?.[0] || 'U'}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 overflow-hidden">
                    <p className="font-semibold">{conv.participant.full_name}</p>
                    <p className="text-sm text-gray-500 truncate">{conv.lastMessage}</p>
                  </div>
                </div>
              </div>
            ))
          ) : hasOtherUsers ? (
            <div className="text-center text-gray-500 p-8">
              <MessageSquare className="w-10 h-10 mx-auto mb-2 text-gray-300" />
              <p>אין שיחות פעילות</p>
               <p className="text-sm">לחץ על "שיחה חדשה" כדי להתחיל.</p>
            </div>
          ) : (
            <div className="text-center text-gray-500 p-8">
                <Users className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                <p className="font-semibold">הזמן משתמשים כדי להתחיל לשוחח!</p>
                <p className="text-sm mt-2">
                    נראה שאתה המשתמש היחיד כרגע.
                    <br/>
                    כדי להשתמש במערכת ההודעות, הזמן משתמש נוסף.
                </p>
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="w-2/3 bg-gray-50 flex flex-col">
        {activeConversationId && activeParticipant ? (
          <>
            <div className="p-4 border-b bg-white flex items-center gap-3">
              <Avatar>
                <AvatarFallback>{activeParticipant.full_name?.[0] || 'U'}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h3 className="text-lg font-semibold">{activeParticipant.full_name}</h3>
                <p className="text-sm text-gray-500">{messages.length} הודעות</p>
              </div>
            </div>
            <ScrollArea className="flex-1 p-6">
              {isMessagesLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.length > 0 ? (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex items-end gap-2 ${msg.from_user === currentUser.id ? 'justify-end' : 'justify-start'}`}
                      >
                        {msg.from_user !== currentUser.id && (
                          <Avatar className="w-8 h-8">
                            <AvatarFallback>{activeParticipant.full_name?.[0] || 'U'}</AvatarFallback>
                          </Avatar>
                        )}
                        <div
                          className={`max-w-md p-3 rounded-2xl ${
                            msg.from_user === currentUser.id
                              ? 'bg-orange-500 text-white rounded-br-none'
                              : 'bg-white text-black border rounded-bl-none'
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
                            <AvatarFallback>{currentUser.full_name?.[0] || 'M'}</AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 p-8 h-full flex flex-col justify-center items-center">
                      <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>אין הודעות בשיחה זו עדיין. <br/> שלח את ההודעה הראשונה!</p>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </ScrollArea>
            <div className="p-4 bg-white border-t">
              <div className="flex items-center gap-2">
                <Textarea
                  placeholder="כתוב הודעה..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 resize-none"
                  rows={1}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  disabled={isSending}
                />
                <Button 
                  onClick={handleSendMessage} 
                  disabled={!newMessage.trim() || isSending} 
                  className="gradient-primary text-white"
                >
                  {isSending ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <MessageSquare className="w-16 h-16 text-gray-300 mb-4" />
            <h2 className="text-xl font-medium text-gray-700">בחר שיחה כדי להתחיל</h2>
            <p className="text-gray-500">או התחל שיחה חדשה מרשימת השיחות</p>
          </div>
        )}
      </div>
    </div>
  );
}
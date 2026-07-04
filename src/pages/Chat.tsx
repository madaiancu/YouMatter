import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Heart, Phone, Copy, Check, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Layout } from '@/components/layout/Layout';
import { useBadges } from '@/components/wellbeing/BadgeSystem';
import { FollowUpMessage } from '@/components/followup';
import { NotificationPermission } from '@/components/pwa';
import { conversationsAPI } from '@/services/api';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

type FollowUpFlowState = 'idle' | 'awaiting_talk_feedback';

function parseMarkdown(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {

    const boldMatch = remaining.match(/^\*\*(.+?)\*\*/);
    if (boldMatch) {
      parts.push(<strong key={key++}>{boldMatch[1]}</strong>);
      remaining = remaining.slice(boldMatch[0].length);
      continue;
    }

    const italicMatch = remaining.match(/^[*_](.+?)[*_]/);
    if (italicMatch) {
      parts.push(<em key={key++}>{italicMatch[1]}</em>);
      remaining = remaining.slice(italicMatch[0].length);
      continue;
    }

    const nextBold = remaining.indexOf('**');
    const nextItalic = Math.min(
      remaining.indexOf('*') === -1 ? Infinity : remaining.indexOf('*'),
      remaining.indexOf('_') === -1 ? Infinity : remaining.indexOf('_')
    );
    const nextPattern = Math.min(
      nextBold === -1 ? Infinity : nextBold,
      nextItalic
    );

    if (nextPattern === Infinity || nextPattern === 0) {

      parts.push(remaining[0]);
      remaining = remaining.slice(1);
    } else {

      parts.push(remaining.slice(0, nextPattern));
      remaining = remaining.slice(nextPattern);
    }
  }

  return parts;
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      <div className="flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-primary/60"
            animate={{ y: [0, -5, 0] }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>
      <span className="ml-2 text-sm text-muted-foreground">YouMatter scrie...</span>
    </div>
  );
}

function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Bună! ðŸ‘‹ Sunt YouMatter, prietenul tău virtual. Sunt aici să te ascult și să te ajut. Ce te aduce pe aici astăzi? Poți să-mi spui orice, nu voi judeca.',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showEmergency, setShowEmergency] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [followUpFlowState, setFollowUpFlowState] = useState<FollowUpFlowState>('idle');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { user } = useAuth();
  const { toast } = useToast();
  const { checkAndUnlockBadge } = useBadges();

  useEffect(() => {
    const loadConversation = async () => {
      try {

        const conversations = await conversationsAPI.getAll();
        const activeConversation = conversations.find((c: any) => c.isActive);

        if (activeConversation) {
          setConversationId(activeConversation.id);

          const conv = await conversationsAPI.getById(activeConversation.id);
          if (conv.messages && conv.messages.length > 0) {
            const loadedMessages: Message[] = conv.messages.map((m: any) => ({
              id: m.id,
              role: m.role as 'user' | 'assistant',
              content: m.content,
              timestamp: new Date(m.createdAt),
            }));
            setMessages(loadedMessages);
          }
        }
      } catch (error) {
        console.error('Failed to load conversation:', error);
      }
    };

    if (user) {
      loadConversation();
    }
  }, [user]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 150) + 'px';
    }
  }, [input]);

  useEffect(() => {
    const lastUserMessage = messages.filter(m => m.role === 'user').pop();
    if (lastUserMessage) {
      const emergencyKeywords = ['sinucidere', 'rănesc', 'mor', 'nu mai vreau', 'sfârșit'];
      const hasEmergency = emergencyKeywords.some(keyword =>
        lastUserMessage.content.toLowerCase().includes(keyword)
      );
      setShowEmergency(hasEmergency);
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessages = messages.filter(m => m.role === 'user');
    if (userMessages.length === 0) {
      checkAndUnlockBadge('first_chat');
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const messageContent = input.trim();
    setInput('');

    if (followUpFlowState === 'awaiting_talk_feedback') {
      const lower = messageContent.toLowerCase();

      const negativeSignals = [
        'nu a fost',
        'n-a fost',
        'n a fost',
        'nu prea',
        'nu m-a ascultat',
        'nu m a ascultat',
        'nu ma asculta',
        'm-a ignorat',
        'm a ignorat',
        'nu m-a crezut',
        'nu m a crezut',
        'dramatic',
        'dramatica',
        'exagerez',
        'exagere',
        'naspa',
        'prost',
        'rau',
        'reau',
        'nu m-a luat',
        'nu m a luat',
      ];

      const positiveSignals = [
        'ok',
        'a fost bine',
        'foarte bine',
        'e bine',
        'totul bine',
        'super bine',
        'm-a ascultat',
        'm a ascultat',
        'm-a inteles',
        'm a inteles',
        'a mers bine',
        'merg bine',
      ];

      if (negativeSignals.some((token) => lower.includes(token))) {
        appendAssistantMessage(
          'Imi pare rau ca nu te-a ascultat. Ce ai de spus este important. Incearca sa vorbesti cu o alta persoana de incredere (profesor, consilier sau parinte) si spune concret ce s-a intamplat.'
        );
        setFollowUpFlowState('idle');
        return;
      }

      if (positiveSignals.some((token) => lower.includes(token))) {
        appendAssistantMessage(
          'Ma bucur ca a mers bine discutia. E un pas foarte important. Daca mai ai nevoie, putem continua sa vorbim oricand.'
        );
        setFollowUpFlowState('idle');
        return;
      }

      appendAssistantMessage(
        'Multumesc ca mi-ai spus. Daca vrei, poti sa-mi scrii pe scurt: te-a ajutat discutia sau nu te-a ascultat?'
      );
      return;
    }

    setIsTyping(true);

    try {

      let currentConversationId = conversationId;
      if (!currentConversationId) {
        const newConversation = await conversationsAPI.create();
        currentConversationId = newConversation.id;
        setConversationId(currentConversationId);
      }

      const response = await conversationsAPI.sendMessage(messageContent, currentConversationId);

      if (response.aiMessage) {
        const aiResponse: Message = {
          id: response.aiMessage.id || (Date.now() + 1).toString(),
          role: 'assistant',
          content: response.aiMessage.content,
          timestamp: new Date(response.aiMessage.createdAt || new Date()),
        };
        setMessages((prev) => [...prev, aiResponse]);
      }
    } catch (error: any) {
      console.error('Failed to send message:', error);
      toast({
        title: 'Eroare',
        description: error.message || 'Nu am putut trimite mesajul. Te rugăm să încerci din nou.',
        variant: 'destructive',
      });

      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Îmi pare rău, am o problemă tehnică. Te rugăm să încerci din nou.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({
      title: 'Copiat!',
      description: 'Mesajul a fost copiat în clipboard.',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' });
  };

  const appendAssistantMessage = (content: string) => {
    const assistantMessage: Message = {
      id: (Date.now() + Math.floor(Math.random() * 1000)).toString(),
      role: 'assistant',
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, assistantMessage]);
  };

  const handleFollowUpResponse = (response: 'talked' | 'not_yet' | 'dont_want') => {
    if (response === 'talked') {
      appendAssistantMessage(
        'Ma bucur ca ai vorbit cu un adult. Cum a fost discutia? Te-a ascultat cu atentie?'
      );
      setFollowUpFlowState('awaiting_talk_feedback');
      return;
    }

    appendAssistantMessage(
      'Inteleg. Ce te opreste acum sa vorbesti? Sunt aici si putem cauta impreuna un pas mic cu care sa incepi.'
    );
    setFollowUpFlowState('idle');
  };

  return (
    <Layout showHeader={false}>
      <div className="h-screen flex flex-col bg-background">
        <header className="sticky top-0 z-10 glass border-b border-border/50 px-4 py-3">
          <div className="max-w-3xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link to="/dashboard">
                <Button variant="ghost" size="icon" className="rounded-full">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center shadow-soft">
                  <Heart className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="font-semibold">YouMatter</h1>
                  <p className="text-xs text-success flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                    Online
                  </p>
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground hidden sm:block">
              Bună, {user?.name?.split(' ')[0]}!
            </p>
          </div>
        </header>

        <AnimatePresence>
          {showEmergency && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-destructive/10 border-b border-destructive/20"
            >
              <div className="max-w-3xl mx-auto px-4 py-3">
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-destructive" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-destructive">
                      Ai nevoie de ajutor imediat?
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Sună la Telefonul Sufletului: 0800 801 200 (gratuit, 24/7)
                    </p>
                  </div>
                  <a href="tel:0800801200">
                    <Button size="sm" variant="destructive">
                      <Phone className="h-4 w-4 mr-1" />
                      Sună acum
                    </Button>
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
            <FollowUpMessage onResponse={handleFollowUpResponse} />

            <AnimatePresence mode="popLayout">
              {messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index === messages.length - 1 ? 0.1 : 0 }}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`group max-w-[85%] sm:max-w-[75%] ${
                      message.role === 'user' ? 'order-2' : 'order-1'
                    }`}
                  >
                    {message.role === 'assistant' && (
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-6 h-6 rounded-full gradient-bg flex items-center justify-center">
                          <Heart className="h-3 w-3 text-primary-foreground" />
                        </div>
                        <span className="text-xs font-medium text-muted-foreground">YouMatter</span>
                      </div>
                    )}
                    <div
                      className={
                        message.role === 'user'
                          ? 'chat-bubble-user'
                          : 'chat-bubble-ai'
                      }
                    >
                      <p className="whitespace-pre-wrap leading-relaxed">{parseMarkdown(message.content)}</p>
                    </div>
                    <div className={`flex items-center gap-2 mt-1 ${
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}>
                      <span className="text-xs text-muted-foreground">
                        {formatTime(message.timestamp)}
                      </span>
                      {message.role === 'assistant' && (
                        <button
                          onClick={() => copyToClipboard(message.content, message.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-muted"
                        >
                          {copiedId === message.id ? (
                            <Check className="h-3 w-3 text-success" />
                          ) : (
                            <Copy className="h-3 w-3 text-muted-foreground" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="bg-muted rounded-2xl rounded-bl-md border border-border/50">
                  <TypingIndicator />
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        
        <NotificationPermission />

        
        <div className="border-t border-border/50 glass">
          <div className="max-w-3xl mx-auto px-4 py-4">
            <div className="flex items-end gap-3">
              <div className="flex-1 relative">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Scrie un mesaj..."
                  rows={1}
                  className="w-full resize-none rounded-2xl border border-border bg-muted/50 px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  style={{ maxHeight: '150px' }}
                />
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="p-3 rounded-full gradient-bg shadow-soft disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="h-5 w-5 text-primary-foreground" />
              </motion.button>
            </div>
            <p className="text-xs text-muted-foreground text-center mt-2">
              YouMatter oferă suport emoțional. Pentru urgențe, contactează un adult de încredere sau sună la 0800 801 200.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default function Chat() {
  return (
    <ProtectedRoute allowedRoles={['ELEV']}>
      <ChatPage />
    </ProtectedRoute>
  );
}

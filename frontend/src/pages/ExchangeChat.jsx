import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { ScrollArea } from '../components/ui/scroll-area';
import { toast } from 'sonner';
import api from '../lib/api';
import { 
  ArrowLeft, 
  Send, 
  Loader2,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { format } from 'date-fns';

const ExchangeChat = () => {
  const { exchangeId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [exchange, setExchange] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const pollIntervalRef = useRef(null);

  useEffect(() => {
    fetchExchangeAndMessages();
    
    // Poll for new messages every 5 seconds
    pollIntervalRef.current = setInterval(fetchMessages, 5000);
    
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [exchangeId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchExchangeAndMessages = async () => {
    try {
      const [exchangeRes, messagesRes] = await Promise.all([
        api.get(`/exchanges/${exchangeId}`),
        api.get(`/messages/exchange/${exchangeId}`)
      ]);
      setExchange(exchangeRes.data);
      setMessages(messagesRes.data);
    } catch (error) {
      toast.error('Failed to load chat');
      navigate('/exchanges');
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await api.get(`/messages/exchange/${exchangeId}`);
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to fetch messages');
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const response = await api.post('/messages', {
        exchange_id: exchangeId,
        content: newMessage.trim()
      });
      setMessages([...messages, response.data]);
      setNewMessage('');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'completed': return 'bg-accent/10 text-accent border-accent/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!exchange) {
    return (
      <Layout>
        <div className="text-center py-16">
          <p className="text-muted-foreground">Exchange not found</p>
        </div>
      </Layout>
    );
  }

  const isTeacher = exchange.teacher_id === user?.id;
  const otherPerson = isTeacher ? exchange.learner_name : exchange.teacher_name;
  const otherPersonId = isTeacher ? exchange.learner_id : exchange.teacher_id;

  return (
    <Layout>
      <div className="h-[calc(100vh-10rem)] flex flex-col" data-testid="exchange-chat-page">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => navigate('/exchanges')}
              data-testid="back-to-exchanges"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            
            <div className="flex items-center gap-3">
              <Link to={`/user/${otherPersonId}`}>
                <Avatar className="w-10 h-10 border-2 border-primary/30">
                  <AvatarFallback className="bg-primary/20 text-primary">
                    {getInitials(otherPerson)}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <div>
                <Link 
                  to={`/user/${otherPersonId}`}
                  className="font-medium hover:text-primary transition-colors"
                >
                  {otherPerson}
                </Link>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{exchange.skill_name}</span>
                  <Badge variant="outline" className={`text-xs ${getStatusColor(exchange.status)}`}>
                    {exchange.status === 'completed' ? (
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                    ) : null}
                    {exchange.status}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          
          <Button 
            variant="ghost" 
            size="icon"
            onClick={fetchMessages}
            data-testid="refresh-messages"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        {/* Messages */}
        <Card className="flex-1 bg-card border-border/50 overflow-hidden">
          <ScrollArea className="h-full p-4">
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
                </div>
              ) : (
                messages.map((message) => {
                  const isOwn = message.sender_id === user?.id;
                  return (
                    <div 
                      key={message.id}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                      data-testid={`message-${message.id}`}
                    >
                      <div className={`max-w-[70%] ${isOwn ? 'order-2' : ''}`}>
                        <div 
                          className={`px-4 py-3 rounded-2xl ${
                            isOwn 
                              ? 'bg-primary text-primary-foreground rounded-br-md' 
                              : 'bg-secondary rounded-bl-md'
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        </div>
                        <p className={`text-xs text-muted-foreground mt-1 ${isOwn ? 'text-right' : ''}`}>
                          {format(new Date(message.created_at), 'h:mm a')}
                          {isOwn && message.is_read && (
                            <span className="ml-2 text-accent">✓</span>
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>
        </Card>

        {/* Message Input */}
        {(exchange.status === 'accepted' || exchange.status === 'completed') && (
          <form onSubmit={handleSend} className="mt-4 flex gap-2">
            <Input
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="h-12 bg-card border-border"
              disabled={sending}
              data-testid="message-input"
            />
            <Button 
              type="submit" 
              size="icon" 
              className="h-12 w-12 shrink-0"
              disabled={sending || !newMessage.trim()}
              data-testid="send-message-btn"
            >
              {sending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </form>
        )}
      </div>
    </Layout>
  );
};

export default ExchangeChat;

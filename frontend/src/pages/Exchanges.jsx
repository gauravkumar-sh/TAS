import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Textarea } from '../components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import { toast } from 'sonner';
import api from '../lib/api';
import { 
  Clock, 
  CheckCircle2, 
  XCircle,
  MessageSquare,
  Star,
  Loader2,
  ArrowLeftRight
} from 'lucide-react';

const Exchanges = () => {
  const { user } = useAuth();
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [selectedExchange, setSelectedExchange] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchExchanges();
  }, []);

  const fetchExchanges = async () => {
    try {
      const response = await api.get('/exchanges');
      setExchanges(response.data);
    } catch (error) {
      toast.error('Failed to load exchanges');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (exchangeId) => {
    try {
      await api.put(`/exchanges/${exchangeId}/accept`);
      toast.success('Exchange accepted! You can now chat.');
      fetchExchanges();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to accept exchange');
    }
  };

  const handleComplete = async (exchangeId) => {
    try {
      await api.put(`/exchanges/${exchangeId}/complete`);
      toast.success('Exchange marked as completed!');
      fetchExchanges();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to complete exchange');
    }
  };

  const handleCancel = async (exchangeId) => {
    try {
      await api.put(`/exchanges/${exchangeId}/cancel`);
      toast.success('Exchange cancelled');
      fetchExchanges();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to cancel exchange');
    }
  };

  const handleReview = async () => {
    if (!reviewForm.comment.trim()) {
      toast.error('Please write a review');
      return;
    }
    
    setSubmitting(true);
    try {
      await api.post('/reviews', {
        exchange_id: selectedExchange.id,
        rating: reviewForm.rating,
        comment: reviewForm.comment
      });
      toast.success('Review submitted!');
      setReviewOpen(false);
      setSelectedExchange(null);
      setReviewForm({ rating: 5, comment: '' });
      fetchExchanges();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'accepted': return <CheckCircle2 className="w-4 h-4" />;
      case 'completed': return <CheckCircle2 className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'accepted': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'completed': return 'bg-accent/10 text-accent border-accent/20';
      case 'cancelled': return 'bg-destructive/10 text-destructive border-destructive/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const filteredExchanges = exchanges.filter(e => {
    if (activeTab === 'all') return true;
    return e.status === activeTab;
  });

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8" data-testid="exchanges-page">
        <div>
          <h1 className="text-3xl font-bold font-['Outfit'] mb-2">My Exchanges</h1>
          <p className="text-muted-foreground">Manage your skill exchange requests</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-secondary">
            <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
            <TabsTrigger value="pending" data-testid="tab-pending">Pending</TabsTrigger>
            <TabsTrigger value="accepted" data-testid="tab-accepted">Active</TabsTrigger>
            <TabsTrigger value="completed" data-testid="tab-completed">Completed</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {filteredExchanges.length === 0 ? (
              <div className="text-center py-16">
                <ArrowLeftRight className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-medium mb-2">No exchanges found</h3>
                <p className="text-muted-foreground mb-6">
                  {activeTab === 'all' 
                    ? "Start trading skills by exploring the marketplace!" 
                    : `No ${activeTab} exchanges`}
                </p>
                <Link to="/marketplace">
                  <Button>Browse Marketplace</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredExchanges.map((exchange) => {
                  const isTeacher = exchange.teacher_id === user?.id;
                  const otherPerson = isTeacher ? exchange.learner_name : exchange.teacher_name;
                  const otherPersonId = isTeacher ? exchange.learner_id : exchange.teacher_id;
                  
                  return (
                    <Card 
                      key={exchange.id} 
                      className="bg-card border-border/50"
                      data-testid={`exchange-card-${exchange.id}`}
                    >
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <Avatar className="w-12 h-12 border-2 border-primary/30">
                              <AvatarFallback className="bg-primary/20 text-primary">
                                {getInitials(otherPerson)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <Link 
                                  to={`/user/${otherPersonId}`}
                                  className="font-medium hover:text-primary transition-colors"
                                >
                                  {otherPerson}
                                </Link>
                                <Badge variant="outline" className={getStatusColor(exchange.status)}>
                                  {getStatusIcon(exchange.status)}
                                  <span className="ml-1 capitalize">{exchange.status}</span>
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">
                                {isTeacher ? 'Wants to learn' : 'Teaching'}: <span className="text-foreground">{exchange.skill_name}</span>
                              </p>
                              {exchange.message && (
                                <p className="text-sm text-muted-foreground italic">&ldquo;{exchange.message}&rdquo;</p>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-2">
                            {/* Chat button - only for accepted exchanges */}
                            {(exchange.status === 'accepted' || exchange.status === 'completed') && (
                              <Link to={`/exchanges/${exchange.id}/chat`}>
                                <Button variant="outline" size="sm" className="gap-1" data-testid={`chat-${exchange.id}`}>
                                  <MessageSquare className="w-4 h-4" />
                                  Chat
                                </Button>
                              </Link>
                            )}
                            
                            {/* Accept button - only for teachers with pending requests */}
                            {exchange.status === 'pending' && isTeacher && (
                              <Button 
                                size="sm" 
                                className="gap-1"
                                onClick={() => handleAccept(exchange.id)}
                                data-testid={`accept-${exchange.id}`}
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                Accept
                              </Button>
                            )}
                            
                            {/* Complete button - for accepted exchanges */}
                            {exchange.status === 'accepted' && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="gap-1 text-accent border-accent/30 hover:bg-accent/10"
                                onClick={() => handleComplete(exchange.id)}
                                data-testid={`complete-${exchange.id}`}
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                Complete
                              </Button>
                            )}
                            
                            {/* Review button - for completed exchanges */}
                            {exchange.status === 'completed' && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="gap-1"
                                onClick={() => {
                                  setSelectedExchange(exchange);
                                  setReviewOpen(true);
                                }}
                                data-testid={`review-${exchange.id}`}
                              >
                                <Star className="w-4 h-4" />
                                Review
                              </Button>
                            )}
                            
                            {/* Cancel button - for pending or accepted */}
                            {(exchange.status === 'pending' || exchange.status === 'accepted') && (
                              <Button 
                                size="sm" 
                                variant="ghost"
                                className="text-destructive hover:text-destructive"
                                onClick={() => handleCancel(exchange.id)}
                                data-testid={`cancel-${exchange.id}`}
                              >
                                <XCircle className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Review Dialog */}
        <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="font-['Outfit']">Leave a Review</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm({...reviewForm, rating: star})}
                      className="focus:outline-none"
                      data-testid={`rating-${star}`}
                    >
                      <Star 
                        className={`w-8 h-8 transition-colors ${
                          star <= reviewForm.rating 
                            ? 'text-yellow-500 fill-yellow-500' 
                            : 'text-muted-foreground'
                        }`} 
                      />
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Your Review</label>
                <Textarea
                  placeholder="Share your experience..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                  className="bg-secondary min-h-[100px]"
                  data-testid="review-comment"
                />
              </div>
              
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setReviewOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1"
                  onClick={handleReview}
                  disabled={submitting}
                  data-testid="submit-review"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Submit Review
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default Exchanges;

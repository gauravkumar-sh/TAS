import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Textarea } from '../components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { toast } from 'sonner';
import api from '../lib/api';
import { 
  Star, 
  ArrowLeft, 
  ArrowLeftRight,
  BookOpen,
  Award,
  MessageSquare,
  Loader2,
  CheckCircle2
} from 'lucide-react';

const UserProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exchangeOpen, setExchangeOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [exchangeMessage, setExchangeMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  const fetchProfile = async () => {
    try {
      const response = await api.get(`/users/profile/${userId}`);
      setProfile(response.data);
    } catch (error) {
      toast.error('Failed to load profile');
      navigate('/marketplace');
    } finally {
      setLoading(false);
    }
  };

  const handleEndorse = async (skillId) => {
    try {
      await api.post(`/skills/endorse/${skillId}`);
      toast.success('Skill endorsed!');
      fetchProfile();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to endorse skill');
    }
  };

  const handleExchangeRequest = async () => {
    if (!selectedSkill) {
      toast.error('Please select a skill');
      return;
    }
    
    setSubmitting(true);
    try {
      await api.post('/exchanges', {
        teacher_id: userId,
        skill_id: selectedSkill,
        message: exchangeMessage
      });
      toast.success('Exchange request sent!');
      setExchangeOpen(false);
      setSelectedSkill('');
      setExchangeMessage('');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to send request');
    } finally {
      setSubmitting(false);
    }
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const getLevelColor = (level) => {
    switch (level) {
      case 'Beginner': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'Intermediate': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'Advanced': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'Expert': return 'bg-accent/10 text-accent border-accent/20';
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

  if (!profile) {
    return (
      <Layout>
        <div className="text-center py-16">
          <p className="text-muted-foreground">User not found</p>
        </div>
      </Layout>
    );
  }

  const isOwnProfile = currentUser?.id === userId;

  return (
    <Layout>
      <div className="space-y-8" data-testid="user-profile-page">
        <Button 
          variant="ghost" 
          className="gap-2"
          onClick={() => navigate(-1)}
          data-testid="back-btn"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>

        {/* Profile Header */}
        <Card className="bg-card border-border/50">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center text-2xl font-bold text-primary font-['Outfit']">
                  {getInitials(profile.name)}
                </div>
                <div>
                  <h1 className="text-2xl font-bold font-['Outfit']">{profile.name}</h1>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="font-medium">{profile.rating?.toFixed(1) || '0.0'}</span>
                    </div>
                    <span className="text-muted-foreground">•</span>
                    <span className="text-muted-foreground">{profile.total_exchanges || 0} exchanges</span>
                    {profile.is_verified && (
                      <>
                        <span className="text-muted-foreground">•</span>
                        <div className="flex items-center gap-1 text-accent">
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="text-sm">Verified</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
              
              {!isOwnProfile && (
                <Button 
                  className="gap-2 glow-primary"
                  onClick={() => setExchangeOpen(true)}
                  data-testid="request-exchange-btn"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                  Request Exchange
                </Button>
              )}
            </div>
            
            {profile.bio && (
              <div className="mt-6 pt-6 border-t border-border">
                <p className="text-muted-foreground">{profile.bio}</p>
              </div>
            )}
            
            {profile.availability && (
              <div className="mt-4">
                <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20">
                  {profile.availability}
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Skills Section */}
        <Card className="bg-card border-border/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-accent" />
              <CardTitle className="font-['Outfit']">Skills Offered</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {profile.skills_offered?.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No skills listed yet</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {profile.skills_offered?.map((skill) => (
                  <div 
                    key={skill.id} 
                    className="p-4 rounded-xl bg-secondary/30 border border-border/50"
                    data-testid={`user-skill-${skill.id}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-medium">{skill.name}</h4>
                        <p className="text-sm text-muted-foreground">{skill.category}</p>
                      </div>
                      <Badge variant="outline" className={getLevelColor(skill.level)}>
                        {skill.level}
                      </Badge>
                    </div>
                    
                    {skill.description && (
                      <p className="text-sm text-muted-foreground mt-2">{skill.description}</p>
                    )}
                    
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/50">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Award className="w-4 h-4 text-accent" />
                        <span>{skill.endorsement_count || 0} endorsements</span>
                      </div>
                      
                      {!isOwnProfile && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleEndorse(skill.id)}
                          className="text-accent hover:text-accent"
                          data-testid={`endorse-${skill.id}`}
                        >
                          <Award className="w-4 h-4 mr-1" />
                          Endorse
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Reviews Section */}
        {profile.reviews?.length > 0 && (
          <Card className="bg-card border-border/50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" />
                <CardTitle className="font-['Outfit']">Reviews</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {profile.reviews.map((review) => (
                  <div key={review.id} className="p-4 rounded-xl bg-secondary/30">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-4 h-4 ${i < review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}`} 
                          />
                        ))}
                      </div>
                      <span className="text-sm text-muted-foreground">for {review.skill_name}</span>
                    </div>
                    <p className="text-sm">{review.comment}</p>
                    <p className="text-xs text-muted-foreground mt-2">— {review.reviewer_name}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Exchange Request Dialog */}
        <Dialog open={exchangeOpen} onOpenChange={setExchangeOpen}>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="font-['Outfit']">Request Skill Exchange</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select a skill you want to learn</label>
                <Select value={selectedSkill} onValueChange={setSelectedSkill}>
                  <SelectTrigger className="bg-secondary" data-testid="select-skill-exchange">
                    <SelectValue placeholder="Choose a skill" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    {profile.skills_offered?.map(skill => (
                      <SelectItem key={skill.id} value={skill.id}>
                        {skill.name} ({skill.level})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Message (optional)</label>
                <Textarea
                  placeholder="Introduce yourself and explain what you'd like to learn..."
                  value={exchangeMessage}
                  onChange={(e) => setExchangeMessage(e.target.value)}
                  className="bg-secondary min-h-[100px]"
                  data-testid="exchange-message"
                />
              </div>
              
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setExchangeOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1"
                  onClick={handleExchangeRequest}
                  disabled={submitting || !selectedSkill}
                  data-testid="submit-exchange-request"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Send Request
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default UserProfile;

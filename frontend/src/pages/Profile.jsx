import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import { toast } from 'sonner';
import api from '../lib/api';
import { 
  Star, 
  Edit, 
  Plus,
  Trash2,
  BookOpen,
  GraduationCap,
  Award,
  Loader2
} from 'lucide-react';

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const SKILL_CATEGORIES = [
  'Programming', 'Design', 'Marketing', 'Music', 'Languages', 
  'Photography', 'Writing', 'Business', 'Cooking', 'Fitness',
  'Art', 'Finance', 'Teaching', 'Crafts', 'Other'
];

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [skillsOffered, setSkillsOffered] = useState([]);
  const [skillsWanted, setSkillsWanted] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // New skill form state
  const [newSkillOpen, setNewSkillOpen] = useState(false);
  const [newWantedOpen, setNewWantedOpen] = useState(false);
  const [skillForm, setSkillForm] = useState({
    name: '',
    category: '',
    level: '',
    description: ''
  });
  const [wantedForm, setWantedForm] = useState({
    name: '',
    category: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get(`/users/profile/${user.id}`);
      setProfile(response.data);
      setSkillsOffered(response.data.skills_offered || []);
      setSkillsWanted(response.data.skills_wanted || []);
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/skills/offered', skillForm);
      setSkillsOffered([...skillsOffered, response.data]);
      setNewSkillOpen(false);
      setSkillForm({ name: '', category: '', level: '', description: '' });
      toast.success('Skill added successfully');
    } catch (error) {
      toast.error('Failed to add skill');
    }
  };

  const handleDeleteSkill = async (skillId) => {
    try {
      await api.delete(`/skills/offered/${skillId}`);
      setSkillsOffered(skillsOffered.filter(s => s.id !== skillId));
      toast.success('Skill removed');
    } catch (error) {
      toast.error('Failed to remove skill');
    }
  };

  const handleAddWanted = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/skills/wanted', wantedForm);
      setSkillsWanted([...skillsWanted, response.data]);
      setNewWantedOpen(false);
      setWantedForm({ name: '', category: '' });
      toast.success('Skill added to learning list');
    } catch (error) {
      toast.error('Failed to add skill');
    }
  };

  const handleDeleteWanted = async (skillId) => {
    try {
      await api.delete(`/skills/wanted/${skillId}`);
      setSkillsWanted(skillsWanted.filter(s => s.id !== skillId));
      toast.success('Skill removed from learning list');
    } catch (error) {
      toast.error('Failed to remove skill');
    }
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

  return (
    <Layout>
      <div className="space-y-8" data-testid="profile-page">
        {/* Profile Header */}
        <Card className="bg-card border-border/50">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center text-2xl font-bold text-primary font-['Outfit']">
                  {profile?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <div>
                  <h1 className="text-2xl font-bold font-['Outfit']">{profile?.name}</h1>
                  <p className="text-muted-foreground">{profile?.email}</p>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span className="font-medium">{profile?.rating?.toFixed(1) || '0.0'}</span>
                    </div>
                    <span className="text-muted-foreground">•</span>
                    <span className="text-muted-foreground">{profile?.total_exchanges || 0} exchanges</span>
                  </div>
                </div>
              </div>
              <Link to="/profile/edit">
                <Button variant="outline" className="gap-2" data-testid="edit-profile-btn">
                  <Edit className="w-4 h-4" />
                  Edit Profile
                </Button>
              </Link>
            </div>
            
            {profile?.bio && (
              <div className="mt-6 pt-6 border-t border-border">
                <p className="text-muted-foreground">{profile.bio}</p>
              </div>
            )}
            
            {profile?.availability && (
              <div className="mt-4">
                <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20">
                  {profile.availability}
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Skills Offered */}
          <Card className="bg-card border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-accent" />
                <CardTitle className="font-['Outfit']">Skills I Can Teach</CardTitle>
              </div>
              <Dialog open={newSkillOpen} onOpenChange={setNewSkillOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1" data-testid="add-skill-btn">
                    <Plus className="w-4 h-4" />
                    Add
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border">
                  <DialogHeader>
                    <DialogTitle className="font-['Outfit']">Add a Skill You Can Teach</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddSkill} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label>Skill Name</Label>
                      <Input
                        placeholder="e.g., JavaScript, Guitar, Spanish"
                        value={skillForm.name}
                        onChange={(e) => setSkillForm({...skillForm, name: e.target.value})}
                        required
                        className="bg-secondary"
                        data-testid="skill-name-input"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select value={skillForm.category} onValueChange={(v) => setSkillForm({...skillForm, category: v})}>
                        <SelectTrigger className="bg-secondary" data-testid="skill-category-select">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {SKILL_CATEGORIES.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Level</Label>
                      <Select value={skillForm.level} onValueChange={(v) => setSkillForm({...skillForm, level: v})}>
                        <SelectTrigger className="bg-secondary" data-testid="skill-level-select">
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {SKILL_LEVELS.map(level => (
                            <SelectItem key={level} value={level}>{level}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Description (optional)</Label>
                      <Textarea
                        placeholder="Brief description of your experience..."
                        value={skillForm.description}
                        onChange={(e) => setSkillForm({...skillForm, description: e.target.value})}
                        className="bg-secondary"
                        data-testid="skill-description-input"
                      />
                    </div>
                    <Button type="submit" className="w-full" data-testid="submit-skill-btn">
                      Add Skill
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {skillsOffered.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No skills added yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {skillsOffered.map((skill) => (
                    <div 
                      key={skill.id} 
                      className="flex items-start justify-between p-4 rounded-xl bg-secondary/30 group"
                      data-testid={`skill-offered-${skill.id}`}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{skill.name}</h4>
                          <Badge variant="outline" className={getLevelColor(skill.level)}>
                            {skill.level}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{skill.category}</p>
                        {skill.description && (
                          <p className="text-sm text-muted-foreground mt-2">{skill.description}</p>
                        )}
                        {skill.endorsement_count > 0 && (
                          <div className="flex items-center gap-1 mt-2 text-xs text-accent">
                            <Award className="w-3 h-3" />
                            {skill.endorsement_count} endorsement{skill.endorsement_count > 1 ? 's' : ''}
                          </div>
                        )}
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleDeleteSkill(skill.id)}
                        data-testid={`delete-skill-${skill.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Skills Wanted */}
          <Card className="bg-card border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-500" />
                <CardTitle className="font-['Outfit']">Skills I Want to Learn</CardTitle>
              </div>
              <Dialog open={newWantedOpen} onOpenChange={setNewWantedOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1" data-testid="add-wanted-btn">
                    <Plus className="w-4 h-4" />
                    Add
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border">
                  <DialogHeader>
                    <DialogTitle className="font-['Outfit']">Add a Skill You Want to Learn</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddWanted} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label>Skill Name</Label>
                      <Input
                        placeholder="e.g., Python, Piano, French"
                        value={wantedForm.name}
                        onChange={(e) => setWantedForm({...wantedForm, name: e.target.value})}
                        required
                        className="bg-secondary"
                        data-testid="wanted-name-input"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select value={wantedForm.category} onValueChange={(v) => setWantedForm({...wantedForm, category: v})}>
                        <SelectTrigger className="bg-secondary" data-testid="wanted-category-select">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {SKILL_CATEGORIES.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit" className="w-full" data-testid="submit-wanted-btn">
                      Add to Learning List
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {skillsWanted.length === 0 ? (
                <div className="text-center py-8">
                  <GraduationCap className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No skills added yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {skillsWanted.map((skill) => (
                    <div 
                      key={skill.id} 
                      className="flex items-center justify-between p-4 rounded-xl bg-secondary/30 group"
                      data-testid={`skill-wanted-${skill.id}`}
                    >
                      <div>
                        <h4 className="font-medium">{skill.name}</h4>
                        <p className="text-sm text-muted-foreground">{skill.category}</p>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleDeleteWanted(skill.id)}
                        data-testid={`delete-wanted-${skill.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Reviews Section */}
        {profile?.reviews?.length > 0 && (
          <Card className="bg-card border-border/50">
            <CardHeader>
              <CardTitle className="font-['Outfit']">Reviews</CardTitle>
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
      </div>
    </Layout>
  );
};

export default Profile;

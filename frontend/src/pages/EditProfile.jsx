import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import api from '../lib/api';
import { ArrowLeft, Loader2 } from 'lucide-react';

const EditProfile = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    bio: '',
    availability: ''
  });

  useEffect(() => {
    setForm({
      name: user?.name || '',
      bio: user?.bio || '',
      availability: user?.availability || ''
    });
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.put('/users/profile', form);
      updateUser(response.data);
      toast.success('Profile updated successfully');
      navigate('/profile');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto" data-testid="edit-profile-page">
        <Button 
          variant="ghost" 
          className="mb-6 gap-2"
          onClick={() => navigate('/profile')}
          data-testid="back-to-profile"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Profile
        </Button>

        <Card className="bg-card border-border/50">
          <CardHeader>
            <CardTitle className="font-['Outfit']">Edit Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm({...form, name: e.target.value})}
                  placeholder="Your name"
                  required
                  className="h-12 bg-secondary"
                  data-testid="edit-name-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={form.bio}
                  onChange={(e) => setForm({...form, bio: e.target.value})}
                  placeholder="Tell others about yourself, your experience, and what you're passionate about..."
                  className="min-h-[120px] bg-secondary"
                  data-testid="edit-bio-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="availability">Availability</Label>
                <Input
                  id="availability"
                  value={form.availability}
                  onChange={(e) => setForm({...form, availability: e.target.value})}
                  placeholder="e.g., Weekends, Evenings, Flexible"
                  className="h-12 bg-secondary"
                  data-testid="edit-availability-input"
                />
                <p className="text-xs text-muted-foreground">Let others know when you are available for exchanges</p>
              </div>

              <div className="flex gap-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => navigate('/profile')}
                  className="flex-1"
                  data-testid="cancel-edit"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1"
                  disabled={loading}
                  data-testid="save-profile"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default EditProfile;

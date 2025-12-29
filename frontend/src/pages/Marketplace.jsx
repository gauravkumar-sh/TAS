import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../components/ui/select';
import { toast } from 'sonner';
import api from '../lib/api';
import { 
  Search, 
  Star, 
  ArrowLeftRight,
  Filter,
  Loader2,
  Users
} from 'lucide-react';

const SKILL_CATEGORIES = [
  'All', 'Programming', 'Design', 'Marketing', 'Music', 'Languages', 
  'Photography', 'Writing', 'Business', 'Cooking', 'Fitness',
  'Art', 'Finance', 'Teaching', 'Crafts', 'Other'
];

const SKILL_LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];

const Marketplace = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');

  useEffect(() => {
    fetchSkills();
  }, [category, level]);

  const fetchSkills = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('q', search);
      if (category !== 'All') params.append('category', category);
      if (level !== 'All') params.append('level', level);
      
      const response = await api.get(`/skills/browse?${params.toString()}`);
      setSkills(response.data);
    } catch (error) {
      toast.error('Failed to load skills');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchSkills();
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

  return (
    <Layout>
      <div className="space-y-8" data-testid="marketplace-page">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold font-['Outfit'] mb-2">Skill Marketplace</h1>
          <p className="text-muted-foreground">Discover skills from our community and start trading</p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 h-12 bg-card border-border"
                data-testid="search-input"
              />
            </div>
            <Button type="submit" className="h-12 px-6" data-testid="search-btn">
              Search
            </Button>
          </form>
          
          <div className="flex gap-2">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-[150px] h-12 bg-card border-border" data-testid="category-filter">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {SKILL_CATEGORIES.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={level} onValueChange={setLevel}>
              <SelectTrigger className="w-[150px] h-12 bg-card border-border" data-testid="level-filter">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {SKILL_LEVELS.map(lvl => (
                  <SelectItem key={lvl} value={lvl}>{lvl}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : skills.length === 0 ? (
          <div className="text-center py-16">
            <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-medium mb-2">No skills found</h3>
            <p className="text-muted-foreground">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {skills.map((skill) => (
              <Link 
                key={skill.id} 
                to={`/user/${skill.user_id}`}
                data-testid={`skill-card-${skill.id}`}
              >
                <Card className="bg-card border-border/50 hover:border-primary/50 transition-all duration-300 h-full">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-12 h-12 border-2 border-primary/30">
                          <AvatarFallback className="bg-primary/20 text-primary font-medium">
                            {getInitials(skill.user_name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{skill.user_name}</p>
                          <p className="text-sm text-muted-foreground">{skill.category}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className={getLevelColor(skill.level)}>
                        {skill.level}
                      </Badge>
                    </div>
                    
                    <h3 className="text-lg font-semibold mb-2 font-['Outfit']">{skill.name}</h3>
                    
                    {skill.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                        {skill.description}
                      </p>
                    )}
                    
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/50">
                      {skill.endorsement_count > 0 && (
                        <div className="flex items-center gap-1 text-sm text-accent">
                          <Star className="w-4 h-4 fill-accent" />
                          <span>{skill.endorsement_count} endorsements</span>
                        </div>
                      )}
                      <Button size="sm" variant="ghost" className="ml-auto gap-1 text-primary">
                        <ArrowLeftRight className="w-4 h-4" />
                        Trade
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Marketplace;

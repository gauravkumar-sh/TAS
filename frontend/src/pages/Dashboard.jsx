import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Checkbox } from '../components/ui/checkbox';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { ScrollArea, ScrollBar } from '../components/ui/scroll-area';
import { toast } from 'sonner';
import api from '../lib/api';
import { 
  Star, 
  ArrowLeftRight, 
  BookOpen, 
  GraduationCap,
  Plus,
  Trash2,
  Loader2,
  ArrowRight,
  CheckCircle2,
  Clock
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [matches, setMatches] = useState([]);
  const [todos, setTodos] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, matchesRes, todosRes, exchangesRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/skills/matches'),
        api.get('/todos'),
        api.get('/exchanges')
      ]);
      setStats(statsRes.data);
      setMatches(matchesRes.data);
      setTodos(todosRes.data);
      setExchanges(exchangesRes.data.slice(0, 5));
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    
    try {
      const response = await api.post('/todos', { text: newTodo });
      setTodos([response.data, ...todos]);
      setNewTodo('');
    } catch (error) {
      toast.error('Failed to add task');
    }
  };

  const handleToggleTodo = async (todoId) => {
    try {
      await api.put(`/todos/${todoId}/toggle`);
      setTodos(todos.map(t => 
        t.id === todoId ? { ...t, is_completed: !t.is_completed } : t
      ));
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleDeleteTodo = async (todoId) => {
    try {
      await api.delete(`/todos/${todoId}`);
      setTodos(todos.filter(t => t.id !== todoId));
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-500 bg-yellow-500/10';
      case 'accepted': return 'text-blue-500 bg-blue-500/10';
      case 'completed': return 'text-accent bg-accent/10';
      case 'cancelled': return 'text-destructive bg-destructive/10';
      default: return 'text-muted-foreground bg-muted';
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
      <div className="space-y-8" data-testid="dashboard-page">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-card border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Rating</p>
                  <p className="text-3xl font-bold font-['Outfit'] mt-1">{stats?.rating?.toFixed(1) || '0.0'}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-yellow-500/10 flex items-center justify-center">
                  <Star className="w-6 h-6 text-yellow-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Exchanges</p>
                  <p className="text-3xl font-bold font-['Outfit'] mt-1">{stats?.total_exchanges || 0}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <ArrowLeftRight className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Teaching</p>
                  <p className="text-3xl font-bold font-['Outfit'] mt-1">{stats?.skills_offered || 0}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Learning</p>
                  <p className="text-3xl font-bold font-['Outfit'] mt-1">{stats?.skills_wanted || 0}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Matched Skills */}
          <div className="lg:col-span-2">
            <Card className="bg-card border-border/50">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-['Outfit']">Skill Matches</CardTitle>
                <Link to="/marketplace">
                  <Button variant="ghost" size="sm" className="text-primary" data-testid="view-all-matches">
                    View all <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {matches.length === 0 ? (
                  <div className="text-center py-8">
                    <GraduationCap className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground mb-4">No matches yet. Add skills you want to learn!</p>
                    <Link to="/profile">
                      <Button variant="outline" size="sm" data-testid="add-wanted-skills">
                        Add Wanted Skills
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <ScrollArea className="w-full whitespace-nowrap">
                    <div className="flex gap-4 pb-4">
                      {matches.map((user) => (
                        <Link 
                          key={user.id} 
                          to={`/user/${user.id}`}
                          className="shrink-0"
                          data-testid={`match-${user.id}`}
                        >
                          <div className="w-48 p-4 rounded-xl border border-border/50 hover:border-primary/50 transition-colors bg-secondary/30">
                            <div className="flex items-center gap-3 mb-3">
                              <Avatar className="w-10 h-10">
                                <AvatarFallback className="bg-primary/20 text-primary">
                                  {getInitials(user.name)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="overflow-hidden">
                                <p className="font-medium truncate">{user.name}</p>
                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <Star className="w-3 h-3 text-yellow-500" />
                                  {user.rating?.toFixed(1) || '0.0'}
                                </div>
                              </div>
                            </div>
                            <div className="space-y-1">
                              {user.matching_skills?.slice(0, 2).map((skill) => (
                                <div key={skill.id} className="text-xs px-2 py-1 bg-primary/10 text-primary rounded truncate">
                                  {skill.name}
                                </div>
                              ))}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                    <ScrollBar orientation="horizontal" />
                  </ScrollArea>
                )}
              </CardContent>
            </Card>

            {/* Recent Exchanges */}
            <Card className="bg-card border-border/50 mt-6">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-['Outfit']">Recent Exchanges</CardTitle>
                <Link to="/exchanges">
                  <Button variant="ghost" size="sm" className="text-primary" data-testid="view-all-exchanges">
                    View all <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {exchanges.length === 0 ? (
                  <div className="text-center py-8">
                    <ArrowLeftRight className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">No exchanges yet. Find someone to trade skills with!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {exchanges.map((exchange) => (
                      <Link 
                        key={exchange.id} 
                        to={`/exchanges`}
                        className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                        data-testid={`exchange-${exchange.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getStatusColor(exchange.status)}`}>
                            {exchange.status === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="font-medium text-sm">{exchange.skill_name}</p>
                            <p className="text-xs text-muted-foreground">
                              with {exchange.teacher_name}
                            </p>
                          </div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full capitalize ${getStatusColor(exchange.status)}`}>
                          {exchange.status}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* To-Do List */}
          <div>
            <Card className="bg-card border-border/50">
              <CardHeader>
                <CardTitle className="font-['Outfit']">My Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddTodo} className="flex gap-2 mb-4">
                  <Input
                    placeholder="Add a new task..."
                    value={newTodo}
                    onChange={(e) => setNewTodo(e.target.value)}
                    className="h-10 bg-secondary border-border"
                    data-testid="todo-input"
                  />
                  <Button type="submit" size="icon" className="shrink-0" data-testid="add-todo-btn">
                    <Plus className="w-4 h-4" />
                  </Button>
                </form>
                
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {todos.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No tasks yet</p>
                  ) : (
                    todos.map((todo) => (
                      <div 
                        key={todo.id} 
                        className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 group"
                        data-testid={`todo-${todo.id}`}
                      >
                        <Checkbox 
                          checked={todo.is_completed}
                          onCheckedChange={() => handleToggleTodo(todo.id)}
                          className="border-border data-[state=checked]:bg-accent data-[state=checked]:border-accent"
                        />
                        <span className={`flex-1 text-sm ${todo.is_completed ? 'line-through text-muted-foreground' : ''}`}>
                          {todo.text}
                        </span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                          onClick={() => handleDeleteTodo(todo.id)}
                          data-testid={`delete-todo-${todo.id}`}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;

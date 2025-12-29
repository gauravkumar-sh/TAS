import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { 
  Repeat, 
  Shield, 
  Users, 
  ArrowRight, 
  CheckCircle2, 
  Star,
  Sparkles,
  MessageSquare,
  Award
} from 'lucide-react';

const Landing = () => {
  const features = [
    {
      icon: <Repeat className="w-6 h-6" />,
      title: "Skill-for-Skill Exchange",
      description: "Trade your expertise directly. No money, no middlemen—just pure value exchange."
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Trust-First Verification",
      description: "Email verification ensures real people. Build credibility through completed exchanges."
    },
    {
      icon: <Award className="w-6 h-6" />,
      title: "Endorsement System",
      description: "Get endorsed by those you've helped. Skill credibility backed by social proof."
    },
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: "Secure Communication",
      description: "Chat enabled only after exchange acceptance. Focused, purposeful conversations."
    }
  ];

  const howItWorks = [
    { step: "01", title: "Create Your Profile", desc: "List skills you can teach and skills you want to learn." },
    { step: "02", title: "Find a Match", desc: "Discover users offering skills you want. Smart matching included." },
    { step: "03", title: "Request Exchange", desc: "Send an exchange request with your proposal." },
    { step: "04", title: "Learn & Teach", desc: "Once accepted, connect and exchange knowledge." }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Repeat className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg text-foreground font-['Outfit']">Trade-A-Skill</span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/login">
                <Button variant="ghost" className="text-muted-foreground hover:text-foreground" data-testid="nav-login">
                  Log in
                </Button>
              </Link>
              <Link to="/register">
                <Button className="bg-primary hover:bg-primary/90 rounded-full px-6" data-testid="nav-signup">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-50"></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl"></div>
        
        <div className="relative max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm text-primary font-medium">No Money. Only Value.</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-none font-['Outfit']">
                Trade Skills,<br />
                <span className="text-primary">Not Money</span>
              </h1>
              
              <p className="text-lg md:text-xl leading-relaxed text-muted-foreground max-w-lg">
                A decentralized marketplace where your knowledge is currency. 
                Exchange skills, build credibility, and grow together.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register">
                  <Button 
                    size="lg" 
                    className="bg-primary hover:bg-primary/90 rounded-full px-8 py-6 text-lg font-medium glow-primary"
                    data-testid="hero-get-started"
                  >
                    Start Trading Skills
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="rounded-full px-8 py-6 text-lg font-medium border-border hover:bg-secondary"
                    data-testid="hero-login"
                  >
                    I have an account
                  </Button>
                </Link>
              </div>
              
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-accent" />
                  <span>Verified Users Only</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-accent" />
                  <span>No Payment Required</span>
                </div>
              </div>
            </div>
            
            <div className="relative hidden lg:block animate-slide-in">
              <div className="relative rounded-2xl overflow-hidden border border-white/10">
                <img 
                  src="https://images.pexels.com/photos/23496705/pexels-photo-23496705.jpeg" 
                  alt="Diverse group collaborating"
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
              </div>
              
              {/* Floating cards */}
              <div className="absolute -left-8 top-1/4 glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: '0.3s' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                    <Star className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">4.9 Rating</div>
                    <div className="text-xs text-muted-foreground">Trusted Community</div>
                  </div>
                </div>
              </div>
              
              <div className="absolute -right-4 bottom-1/3 glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: '0.5s' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">1000+ Exchanges</div>
                    <div className="text-xs text-muted-foreground">Completed</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-semibold tracking-tight font-['Outfit'] mb-4">
              Why Trade-A-Skill?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Built on trust, powered by community. Here is what makes us different.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/5 to-transparent p-6 hover:border-primary/50 transition-colors duration-500"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-primary mb-4 group-hover:glow-primary transition-all duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-medium mb-2 font-['Outfit']">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative bg-card/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-semibold tracking-tight font-['Outfit'] mb-6">
                How It Works
              </h2>
              <p className="text-lg text-muted-foreground mb-12">
                From signup to skill exchange in four simple steps.
              </p>
              
              <div className="space-y-8">
                {howItWorks.map((item, index) => (
                  <div key={index} className="flex gap-6 group">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold font-['Outfit'] shrink-0 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                      {item.step}
                    </div>
                    <div>
                      <h3 className="text-lg font-medium mb-1 font-['Outfit']">{item.title}</h3>
                      <p className="text-muted-foreground text-sm">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="rounded-2xl overflow-hidden border border-white/10">
                <img 
                  src="https://images.pexels.com/photos/7593713/pexels-photo-7593713.jpeg" 
                  alt="Person mentoring another"
                  className="w-full h-[450px] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl"></div>
        
        <div className="relative max-w-3xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight font-['Outfit'] mb-6">
            Ready to Trade Your Skills?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join a community where knowledge flows freely. No wallets, no fees—just pure exchange.
          </p>
          <Link to="/register">
            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary/90 rounded-full px-12 py-6 text-lg font-medium glow-primary"
              data-testid="cta-get-started"
            >
              Create Free Account
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <Repeat className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm text-muted-foreground">Trade-A-Skill © 2024</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Built for skill exchange, powered by community.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

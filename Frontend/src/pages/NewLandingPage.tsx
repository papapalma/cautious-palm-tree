import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { motion } from 'motion/react';
import LoginModal from '../components/LoginModal';
import ProgramDetailsModal from '../components/ProgramDetailsModal';
import { getFileUrl } from '../services/api';
import { programService } from '../services/programService';
import { type Program, isProgramExpired } from './ProgramsPage';
import { 
  GraduationCap, 
  Laptop, 
  Wrench, 
  ChefHat,
  Users,
  Briefcase,
  Heart,
  Scissors,
  Paintbrush,
  Camera,
  Music,
  Code,
  Car,
  Calendar,
  Clock,
  Target,
  Facebook,
  MapPin,
  Phone,
  Mail,
  Sparkles,
} from 'lucide-react';

// Icon mapping for programs
const getIconComponent = (iconName: string) => {
  const iconMap: Record<string, any> = {
    Laptop,
    Wrench,
    ChefHat,
    Users,
    Briefcase,
    Heart,
    Scissors,
    Paintbrush,
    Camera,
    Music,
    Code,
    Car,
    GraduationCap,
  };
  return iconMap[iconName] || GraduationCap;
};

// Format date helper
const formatDate = (dateString: string) => {
  if (!dateString) return 'TBA';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// Helper to extract value from either string or object with value property
const getValue = (val: any): string => {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val.value !== undefined) return val.value;
  return String(val);
};

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Auto-open login modal when redirected due to insufficient role or unauthenticated access
  useEffect(() => {
    if (location.state?.openLogin) {
      setIsLoginModalOpen(true);
      // Clear the state so refreshing doesn't re-open the modal
      window.history.replaceState({}, '');
    }
  }, [location.state]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [cmsSettings, setCmsSettings] = useState<any>(null);

  // Load CMS settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('bmdc-cms-settings');
    if (savedSettings) {
      setCmsSettings(JSON.parse(savedSettings));
    } else {
      // Default settings
      setCmsSettings({
        hero: {
          badge: 'Quality Training & Development',
          title: 'Discover Your Path',
          subtitle: 'Transform your future with our comprehensive training programs. Choose from a variety of courses designed to empower you with in-demand skills.',
          ctaPrimary: '',
          ctaSecondary: 'Browse Programs',
        },
        appearance: {
          logo: '',
        },
        mission: 'To provide accessible, quality training and development programs that equip individuals with the skills and knowledge necessary to improve their livelihood and contribute to community development.',
        vision: 'A community where every individual has access to quality education and training, empowering them to achieve their full potential and contribute to sustainable economic growth and social progress.',
        contact: {
          address: 'Bongabong, Oriental Mindoro',
          addressLine2: 'Philippines',
          phone: '+63 XXX XXX XXXX',
          email: 'info@bmdc.edu.ph',
          facebook: 'https://facebook.com',
        },
        footer: {
          companyName: 'Bongabong Manpower Development Center',
          tagline: 'Empowering Communities',
        },
      });
    }
  }, []);

  // Load programs from API
  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const response = await programService.getPrograms({ status: 'active' });
        console.log('[NewLandingPage] API Response:', response);
        
        if (!response.success || !response.data) {
          console.error('Failed to fetch programs:', response.errors);
          setPrograms([]);
          return;
        }

        console.log('[NewLandingPage] Programs data from API:', response.data);

        // Transform backend data to frontend Program type
        const mappedPrograms: Program[] = response.data.map((serviceProgram: any) => ({
          id: serviceProgram.id,
          name: serviceProgram.name,
          description: serviceProgram.description || '',
          duration: serviceProgram.duration_weeks ? `${serviceProgram.duration_weeks} weeks` : '',
          level: '',
          icon: 'GraduationCap',
          status: serviceProgram.status === 'active' ? 'active' : 'inactive',
          startDate: serviceProgram.start_date || '',
          endDate: serviceProgram.end_date || '',
          photoUrl: getFileUrl(serviceProgram.image_path),
          createdAt: serviceProgram.created_at || '',
          updatedAt: serviceProgram.updated_at || ''
        }));

        console.log('[NewLandingPage] Mapped programs:', mappedPrograms);

        // Only show programs with actual active status (not expired)
        const activePrograms = mappedPrograms.filter(p => {
          const isActive = p.status === 'active';
          const isExpired = isProgramExpired(p.endDate);
          
          console.log(`[NewLandingPage] Program "${p.name}":`, {
            status: p.status,
            isActive,
            endDate: p.endDate,
            isExpired,
            willShow: isActive && !isExpired
          });
          
          if (p.status !== 'active') return false;
          // Check if program has expired
          if (isProgramExpired(p.endDate)) return false;
          return true;
        });
        
        console.log('[NewLandingPage] Active programs after filtering:', activePrograms);
        console.log('[NewLandingPage] Total programs to display:', activePrograms.length);
        setPrograms(activePrograms);
      } catch (error) {
        console.error('Failed to fetch programs:', error);
        setPrograms([]);
      }
    };
    fetchPrograms();
  }, []);

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            {cmsSettings?.appearance?.logo ? (
              <img 
                src={getFileUrl(cmsSettings.appearance.logo)} 
                alt="BMDC Logo" 
                className="size-10 rounded-lg object-contain shadow-md"
              />
            ) : (
              <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary shadow-md">
                <span className="font-bold text-white text-xs">BMDC</span>
              </div>
            )}
            <div className="hidden sm:block">
              <h3 className="text-sm">{getValue(cmsSettings?.footer?.companyName) || 'Bongabong MDC'}</h3>
              <p className="text-xs text-muted-foreground">{getValue(cmsSettings?.footer?.tagline) || 'Empowering Communities'}</p>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button className="shadow-md">Dashboard</Button>
              </Link>
            ) : (
              <Button onClick={() => setIsLoginModalOpen(true)} className="shadow-md">
                Login
              </Button>
            )}
          </motion.div>
        </div>
      </header>

      {/* Hero Section - Programs Focused */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-secondary/5 to-background">
        {/* Decorative Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 size-80 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 size-80 rounded-full bg-secondary/5 blur-3xl" />
        </div>

        <div className="container relative mx-auto px-4 py-16 md:py-24">
          {/* Hero Content */}
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="mb-16 text-center"
          >
            <motion.div variants={fadeInUp}>
              <Badge className="inline-flex items-center gap-2 bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary/20 mb-4">
                <Sparkles className="size-4" />
                {getValue(cmsSettings?.hero?.badge)}
              </Badge>
            </motion.div>
            
            <motion.h1 
              variants={fadeInUp}
              className="text-4xl md:text-5xl lg:text-6xl mb-4"
            >
              {getValue(cmsSettings?.hero?.title)}
            </motion.h1>
            
            <motion.p 
              variants={fadeInUp}
              className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8"
            >
              {getValue(cmsSettings?.hero?.subtitle)}
            </motion.p>

            <motion.div variants={fadeInUp} className="flex flex-col gap-3 sm:flex-row justify-center">
              <a href="#programs">
                <Button size="lg">
                  {getValue(cmsSettings?.hero?.ctaSecondary)}
                </Button>
              </a>
            </motion.div>
          </motion.div>

          {/* Programs Grid - Hero Section */}
          <motion.div 
            id="programs"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {programs.length === 0 ? (
              <div className="col-span-full">
                <Card className="border-2 border-dashed">
                  <CardContent className="flex flex-col items-center justify-center py-16">
                    <GraduationCap className="size-16 text-muted-foreground mb-4" />
                    <h3 className="mb-2">No Active Programs</h3>
                    <p className="text-muted-foreground text-center">
                      Check back soon for upcoming training programs
                    </p>
                  </CardContent>
                </Card>
              </div>
            ) : (
              programs.map((program) => {
                const IconComponent = getIconComponent(program.icon);
                const hasStartDate = program.startDate && program.startDate !== '';
                const hasEndDate = program.endDate && program.endDate !== '';
                
                return (
                  <motion.div key={program.id} variants={fadeInUp}>
                    <Card 
                      className="group h-full transition-all hover:shadow-2xl hover:-translate-y-2 cursor-pointer border-2 hover:border-primary/50 overflow-hidden"
                      onClick={() => setSelectedProgram(program)}
                    >
                      {program.photoUrl && (
                        <div className="w-full h-48 overflow-hidden">
                          <img
                            src={program.photoUrl}
                            alt={program.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <CardHeader>
                        <div className="mb-4 flex size-16 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white group-hover:scale-110 transition-transform shadow-lg">
                          <IconComponent className="size-8" />
                        </div>
                        <CardTitle className="text-xl">{program.name}</CardTitle>
                        <div className="flex flex-wrap gap-2 pt-2">
                          <Badge className="bg-primary">{program.duration}</Badge>
                          <Badge variant="outline">{program.level}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <CardDescription className="line-clamp-3">{program.description}</CardDescription>
                        
                        {(hasStartDate || hasEndDate) && (
                          <div className="space-y-2 pt-2 border-t">
                            {hasStartDate && (
                              <div className="flex items-center gap-2 text-sm">
                                <Calendar className="size-4 text-primary" />
                                <span className="text-muted-foreground">Starts: {formatDate(program.startDate)}</span>
                              </div>
                            )}
                            {hasEndDate && (
                              <div className="flex items-center gap-2 text-sm">
                                <Clock className="size-4 text-secondary" />
                                <span className="text-muted-foreground">Ends: {formatDate(program.endDate)}</span>
                              </div>
                            )}
                          </div>
                        )}

                        <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                          Learn More
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid gap-6 md:grid-cols-2"
          >
            <motion.div variants={fadeInUp}>
              <Card className="border-2 h-full hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="mb-4 flex size-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 shadow-md">
                    <Target className="size-7 text-white" />
                  </div>
                  <CardTitle>Our Mission</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {getValue(cmsSettings?.mission)}
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <Card className="border-2 h-full hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="mb-4 flex size-14 items-center justify-center rounded-xl bg-gradient-to-br from-secondary to-secondary/80 shadow-md">
                    <GraduationCap className="size-7 text-white" />
                  </div>
                  <CardTitle>Our Vision</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {getValue(cmsSettings?.vision)}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeInUp}
          >
            <Card className="overflow-hidden border-2">
              <div className="relative bg-gradient-to-br from-primary via-primary/90 to-secondary p-8 md:p-12">
                <div className="absolute inset-0 bg-grid-white/10" />
                <div className="relative z-10 mx-auto max-w-3xl text-center text-white">
                  <h2 className="mb-4 text-white">Ready to Transform Your Future?</h2>
                  <p className="mb-8 text-lg text-white/90">
                    Join thousands of successful graduates who have changed their lives through our programs
                  </p>
                  <a href="#programs">
                    <Button size="lg" variant="secondary" className="shadow-lg">
                      View Programs
                    </Button>
                  </a>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeInUp}
            className="mb-12 text-center"
          >
            <Badge className="mb-4" variant="outline">Contact Us</Badge>
            <h2 className="mb-4">Get in Touch</h2>
            <p className="text-muted-foreground mx-auto max-w-2xl">
              Have questions? Reach out to us and learn more about our programs
            </p>
          </motion.div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <Card className="shadow-lg max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
                <CardDescription>Visit us or get in touch through any of these channels</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <MapPin className="size-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Address</p>
                    <p className="text-sm text-muted-foreground">{getValue(cmsSettings?.contact?.address)}</p>
                    <p className="text-sm text-muted-foreground">{getValue(cmsSettings?.contact?.addressLine2)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary/10">
                    <Phone className="size-5 text-secondary" />
                  </div>
                  <div>
                    <p className="font-medium">Phone</p>
                    <p className="text-sm text-muted-foreground">{getValue(cmsSettings?.contact?.phone)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent/10">
                    <Mail className="size-5 text-accent-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">{getValue(cmsSettings?.contact?.email)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10">
                    <Facebook className="size-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">Social Media</p>
                    <a href={getValue(cmsSettings?.contact?.facebook)} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                      Visit our Facebook Page
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary">
                <span className="font-bold text-white">BMDC</span>
              </div>
              <div className="text-left">
                <h3 className="text-sm">Bongabong MDC</h3>
                <p className="text-xs text-muted-foreground">Empowering Communities</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Bongabong Manpower Development Center. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Login Modal */}
      <LoginModal open={isLoginModalOpen} onOpenChange={setIsLoginModalOpen} />

      {/* Program Details Modal */}
      <ProgramDetailsModal
        program={selectedProgram}
        open={!!selectedProgram}
        onOpenChange={(open) => !open && setSelectedProgram(null)}
        canManage={false}
      />
    </div>
  );
}
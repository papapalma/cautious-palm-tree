import { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Settings, Save, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import ImageUpload from '../components/ImageUpload';
import { api, getFileUrl } from '../services/api';

interface CMSSettings {
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  appearance: {
    logo: string;
  };
  mission: string;
  vision: string;
  contact: {
    address: string;
    addressLine2: string;
    phone: string;
    email: string;
    facebook: string;
  };
  footer: {
    companyName: string;
    tagline: string;
  };
}

// Default empty settings - should be configured via CMS
const emptySettings: CMSSettings = {
  hero: {
    badge: '',
    title: '',
    subtitle: '',
    ctaPrimary: 'Enroll Now',
    ctaSecondary: 'Browse Programs',
  },
  appearance: {
    logo: '',
  },
  mission: '',
  vision: '',
  contact: {
    address: '',
    addressLine2: '',
    phone: '',
    email: '',
    facebook: '',
  },
  footer: {
    companyName: '',
    tagline: '',
  },
};

export default function CMSSettingsPage() {
  const [settings, setSettings] = useState<CMSSettings>(emptySettings);
  const [isSaving, setIsSaving] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');

  // Load settings from localStorage
  // TODO: Replace with API endpoint for CMS settings
  useEffect(() => {
    const saved = localStorage.getItem('bmdc-cms-settings');
    if (saved) {
      const parsed: CMSSettings = JSON.parse(saved);
      setSettings(parsed);
      setLogoPreview(getFileUrl(parsed.appearance.logo));
    }
  }, []);

  const toBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      let logoPath = settings.appearance.logo;

      // Upload new logo if one was selected
      if (logoFile) {
        const base64 = await toBase64(logoFile);
        const response = await api.post<{ filePath: string; url: string }>('/upload', {
          file: base64,
          category: 'cms',
          filename: logoFile.name,
          prefix: 'logo',
        });
        if (response.success && response.data?.filePath) {
          logoPath = response.data.filePath;
        } else {
          toast.error('Logo upload failed');
          setIsSaving(false);
          return;
        }
      }

      const updatedSettings = {
        ...settings,
        appearance: { ...settings.appearance, logo: logoPath },
      };
      setSettings(updatedSettings);
      setLogoFile(null);
      localStorage.setItem('bmdc-cms-settings', JSON.stringify(updatedSettings));
      toast.success('Settings saved successfully!');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings? This cannot be undone.')) {
      setSettings(emptySettings);
      setLogoFile(null);
      setLogoPreview('');
      localStorage.setItem('bmdc-cms-settings', JSON.stringify(emptySettings));
      toast.success('Settings reset to default');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2">
              <Settings className="size-8" />
              Website Settings
            </h1>
            <p className="text-muted-foreground">
              Customize your landing page content
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="mr-2 size-4" />
              Reset to Default
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="mr-2 size-4" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>

        {/* Hero Section */}
        <Card>
          <CardHeader>
            <CardTitle>Hero Section</CardTitle>
            <CardDescription>
              Customize the main banner and call-to-action on your landing page
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hero-badge">Badge Text</Label>
              <Input
                id="hero-badge"
                value={settings.hero.badge}
                onChange={(e) => setSettings({
                  ...settings,
                  hero: { ...settings.hero, badge: e.target.value }
                })}
                placeholder="Quality Training & Development"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hero-title">Main Title</Label>
              <Input
                id="hero-title"
                value={settings.hero.title}
                onChange={(e) => setSettings({
                  ...settings,
                  hero: { ...settings.hero, title: e.target.value }
                })}
                placeholder="Discover Your Path"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hero-subtitle">Subtitle</Label>
              <Textarea
                id="hero-subtitle"
                value={settings.hero.subtitle}
                onChange={(e) => setSettings({
                  ...settings,
                  hero: { ...settings.hero, subtitle: e.target.value }
                })}
                rows={3}
                placeholder="Transform your future..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="hero-cta-primary">Primary Button Text</Label>
                <Input
                  id="hero-cta-primary"
                  value={settings.hero.ctaPrimary}
                  onChange={(e) => setSettings({
                    ...settings,
                    hero: { ...settings.hero, ctaPrimary: e.target.value }
                  })}
                  placeholder="Enroll Now"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hero-cta-secondary">Secondary Button Text</Label>
                <Input
                  id="hero-cta-secondary"
                  value={settings.hero.ctaSecondary}
                  onChange={(e) => setSettings({
                    ...settings,
                    hero: { ...settings.hero, ctaSecondary: e.target.value }
                  })}
                  placeholder="Browse Programs"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Appearance Section */}
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>
              Customize the visual elements of your website
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <ImageUpload
                value={logoPreview || getFileUrl(settings.appearance.logo)}
                onChange={(value) => {
                  setLogoPreview(value);
                  if (!value) {
                    setLogoFile(null);
                    setSettings({ ...settings, appearance: { ...settings.appearance, logo: '' } });
                  }
                }}
                onFileChange={(file) => setLogoFile(file)}
                label="Logo"
                description="Upload your organization's logo (recommended: square format)"
              />
            </div>
          </CardContent>
        </Card>

        {/* Mission & Vision */}
        <Card>
          <CardHeader>
            <CardTitle>Mission & Vision</CardTitle>
            <CardDescription>
              Define your organization's purpose and aspirations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mission">Mission Statement</Label>
              <Textarea
                id="mission"
                value={settings.mission}
                onChange={(e) => setSettings({ ...settings, mission: e.target.value })}
                rows={5}
                placeholder="To provide accessible, quality training..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vision">Vision Statement</Label>
              <Textarea
                id="vision"
                value={settings.vision}
                onChange={(e) => setSettings({ ...settings, vision: e.target.value })}
                rows={5}
                placeholder="A community where every individual..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>
              Update your contact details for visitors
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="contact-address">Address Line 1</Label>
              <Input
                id="contact-address"
                value={settings.contact.address}
                onChange={(e) => setSettings({
                  ...settings,
                  contact: { ...settings.contact, address: e.target.value }
                })}
                placeholder="Bongabong, Oriental Mindoro"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-address2">Address Line 2</Label>
              <Input
                id="contact-address2"
                value={settings.contact.addressLine2}
                onChange={(e) => setSettings({
                  ...settings,
                  contact: { ...settings.contact, addressLine2: e.target.value }
                })}
                placeholder="Philippines"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-phone">Phone Number</Label>
              <Input
                id="contact-phone"
                value={settings.contact.phone}
                onChange={(e) => setSettings({
                  ...settings,
                  contact: { ...settings.contact, phone: e.target.value }
                })}
                placeholder="+63 XXX XXX XXXX"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-email">Email Address</Label>
              <Input
                id="contact-email"
                type="email"
                value={settings.contact.email}
                onChange={(e) => setSettings({
                  ...settings,
                  contact: { ...settings.contact, email: e.target.value }
                })}
                placeholder="info@bmdc.edu.ph"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-facebook">Facebook Page URL</Label>
              <Input
                id="contact-facebook"
                type="url"
                value={settings.contact.facebook}
                onChange={(e) => setSettings({
                  ...settings,
                  contact: { ...settings.contact, facebook: e.target.value }
                })}
                placeholder="https://facebook.com/your-page"
              />
            </div>
          </CardContent>
        </Card>

        {/* Footer Information */}
        <Card>
          <CardHeader>
            <CardTitle>Footer Information</CardTitle>
            <CardDescription>
              Company name and tagline displayed in the header and footer
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="footer-company">Company Name</Label>
              <Input
                id="footer-company"
                value={settings.footer.companyName}
                onChange={(e) => setSettings({
                  ...settings,
                  footer: { ...settings.footer, companyName: e.target.value }
                })}
                placeholder="Bongabong Manpower Development Center"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="footer-tagline">Tagline</Label>
              <Input
                id="footer-tagline"
                value={settings.footer.tagline}
                onChange={(e) => setSettings({
                  ...settings,
                  footer: { ...settings.footer, tagline: e.target.value }
                })}
                placeholder="Empowering Communities"
              />
            </div>
          </CardContent>
        </Card>

        {/* Save Button (Bottom) */}
        <div className="flex justify-end gap-2 border-t pt-6">
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="mr-2 size-4" />
            Reset to Default
          </Button>
          <Button onClick={handleSave} disabled={isSaving} size="lg">
            <Save className="mr-2 size-4" />
            {isSaving ? 'Saving...' : 'Save All Changes'}
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
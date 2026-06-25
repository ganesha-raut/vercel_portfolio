'use client';

import { useState, type FormEvent } from 'react';

import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { API } from '@/lib/api-config';
import { WhatsApp } from '@/lib/social-icons';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Github,
  Linkedin,
  Twitter,
  CheckCircle2,
  Loader2,
  ArrowRight,
  ExternalLink,
  Bell,
} from 'lucide-react';

export default function ContactSection() {
  const portfolioData = usePortfolio();
  const personalInfo = portfolioData?.personalInfo || { name: '', title: '', bio: '', email: '', phone: '', location: '', status: '', availability: '', social: { github: '', linkedin: '', twitter: '' }, tagline: '' };
  const socialLinksData = portfolioData?.socialLinks || [];

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Subscribe state
  const [subscribeEmail, setSubscribeEmail] = useState('');
  const [subscribeLoading, setSubscribeLoading] = useState(false);
  const [subscribeSuccess, setSubscribeSuccess] = useState(false);

  const { toast } = useToast();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Validate all fields
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all fields before sending.',
        variant: 'destructive',
      });
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({
        title: 'Invalid Email',
        description: 'Please enter a valid email address.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API.CONTACT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to send message');
      }

      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });

      // Reset success state after 5 seconds
      setTimeout(() => setSubmitted(false), 5000);
    } catch (error) {
      toast({
        title: 'Error',
        description:
          error instanceof Error
            ? error.message
            : 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();

    if (!subscribeEmail) {
      toast({
        title: 'Validation Error',
        description: 'Please enter your email address.',
        variant: 'destructive',
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(subscribeEmail)) {
      toast({
        title: 'Invalid Email',
        description: 'Please enter a valid email address.',
        variant: 'destructive',
      });
      return;
    }

    setSubscribeLoading(true);

    try {
      const response = await fetch(API.SUBSCRIBE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: subscribeEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to subscribe');
      }

      setSubscribeSuccess(true);
      setSubscribeEmail('');

      toast({
        title: 'Subscribed!',
        description: data.message || 'You have been subscribed successfully.',
      });

      // Reset success state after 5 seconds
      setTimeout(() => setSubscribeSuccess(false), 5000);
    } catch (error) {
      toast({
        title: 'Error',
        description:
          error instanceof Error
            ? error.message
            : 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSubscribeLoading(false);
    }
  };

  const contactItems = [
    {
      icon: Mail,
      label: 'Email',
      value: personalInfo.email,
      href: `mailto:${personalInfo.email}`,
      color: 'dark:text-violet-400 text-violet-600',
      bg: 'bg-violet-500/10',
    },
    ...(personalInfo.phone ? [{
      icon: Phone,
      label: 'Phone',
      value: personalInfo.phone,
      href: `tel:${(personalInfo.phone ?? '').replace(/\s/g, '')}`,
      color: 'dark:text-cyan-400 text-cyan-600',
      bg: 'bg-cyan-500/10',
    }] : []),
    {
      icon: MapPin,
      label: 'Location',
      value: personalInfo.location,
      href: '#',
      color: 'dark:text-emerald-400 text-emerald-600',
      bg: 'bg-emerald-500/10',
    },
  ];

  const socialIconMap: Record<string, { icon: typeof Github; hoverColor: string }> = {
    github: { icon: Github, hoverColor: 'hover:text-foreground hover:bg-foreground/10' },
    linkedin: { icon: Linkedin, hoverColor: 'hover:text-blue-400 hover:bg-blue-500/10' },
    twitter: { icon: Twitter, hoverColor: 'hover:text-sky-400 hover:bg-sky-500/10' },
    youtube: { icon: ExternalLink, hoverColor: 'hover:text-red-400 hover:bg-red-500/10' },
    instagram: { icon: ExternalLink, hoverColor: 'hover:text-pink-400 hover:bg-pink-500/10' },
    whatsapp: { icon: WhatsApp, hoverColor: 'hover:text-emerald-400 hover:bg-emerald-500/10' },
  };

  const socialLinks = socialLinksData.length > 0
    ? socialLinksData.map(link => ({
        icon: socialIconMap[link.platform.toLowerCase()]?.icon || ExternalLink,
        label: link.platform,
        href: link.url,
        hoverColor: socialIconMap[link.platform.toLowerCase()]?.hoverColor || 'hover:text-foreground hover:bg-foreground/10',
      }))
    : [
        { icon: Github, label: 'GitHub', href: personalInfo.social.github, hoverColor: 'hover:text-foreground hover:bg-foreground/10' },
        { icon: Linkedin, label: 'LinkedIn', href: personalInfo.social.linkedin, hoverColor: 'hover:text-blue-400 hover:bg-blue-500/10' },
        { icon: Twitter, label: 'Twitter', href: personalInfo.social.twitter, hoverColor: 'hover:text-sky-400 hover:bg-sky-500/10' },
      ];

  return (
    <section id="contact" className="section-padding relative">
      <div className="container mx-auto">
        {/* Section Title */}
        <div className="text-center mb-16">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="gradient-text">Get In Touch</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Have a project in mind or want to collaborate? I&apos;d love to hear from you
          </p>
          <div className="w-20 h-1 bg-gradient-to-r from-violet-500 to-cyan-500 mx-auto mt-4 rounded-full" />
        </div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Left: Contact Info */}
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-3">
              Let&apos;s Work Together
            </h3>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Have a project in mind? Let&apos;s discuss how we can bring your ideas to life.
              I&apos;m always open to new opportunities and collaborations.
            </p>

            {/* Contact Items */}
            <div className="space-y-4 mb-8">
              {contactItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-4 p-4 rounded-xl glass-card group cursor-pointer"
                >
                  <div className={`w-12 h-12 rounded-lg ${item.bg} flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110`}>
                    <item.icon className={`w-5 h-5 ${item.color}`} />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                      {item.label}
                    </p>
                    <p className="text-foreground font-medium text-sm">{item.value}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground/50 ml-auto transition-transform duration-300 group-hover:translate-x-1 group-hover:text-foreground/50" />
                </a>
              ))}
            </div>

            {/* Social Links */}
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">
                Follow Me
              </p>
              <div className="flex gap-3">
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    className={`w-11 h-11 rounded-lg glass-card flex items-center justify-center text-muted-foreground transition-all duration-300 ${link.hoverColor}`}
                  >
                    <link.icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Status Badge */}
            <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span className="dark:text-emerald-400 text-emerald-600 text-sm font-medium">
                {personalInfo.availability}
              </span>
            </div>
          </div>

          {/* Right: Contact Form + Subscribe */}
          <div className="space-y-6">
            {/* Contact Form */}
            <div className="glass-card rounded-2xl p-4 sm:p-6 md:p-8">
              {submitted ? (
                /* Success State */
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4 animate-in zoom-in duration-500">
                    <CheckCircle2 className="w-8 h-8 dark:text-emerald-400 text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">
                    Message Sent!
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Thank you for reaching out. I&apos;ll get back to you soon!
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Input
                      id="contact-name"
                      aria-label="Your Name"
                      name="name"
                      placeholder="Your Name"
                      value={formData.name}
                      onChange={handleChange}
                      className="bg-input border-border text-foreground placeholder:text-muted-foreground focus-visible:border-violet-500/50 focus-visible:ring-violet-500/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <Input
                      id="contact-email"
                      aria-label="Your Email"
                      type="email"
                      name="email"
                      placeholder="Your Email"
                      value={formData.email}
                      onChange={handleChange}
                      className="bg-input border-border text-foreground placeholder:text-muted-foreground focus-visible:border-violet-500/50 focus-visible:ring-violet-500/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <Input
                      id="contact-subject"
                      aria-label="Subject"
                      name="subject"
                      placeholder="Subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className="bg-input border-border text-foreground placeholder:text-muted-foreground focus-visible:border-violet-500/50 focus-visible:ring-violet-500/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <Textarea
                      id="contact-message"
                      aria-label="Your Message"
                      name="message"
                      placeholder="Your Message"
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      className="bg-input border-border text-foreground placeholder:text-muted-foreground focus-visible:border-violet-500/50 focus-visible:ring-violet-500/20 resize-none"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white font-medium transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/20"
                    size="lg"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Send Message
                      </>
                    )}
                  </Button>
                </form>
              )}
            </div>

            {/* Subscribe Section */}
            <div className="glass-card rounded-2xl p-4 sm:p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500/20 to-cyan-500/20 flex items-center justify-center">
                  <Bell className="w-5 h-5 dark:text-violet-400 text-violet-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">Stay Updated</h3>
                  <p className="text-muted-foreground text-xs">
                    Subscribe to get updates on new projects and articles
                  </p>
                </div>
              </div>
              {subscribeSuccess ? (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <CheckCircle2 className="w-5 h-5 dark:text-emerald-400 text-emerald-600 shrink-0" />
                  <p className="text-sm dark:text-emerald-400 text-emerald-600 font-medium">
                    You&apos;re subscribed! Welcome aboard.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <Input
                    id="contact-subscribe-email"
                    aria-label="Email address for newsletter"
                    type="email"
                    placeholder="Enter your email"
                    value={subscribeEmail}
                    onChange={(e) => setSubscribeEmail(e.target.value)}
                    className="bg-input border-border text-foreground placeholder:text-muted-foreground focus-visible:border-violet-500/50 focus-visible:ring-violet-500/20 flex-1"
                  />
                  <Button
                    type="submit"
                    disabled={subscribeLoading}
                    className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white font-medium shrink-0"
                  >
                    {subscribeLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Subscribe'
                    )}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

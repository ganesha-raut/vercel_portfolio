import {
  Github,
  Linkedin,
  Twitter,
  Youtube,
  Instagram,
  Facebook,
  Globe,
  Mail,
  type LucideIcon,
} from 'lucide-react';

const socialIconMap: Record<string, LucideIcon> = {
  github: Github,
  linkedin: Linkedin,
  twitter: Twitter,
  youtube: Youtube,
  instagram: Instagram,
  facebook: Facebook,
  website: Globe,
  portfolio: Globe,
  email: Mail,
};

export function getSocialIcon(platform: string): LucideIcon {
  const key = platform.toLowerCase();
  return socialIconMap[key] || Globe;
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  url: string;
  icon: string;
  visible: boolean;
  order: number;
}

import React from 'react';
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

export const WhatsApp = React.forwardRef<SVGSVGElement, React.ComponentPropsWithoutRef<'svg'> & { size?: number | string }>((
  { size = 24, ...props },
  ref
) => {
  return React.createElement(
    'svg',
    {
      ref,
      viewBox: '0 0 24 24',
      fill: 'currentColor',
      width: size,
      height: size,
      ...props
    },
    React.createElement('path', {
      d: 'M12.012 2c-5.506 0-9.988 4.482-9.988 9.988 0 1.76.457 3.473 1.328 4.98L2 22l5.195-1.362c1.464.798 3.107 1.218 4.78 1.218 5.507 0 9.99-4.482 9.99-9.988 0-2.66-1.036-5.16-2.92-7.047C17.159 3.036 14.664 2 12.012 2zm6.366 14.195c-.277.78-1.573 1.488-2.186 1.548-.565.056-1.3-.122-3.864-1.18-3.285-1.353-5.385-4.707-5.55-4.922-.164-.216-1.332-1.772-1.332-3.38 0-1.607.842-2.4 1.142-2.716.3-.317.65-.395.867-.395.216 0 .433.003.62.012.193.009.453-.074.708.536.257.62.877 2.133.953 2.287.076.155.127.336.023.542-.104.207-.156.337-.31.517-.156.18-.328.402-.468.54-.15.15-.31.312-.132.617.177.305.79 1.3 1.69 2.1 1.163 1.033 2.14 1.354 2.448 1.507.307.153.488.127.67-.08.182-.08.783-.91 1.002-1.22.22-.312.438-.26.738-.148.3.112 1.905.897 2.233 1.062.33.165.55.244.63.38.08.136.08.79-.197 1.57z'
    })
  );
});
WhatsApp.displayName = 'WhatsApp';

const socialIconMap: Record<string, React.ComponentType<any>> = {
  github: Github,
  linkedin: Linkedin,
  twitter: Twitter,
  youtube: Youtube,
  instagram: Instagram,
  facebook: Facebook,
  website: Globe,
  portfolio: Globe,
  email: Mail,
  whatsapp: WhatsApp,
};

export function getSocialIcon(platform: string): React.ComponentType<any> {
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

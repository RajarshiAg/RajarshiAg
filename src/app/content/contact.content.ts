import type { ContactLink } from '../interfaces/contact-link.interface';
import { PROFILE } from './profile.generated.content';

const { email, phone, linkedin, github } = PROFILE.contact;

export const CONTACT_LINKS: readonly ContactLink[] = [
  { label: 'Email', href: `mailto:${email}` },
  { label: 'Phone', href: `tel:${phone.replace(/[^\d+]/g, '')}` },
  { label: 'LinkedIn', href: linkedin, external: true },
  { label: 'GitHub', href: github, external: true },
  { label: 'CV', href: PROFILE.cv, download: true },
];

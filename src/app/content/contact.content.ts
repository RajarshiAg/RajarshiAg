import type { ContactLink } from '../interfaces/contact-link.interface';
import { PROFILE } from './profile.generated.content';

const { email, phone, linkedin, github } = PROFILE.contact;

const lastPart = (url: string): string => url.slice(url.lastIndexOf('/') + 1);

/** The way to get in touch that the page asks for first. */
export const EMAIL_LINK: ContactLink = {
  icon: 'mail',
  label: 'Email me',
  detail: email,
  href: `mailto:${email}`,
};

export const CONTACT_LINKS: readonly ContactLink[] = [
  { icon: 'phone', label: 'Call me', detail: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}` },
  {
    icon: 'linkedin',
    label: 'LinkedIn',
    detail: lastPart(linkedin),
    href: linkedin,
    external: true,
  },
  { icon: 'github', label: 'GitHub', detail: lastPart(github), href: github, external: true },
  {
    icon: 'resume',
    label: 'My resume',
    detail: 'Download the PDF',
    href: PROFILE.cv,
    download: true,
  },
];

export const CONTACT_LINE = `${PROFILE.identity.headline}, ${PROFILE.identity.location}`;

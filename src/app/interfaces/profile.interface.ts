export interface Profile {
  identity: {
    name: string;
    headline: string;
    headlineVariants: string[];
    credentials: string;
    subhead: string;
    location: string;
    pronouns: string | null;
  };
  contact: {
    email: string;
    phone: string;
    linkedin: string;
    github: string;
    website: string | null;
  };
  cv: string;
  meta: {
    siteTitle: string;
    description: string;
    canonicalUrl: string | null;
  };
}

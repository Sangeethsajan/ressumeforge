export interface ContactLink {
  text: string;
  url: string;
}

export interface ContactOverrides {
  full_name: string;
  email: string;
  phone: string;
  location: string;
  links: ContactLink[];
}

export const EMPTY_OVERRIDES: ContactOverrides = {
  full_name: "",
  email: "",
  phone: "",
  location: "",
  links: [],
};

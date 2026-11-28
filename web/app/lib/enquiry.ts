import { contactContent } from '../../data/contact';

export const enquiryCategories = ['school', 'college', 'hospital'] as const;
export type EnquiryCategory = (typeof enquiryCategories)[number];

export type EnquiryValues = {
  name: string;
  phone: string;
  email: string;
  institution: string;
  category: string;
  students: string;
  message: string;
  estimate: string;
  website: string;
};

export type EnquiryPayload = Omit<EnquiryValues, 'students' | 'website'> & {
  students: number;
  category: EnquiryCategory;
};

export type EnquiryValidation = {
  errors: Partial<Record<keyof EnquiryValues, string>>;
  value: EnquiryPayload | null;
};

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateEnquiry(input: unknown): EnquiryValidation {
  const values = isRecord(input) ? input : {};
  const name = text(values.name);
  const phone = text(values.phone);
  const email = text(values.email);
  const institution = text(values.institution);
  const category = text(values.category);
  const studentCount = text(values.students);
  const message = text(values.message);
  const estimate = text(values.estimate);
  const website = text(values.website);
  const errors: EnquiryValidation['errors'] = {};

  if (name.length < 2 || name.length > 120) {
    errors.name = contactContent.errors.name;
  }
  if (phone.length < 7 || phone.length > 40) {
    errors.phone = contactContent.errors.phone;
  }
  if (email && (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  )) {
    errors.email = contactContent.errors.email;
  }
  if (institution.length < 2 || institution.length > 160) {
    errors.institution = contactContent.errors.institution;
  }
  const validCategory = enquiryCategories.find((allowed) => allowed === category);
  if (!validCategory) {
    errors.category = contactContent.errors.category;
  }

  const students = Number(studentCount);
  if (!/^\d+$/.test(studentCount) || !Number.isSafeInteger(students) || students < 1) {
    errors.students = contactContent.errors.students;
  }
  if (!message || message.length > 4000) {
    errors.message = contactContent.errors.message;
  }
  if (estimate.length > 1000) {
    errors.estimate = contactContent.genericError;
  }

  if (Object.keys(errors).length > 0 || !validCategory) return { errors, value: null };

  return {
    errors,
    value: {
      name,
      phone,
      email,
      institution,
      category: validCategory,
      students,
      message,
      estimate,
    },
  };
}

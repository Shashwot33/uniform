import { describe, expect, it } from 'vitest';
import { validateEnquiry } from './enquiry';

const validEnquiry = {
  name: ' Test Person ',
  phone: '+977 9800000000',
  email: 'test@example.com',
  institution: 'Sample School',
  category: 'school',
  students: '25',
  message: 'We need uniforms for the next term.',
  estimate: '',
  website: '',
};

describe('validateEnquiry', () => {
  it('normalizes and accepts a valid enquiry', () => {
    const result = validateEnquiry(validEnquiry);

    expect(result.errors).toEqual({});
    expect(result.value).toMatchObject({
      name: 'Test Person',
      institution: 'Sample School',
      category: 'school',
      students: 25,
    });
  });

  it('reports invalid required fields and category values', () => {
    const result = validateEnquiry({
      ...validEnquiry,
      name: '',
      phone: '123',
      category: 'other',
      students: '0',
      message: '',
    });

    expect(result.value).toBeNull();
    expect(result.errors).toHaveProperty('name');
    expect(result.errors).toHaveProperty('phone');
    expect(result.errors).toHaveProperty('category');
    expect(result.errors).toHaveProperty('students');
    expect(result.errors).toHaveProperty('message');
  });
});

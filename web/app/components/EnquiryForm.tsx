'use client';

import { useEffect, useState, type FormEvent, type ChangeEvent } from 'react';
import { contactContent } from '../../data/contact';
import { isRecord, validateEnquiry, type EnquiryValues } from '../lib/enquiry';

const initialValues: EnquiryValues = {
  name: '',
  phone: '',
  email: '',
  institution: '',
  category: '',
  students: '',
  message: '',
  estimate: '',
  website: '',
};

type FieldErrors = Partial<Record<keyof EnquiryValues, string>>;

function responseErrors(value: unknown): FieldErrors {
  if (!isRecord(value) || !isRecord(value.errors)) return {};
  const errors = value.errors;

  const result: FieldErrors = {};
  const fields: (keyof EnquiryValues)[] = [
    'name',
    'phone',
    'email',
    'institution',
    'category',
    'students',
    'message',
    'estimate',
  ];
  for (const field of fields) {
    const message = errors[field];
    if (typeof message === 'string') result[field] = message;
  }
  return result;
}

export default function EnquiryForm() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const estimate = window.sessionStorage.getItem('estimate');
    if (estimate) setValues((current) => ({ ...current, estimate }));
  }, []);

  const update = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = event.currentTarget;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setFormError('');
  };

  const removeEstimate = () => {
    window.sessionStorage.removeItem('estimate');
    setValues((current) => ({ ...current, estimate: '' }));
    setErrors((current) => ({ ...current, estimate: undefined }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    setSuccess(false);

    const validation = validateEnquiry(values);
    if (Object.keys(validation.errors).length > 0) {
      setErrors(validation.errors);
      setFormError(contactContent.errors.request);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const result: unknown = await response.json();

      if (response.ok && typeof result === 'object' && result !== null && 'ok' in result && result.ok === true) {
        setSuccess(true);
        setValues({ ...initialValues, estimate: '' });
        window.sessionStorage.removeItem('estimate');
        return;
      }

      const serverErrors = responseErrors(result);
      if (Object.keys(serverErrors).length > 0) setErrors(serverErrors);
      if (response.status === 429) {
        setFormError(contactContent.errors.rateLimit);
      } else if (typeof result === 'object' && result !== null && 'message' in result && typeof result.message === 'string') {
        setFormError(result.message);
      } else {
        setFormError(contactContent.genericError);
      }
    } catch (error) {
      if (!(error instanceof TypeError) && !(error instanceof SyntaxError)) throw error;
      setFormError(contactContent.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return <p className="form-success" role="status">{contactContent.success}</p>;
  }

  const describedBy = (field: keyof EnquiryValues) => (
    errors[field] ? `${field}-error` : undefined
  );

  return (
    <form className="enquiry-form" onSubmit={submit} noValidate>
      {values.estimate && (
        <div className="estimate-summary">
          <div>
            <span className="small-label">{contactContent.estimateTitle}</span>
            <p>{values.estimate}</p>
            {errors.estimate && <p className="field-error" id="estimate-error">{errors.estimate}</p>}
          </div>
          <button type="button" className="text-button" onClick={removeEstimate}>
            {contactContent.removeEstimate}
          </button>
        </div>
      )}
      <input type="hidden" name="estimate" value={values.estimate} />
      <div className="honeypot" aria-hidden="true">
        <input
          type="text"
          name="website"
          value={values.website}
          onChange={update}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />
      </div>

      <div className="form-grid">
        <label className="form-field" htmlFor="enquiry-name">
          <span>{contactContent.fields.name.label}</span>
          <input
            id="enquiry-name"
            name="name"
            autoComplete="name"
            placeholder={contactContent.fields.name.placeholder}
            value={values.name}
            onChange={update}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy('name')}
            required
          />
          {errors.name && <span className="field-error" id="name-error">{errors.name}</span>}
        </label>
        <label className="form-field" htmlFor="enquiry-phone">
          <span>{contactContent.fields.phone.label}</span>
          <input
            id="enquiry-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder={contactContent.fields.phone.placeholder}
            value={values.phone}
            onChange={update}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={describedBy('phone')}
            required
          />
          {errors.phone && <span className="field-error" id="phone-error">{errors.phone}</span>}
        </label>
        <label className="form-field" htmlFor="enquiry-email">
          <span>{contactContent.fields.email.label}</span>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder={contactContent.fields.email.placeholder}
            value={values.email}
            onChange={update}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy('email')}
          />
          {errors.email && <span className="field-error" id="email-error">{errors.email}</span>}
        </label>
        <label className="form-field" htmlFor="enquiry-institution">
          <span>{contactContent.fields.institution.label}</span>
          <input
            id="enquiry-institution"
            name="institution"
            placeholder={contactContent.fields.institution.placeholder}
            value={values.institution}
            onChange={update}
            aria-invalid={Boolean(errors.institution)}
            aria-describedby={describedBy('institution')}
            required
          />
          {errors.institution && <span className="field-error" id="institution-error">{errors.institution}</span>}
        </label>
        <label className="form-field" htmlFor="enquiry-category">
          <span>{contactContent.fields.category.label}</span>
          <select
            id="enquiry-category"
            name="category"
            value={values.category}
            onChange={update}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={describedBy('category')}
            required
          >
            <option value="">{contactContent.fields.category.placeholder}</option>
            {contactContent.categories.map((category) => (
              <option value={category.value} key={category.value}>{category.label}</option>
            ))}
          </select>
          {errors.category && <span className="field-error" id="category-error">{errors.category}</span>}
        </label>
        <label className="form-field" htmlFor="enquiry-students">
          <span>{contactContent.fields.students.label}</span>
          <input
            id="enquiry-students"
            name="students"
            type="number"
            min="1"
            step="1"
            placeholder={contactContent.fields.students.placeholder}
            value={values.students}
            onChange={update}
            aria-invalid={Boolean(errors.students)}
            aria-describedby={describedBy('students')}
            required
          />
          {errors.students && <span className="field-error" id="students-error">{errors.students}</span>}
        </label>
        <label className="form-field form-field-wide" htmlFor="enquiry-message">
          <span>{contactContent.fields.message.label}</span>
          <textarea
            id="enquiry-message"
            name="message"
            rows={4}
            placeholder={contactContent.fields.message.placeholder}
            value={values.message}
            onChange={update}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={describedBy('message')}
            required
          />
          {errors.message && <span className="field-error" id="message-error">{errors.message}</span>}
        </label>
      </div>

      {formError && <p className="form-error" role="alert">{formError}</p>}
      <button className="button-line form-submit" type="submit" disabled={submitting}>
        {submitting ? contactContent.submitting : contactContent.submit}
      </button>
    </form>
  );
}

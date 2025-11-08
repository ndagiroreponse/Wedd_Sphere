/**
 * Contact form data interface
 */
export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/**
 * API response interface for contact form submission
 */
export interface ContactApiResponse {
  success?: boolean;
  error?: string;
}
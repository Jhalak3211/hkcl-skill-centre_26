import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Send, Phone } from 'lucide-react';
import { submitEnquiry } from '../services/enquiryService.js';
import { fetchPublishedCourses } from '../services/courseService.js';
import { siteConfig } from '../data/siteConfig.js';
import { WhatsAppIcon } from './SocialIcons.jsx';

const inputClass =
  'mt-1.5 min-h-11 w-full rounded-xl border border-[#252E30]/20 bg-white px-4 text-sm text-[#252E30] placeholder:text-[#526063]/60 transition-all focus:border-[#31869B] focus:outline-none focus:ring-2 focus:ring-[#31869B]/20';

export default function EnquiryForm({
  initialCourse = '',
  source = 'contact-page',
  compact = false,
  onSuccess,
  className = '',
}) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    course: initialCourse,
    message: '',
  });

  const [courseOptions, setCourseOptions] = useState([]);
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [submissionResult, setSubmissionResult] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchPublishedCourses().then((res) => {
      if (!cancelled && Array.isArray(res?.courses)) {
        setCourseOptions(res.courses);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      course: initialCourse || '',
    }));
  }, [initialCourse]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (status === 'error') {
      setStatus('idle');
      setErrorMessage('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'submitting') return;

    setStatus('submitting');
    setErrorMessage('');

    try {
      const res = await submitEnquiry({ ...formData, source });
      setSubmissionResult(res);
      setStatus('success');
      if (onSuccess) onSuccess(res);
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err.message || 'Something went wrong. Please try calling the centre directly.'
      );
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      phone: '',
      email: '',
      course: initialCourse,
      message: '',
    });
    setStatus('idle');
    setErrorMessage('');
    setSubmissionResult(null);
  };

  if (status === 'success' && submissionResult) {
    const { whatsappUrl, enquiry } = submissionResult;
    return (
      <div
        className={`rounded-3xl border border-[#31869B]/30 bg-[#F4E9DF] p-6 text-center sm:p-8 ${className}`}
        role="alert"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#31869B] text-white">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-xl font-semibold text-[#252E30] sm:text-2xl">
          Enquiry Submitted
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#526063]">
          Your enquiry for <strong>{enquiry.course}</strong> has been saved. You can also connect on WhatsApp or call for immediate batch timings.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#236B79] px-6 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#252E30] active:scale-[0.99]"
          >
            <WhatsAppIcon className="h-5 w-5" />
            <span>Chat on WhatsApp</span>
          </a>

          <a
            href={`tel:${siteConfig.contact.phoneE164}`}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#252E30]/20 bg-[#FAF7F3] px-6 py-2.5 text-sm font-semibold text-[#252E30] transition-all duration-200 hover:bg-white"
          >
            <Phone className="h-4 w-4 text-[#236B79]" aria-hidden="true" />
            <span>Call {siteConfig.contact.phoneDisplay}</span>
          </a>
        </div>

        <div className="mt-6 rounded-2xl border border-[#252E30]/12 bg-[#FAF7F3] p-4 text-left text-xs text-[#526063] sm:text-sm">
          <p className="font-semibold text-[#252E30]">Submitted Details:</p>
          <div className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
            <div><span className="text-[#526063]">Name:</span> {enquiry.name}</div>
            <div><span className="text-[#526063]">Phone:</span> {enquiry.phone}</div>
            <div><span className="text-[#526063]">Course:</span> {enquiry.course}</div>
            {enquiry.enquiryId && (
              <div><span className="text-[#526063]">Ref:</span> {enquiry.enquiryId}</div>
            )}
          </div>
          {enquiry.message && (
            <div className="mt-2">
              <span className="text-[#526063]">Query:</span> {enquiry.message}
            </div>
          )}
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-semibold text-[#236B79] underline underline-offset-4 hover:text-[#252E30]"
          >
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-3xl border border-[#252E30]/16 bg-[#FAF7F3] ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
      } ${className}`}
      noValidate
    >
      {!compact && (
        <>
          <h3 className="text-xl font-semibold text-[#252E30]">
            Send an Online Enquiry
          </h3>
          <p className="mt-1 text-sm text-[#526063]">
            Leave your details and we will get back to you with syllabus, fee structure and upcoming batches.
          </p>
        </>
      )}

      {status === 'error' && (
        <div
          className={`${compact ? 'mb-4' : 'mt-4'} rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-sm text-rose-800`}
          role="alert"
        >
          {errorMessage}
        </div>
      )}

      <div className={`${compact ? 'space-y-3.5' : 'mt-6 space-y-4'}`}>
        <div>
          <label htmlFor={`enquiry-name-${source}`} className="block text-sm font-medium text-[#252E30]">
            Full Name <span className="text-rose-600">*</span>
          </label>
          <input
            id={`enquiry-name-${source}`}
            name="name"
            type="text"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Rahul Sharma"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={`enquiry-phone-${source}`} className="block text-sm font-medium text-[#252E30]">
            Phone Number <span className="text-rose-600">*</span>
          </label>
          <input
            id={`enquiry-phone-${source}`}
            name="phone"
            type="tel"
            required
            value={formData.phone}
            onChange={handleChange}
            placeholder="e.g. 98765 43210"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={`enquiry-email-${source}`} className="block text-sm font-medium text-[#252E30]">
            Email Address (Optional)
          </label>
          <input
            id={`enquiry-email-${source}`}
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="e.g. rahul@example.com"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={`enquiry-course-${source}`} className="block text-sm font-medium text-[#252E30]">
            Course of Interest
          </label>
          <select
            id={`enquiry-course-${source}`}
            name="course"
            value={formData.course}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">General Enquiry / Select Course</option>
            {courseOptions.map((c) => (
              <option key={c.slug} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`enquiry-message-${source}`} className="block text-sm font-medium text-[#252E30]">
            Message / Query (Optional)
          </label>
          <textarea
            id={`enquiry-message-${source}`}
            name="message"
            rows={compact ? 2 : 3}
            value={formData.message}
            onChange={handleChange}
            placeholder="Ask about batch timings, fees, or course details..."
            className="mt-1.5 w-full rounded-xl border border-[#252E30]/20 bg-white p-3.5 text-sm text-[#252E30] placeholder:text-[#526063]/60 transition-all focus:border-[#31869B] focus:outline-none focus:ring-2 focus:ring-[#31869B]/20"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#252E30] px-6 py-2.5 text-sm font-semibold text-[#FAF7F3] transition-all duration-200 hover:bg-[#236B79] hover:shadow-md active:scale-[0.99] disabled:opacity-70"
      >
        {status === 'submitting' ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Submitting enquiry...</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Submit Enquiry</span>
          </>
        )}
      </button>
    </form>
  );
}

import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Send, Star } from 'lucide-react';
import { fetchPublishedCourses } from '../services/courseService.js';
import { apiRequest } from '../services/api.js';

const MAX_MESSAGE = 500;

export default function FeedbackForm() {
  const [courseOptions, setCourseOptions] = useState([]);
  const [studentName, setStudentName] = useState('');
  const [course, setCourse] = useState('');
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot field
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');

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

  const activeRating = hoveredRating || rating;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const cleanName = studentName.trim();
    const cleanMsg = message.trim();
    if (!cleanName) {
      setError('Please enter your name.');
      return;
    }
    if (!cleanMsg) {
      setError('Please share a short feedback message.');
      return;
    }
    if (cleanMsg.length > MAX_MESSAGE) {
      setError(`Feedback cannot exceed ${MAX_MESSAGE} characters.`);
      return;
    }

    setSubmitting(true);
    setError('');
    setSubmittedMessage('');
    try {
      const res = await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          studentName: cleanName,
          course: course.trim(),
          rating,
          message: cleanMsg,
          website, // honeypot
        }),
      });
      if (!res?.success) {
        throw new Error(res?.message || 'Unable to submit feedback right now.');
      }
      setSubmittedMessage(
        res.message || 'Thank you for your feedback! It will appear after admin review.'
      );
      setStudentName('');
      setCourse('');
      setRating(5);
      setMessage('');
      setWebsite('');
    } catch (err) {
      setError(err.message || 'Unable to submit feedback right now. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col rounded-[2rem] border border-[#252E30]/14 bg-white p-6 pb-7 sm:p-8 sm:pb-9">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#252E30]">
          Share Your Feedback
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#526063]">
          Trained with us in HS-CIT, HCOC, or Typing Lab? Let future students know about your experience.
        </p>
      </div>

      {submittedMessage ? (
        <div
          role="status"
          className="mt-6 flex flex-1 flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center"
        >
          <CheckCircle2 className="h-10 w-10 text-emerald-600" aria-hidden="true" />
          <p className="mt-3 text-base font-semibold text-emerald-900">Feedback Received</p>
          <p className="mt-1 max-w-sm text-sm text-emerald-800">{submittedMessage}</p>
          <button
            type="button"
            onClick={() => setSubmittedMessage('')}
            className="mt-5 rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            Submit another review
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 flex flex-1 flex-col gap-4" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
            >
              {error}
            </div>
          )}

          {/* Hidden honeypot field for spam protection */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="review-website">Website</label>
            <input
              id="review-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="feedback-name" className="block text-xs font-semibold text-[#252E30]">
                Student Name *
              </label>
              <input
                id="feedback-name"
                type="text"
                required
                maxLength={80}
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. Rohan Verma"
                className="mt-1 min-h-11 w-full rounded-xl border border-[#252E30]/18 bg-[#FAF7F3] px-3.5 text-sm text-[#252E30] focus:border-[#236B79] focus:outline-none focus:ring-2 focus:ring-[#236B79]/20"
              />
            </div>

            <div>
              <label htmlFor="feedback-course" className="block text-xs font-semibold text-[#252E30]">
                Course (optional)
              </label>
              <select
                id="feedback-course"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-[#252E30]/18 bg-[#FAF7F3] px-3 text-sm text-[#252E30] focus:border-[#236B79] focus:outline-none focus:ring-2 focus:ring-[#236B79]/20"
              >
                <option value="">Select a course…</option>
                <option value="Typing Lab">Typing Lab (English / Hindi)</option>
                {courseOptions.map((c) => (
                  <option key={c.slug} value={c.name}>
                    {c.name}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#252E30]">Rating *</span>
            <div
              className="mt-1.5 inline-flex items-center gap-1 rounded-xl border border-[#252E30]/14 bg-[#FAF7F3] px-3 py-2"
              role="radiogroup"
              aria-label="Star rating"
              onMouseLeave={() => setHoveredRating(0)}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={rating === star}
                  aria-label={`${star} star${star === 1 ? '' : 's'}`}
                  onMouseEnter={() => setHoveredRating(star)}
                  onClick={() => setRating(star)}
                  className="rounded p-0.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#236B79]"
                >
                  <Star
                    className={`h-6 w-6 transition-colors ${
                      star <= activeRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-[#252E30]/25'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-semibold tabular-nums text-[#526063]">
                {activeRating} / 5
              </span>
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center justify-between">
              <label htmlFor="feedback-message" className="block text-xs font-semibold text-[#252E30]">
                Your Feedback *
              </label>
              <span
                className={`text-[11px] tabular-nums ${
                  message.length >= MAX_MESSAGE ? 'font-semibold text-rose-700' : 'text-[#526063]'
                }`}
              >
                {message.length} / {MAX_MESSAGE}
              </span>
            </div>
            <textarea
              id="feedback-message"
              required
              rows={4}
              maxLength={MAX_MESSAGE}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError('');
              }}
              placeholder="Tell us what you liked about the lab, faculty, or course…"
              className="mt-1 w-full resize-none rounded-xl border border-[#252E30]/18 bg-[#FAF7F3] p-3.5 text-sm leading-relaxed text-[#252E30] focus:border-[#236B79] focus:outline-none focus:ring-2 focus:ring-[#236B79]/20"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#236B79] px-6 text-sm font-semibold text-[#FAF7F3] transition-colors hover:bg-[#252E30] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Submitting…</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Submit Feedback</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { ArrowRight, Quote, Star } from 'lucide-react';
import Container from './Container.jsx';
import SectionHeading from './SectionHeading.jsx';
import Button from './Button.jsx';
import { ScrollReveal, StaggerReveal, StaggerItem } from './MotionReveal.jsx';
import { apiRequest } from '../services/api.js';

export default function StudentReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiRequest('/reviews/featured')
      .then((res) => {
        if (!cancelled && res?.success && Array.isArray(res.reviews)) {
          setReviews(res.reviews.slice(0, 3));
        }
      })
      .catch(() => {
        // Silently hide section if backend is unavailable or has no featured reviews
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading || reviews.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="student-reviews-heading" className="pt-16 sm:pt-20">
      <Container>
        <div className="editorial-cream-panel rounded-[2rem] p-6 sm:p-10 lg:p-12">
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <SectionHeading
                id="student-reviews-heading"
                title="What Our Students Say"
                intro="Verified feedback selected from learners who trained at HKCL Skill Centre, Sirsa."
              />
              <Button to="/contact#feedback" variant="secondary" className="self-start sm:self-auto">
                <span>Share your feedback</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </ScrollReveal>

          <StaggerReveal
            staggerDelay={0.1}
            className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3"
          >
            {reviews.map((review) => (
              <StaggerItem key={review._id} className="h-full">
                <article className="flex h-full flex-col justify-between rounded-2xl border border-[#252E30]/14 bg-[#FAF7F3] p-6 transition-shadow duration-200 hover:shadow-[var(--glass-shadow-hover)]">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${
                              star <= review.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-[#252E30]/20'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <Quote className="h-4 w-4 text-[#236B79]/35" aria-hidden="true" />
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[#252E30]">
                      &ldquo;{review.message}&rdquo;
                    </p>
                  </div>

                  <div className="mt-6 flex items-end justify-between gap-3 border-t border-[#252E30]/10 pt-4">
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-[#252E30]">
                        {review.studentName}
                      </p>
                      {review.course && (
                        <span className="mt-1 inline-block rounded-full bg-[#E6F0F2] px-2.5 py-0.5 text-[11px] font-medium text-[#236B79]">
                          {review.course}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerReveal>
        </div>
      </Container>
    </section>
  );
}

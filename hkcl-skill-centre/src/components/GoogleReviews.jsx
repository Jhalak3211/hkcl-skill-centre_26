import { ExternalLink, MessageSquare, Star } from 'lucide-react';
import Container from './Container.jsx';
import SectionHeading from './SectionHeading.jsx';
import Button from './Button.jsx';
import { ScrollReveal, StaggerReveal, StaggerItem } from './MotionReveal.jsx';
import { siteConfig } from '../data/siteConfig.js';

export default function GoogleReviews() {
  const reviewsConfig = siteConfig.googleReviews || {
    url: 'https://maps.google.com/?q=HKCL+Skill+Centre+Barnala+Road+Sirsa+Haryana',
  };

  const googleUrl = reviewsConfig.url;

  return (
    <section aria-labelledby="reviews-heading" className="pt-16 sm:pt-20">
      <Container>
        <div className="editorial-cream-panel rounded-[2rem] p-6 sm:p-10 lg:p-12">
          <ScrollReveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <SectionHeading
                id="reviews-heading"
                eyebrow="Verified Feedback"
                title="Student Reviews on Google"
                intro="Read authentic feedback from students who have completed HS-CIT, HCOC and typing courses at our centre."
              />
              <Button
                href={googleUrl}
                external={true}
                variant="secondary"
                className="self-start sm:self-auto"
              >
                <span>Read on Google</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.12}>
            <div className="mt-8 rounded-3xl border border-[#252E30]/14 bg-[#FAF7F3] p-6 sm:p-8 lg:p-10">
              <StaggerReveal staggerDelay={0.14} className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-12">
                {/* Left Column: Google Identity & CTA */}
                <StaggerItem>
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#252E30]/12 bg-white">
                      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#252E30] sm:text-2xl">
                        Google Reviews
                      </h3>
                      <p className="text-sm text-[#526063]">
                        Barnala Road, Sirsa
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2.5">
                    <div className="flex gap-1" aria-label="5 out of 5 stars">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className="h-5 w-5 fill-[#C2A292] text-[#C2A292]"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-[#252E30]">
                      Verified Google Listing
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#526063] sm:text-base">
                    All reviews and ratings are hosted on our official Google Maps profile. We do not
                    publish mock or fabricated reviews — click below to view genuine student reviews directly
                    on Google.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button href={googleUrl} external={true} variant="primary" size="lg">
                      <span>Read All Reviews on Google</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button href={googleUrl} external={true} variant="secondary" size="lg">
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      <span>Write a Review</span>
                    </Button>
                  </div>
                </StaggerItem>

                {/* Right Column: Transparency Card */}
                <StaggerItem className="rounded-2xl border border-[#252E30]/14 bg-[#F4E9DF]/65 p-6">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF7F3] text-[#236B79] ring-1 ring-[#252E30]/12">
                      <Star className="h-5 w-5 fill-[#D1B8AB] text-[#236B79]" aria-hidden="true" />
                    </span>
                    <div>
                      <h4 className="font-semibold text-[#252E30]">
                        Transparent Student Feedback
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#526063] sm:text-sm">
                        We believe in authentic public reviews. When you visit our Google listing, you can
                        read unfiltered experiences from learners who trained with us.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-[#252E30]/10 pt-4">
                    <dl className="grid grid-cols-2 gap-4 text-center">
                      <div className="rounded-xl border border-[#252E30]/10 bg-[#FAF7F3] p-3">
                        <dt className="text-xs text-[#526063]">Course Verification</dt>
                        <dd className="mt-0.5 font-display text-base font-semibold text-[#236B79]">
                          HKCL &amp; HSBTE
                        </dd>
                      </div>
                      <div className="rounded-xl border border-[#252E30]/10 bg-[#FAF7F3] p-3">
                        <dt className="text-xs text-[#526063]">Review Platform</dt>
                        <dd className="mt-0.5 font-display text-base font-semibold text-[#236B79]">
                          Google Maps
                        </dd>
                      </div>
                    </dl>
                  </div>
                </StaggerItem>
              </StaggerReveal>
            </div>
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}

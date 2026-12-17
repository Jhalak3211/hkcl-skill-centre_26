import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MessageCircle, Phone } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import Container from '../components/Container.jsx';
import Button from '../components/Button.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import ContactMethods from '../components/ContactMethods.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { ContactMobileIllustration } from '../components/EditorialIllustrations.jsx';
import { ScrollReveal, OverlapSection } from '../components/MotionReveal.jsx';
import { siteConfig } from '../data/siteConfig.js';
import { getTelHref, getWhatsAppHref } from '../utils/contact.js';

export default function Contact() {
  const tel = getTelHref();
  const whatsapp = getWhatsAppHref('Hi! I would like to enquire about courses and upcoming batches.');

  return (
    <>
      <Seo
        title="Contact"
        path="/contact"
        description={`Contact ${siteConfig.name} in ${siteConfig.locationName}: phone, WhatsApp, email, address and opening hours.`}
      />

      {/* Welcoming Asymmetrical Hero */}
      <section className="on-dark hero-teal-peach">
        <Container className="pt-12 pb-20 sm:pt-16 sm:pb-24">
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            <div>
              <SectionHeading
                as="h1"
                size="lg"
                onDark
                eyebrow="Admissions & Support"
                title="Contact the centre"
                intro="Call, send a WhatsApp message, or submit an online enquiry for details about courses, fees, and upcoming batch timings."
              />

              <div className="mt-6 flex flex-wrap gap-3">
                {tel && (
                  <Button href={tel} variant="primary" size="md">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Call {siteConfig.contact.phoneDisplay}</span>
                  </Button>
                )}
                {whatsapp && (
                  <Button href={whatsapp} variant="onDark" size="md">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>WhatsApp Chat</span>
                  </Button>
                )}
              </div>
            </div>

            <div className="hidden rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-xs lg:flex lg:items-center lg:gap-5">
              <ContactMobileIllustration className="h-32 w-auto shrink-0" />
              <div className="text-sm leading-relaxed text-[#F4E9DF]/95">
                <p className="font-semibold text-[#FAF7F3]">Visit us in Sirsa</p>
                <p className="mt-1">
                  1st Floor, Opposite Lenskart, Back Side of Canara Bank, Barnala Road.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <OverlapSection surface="light">
        <Container className="pt-10 pb-14 sm:pt-14 sm:pb-16">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
            {/* Left Column: Direct Contact Info & Online Enquiry Form */}
            <div className="space-y-8">
              <section aria-labelledby="details-title">
                <ScrollReveal>
                  <h2 id="details-title" className="mb-4 text-xl font-semibold text-[#252E30]">
                    Get in Touch Directly
                  </h2>
                </ScrollReveal>
                <ContactMethods />
              </section>

              <ScrollReveal delay={0.12}>
                <EnquiryForm />
              </ScrollReveal>
            </div>

            {/* Right Column: Tips & Student Portal */}
            <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
              <ScrollReveal delay={0.1}>
                <section
                  aria-labelledby="tips-title"
                  className="editorial-cream-panel rounded-3xl p-6 sm:p-7"
                >
                  <h2 id="tips-title" className="text-xl font-semibold text-[#252E30]">
                    When you get in touch
                  </h2>
                  <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#526063] sm:text-base">
                    <li className="flex items-start gap-2.5">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#31869B]" aria-hidden="true" />
                      <span>Mention the specific course or skill programme you are interested in.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#31869B]" aria-hidden="true" />
                      <span>Ask about upcoming batch commencement, class timings, and online or offline options.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#31869B]" aria-hidden="true" />
                      <span>Confirm current fees, instalment options, and eligibility criteria before enrolment.</span>
                    </li>
                  </ul>
                </section>
              </ScrollReveal>

              <ScrollReveal delay={0.2}>
                <section
                  aria-labelledby="portal-title"
                  className="group rounded-3xl border border-[#252E30]/15 bg-[#FAF7F3] p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#252E30]/35 hover:shadow-md sm:p-7"
                >
                  <h2 id="portal-title" className="text-xl font-semibold text-[#252E30]">
                    Already a student?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#526063]">
                    Check learner portal updates and find assistance for current batches, study materials, and certificates.
                  </p>
                  <Link
                    to="/student-login"
                    className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-[#236B79] underline underline-offset-4 hover:text-[#252E30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
                  >
                    <span>Student Portal &amp; Login Information</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </section>
              </ScrollReveal>
            </div>
          </div>

          {/* Closing CTA */}
          <ScrollReveal className="band-teal-peach mt-14 rounded-[2.25rem] p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col justify-between gap-4 rounded-[1.75rem] border border-[#252E30]/15 bg-[#FAF7F3] p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#31869B]">
                  Course Directory
                </p>
                <h2 className="mt-1 text-xl font-semibold text-[#252E30]">
                  Not sure which programme fits best?
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[#526063]">
                  Compare HS-CIT, career-oriented HCOC tracks, and typing training before you visit.
                </p>
              </div>
              <Button to="/courses" variant="primary" size="lg" className="shrink-0">
                <span>Browse courses</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </ScrollReveal>
        </Container>
      </OverlapSection>
    </>
  );
}

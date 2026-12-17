import { ArrowRight } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import Container from '../components/Container.jsx';
import Button from '../components/Button.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Gallery from '../components/Gallery.jsx';
import { OverlapSection, ScrollReveal } from '../components/MotionReveal.jsx';
import { useEnquiryModal } from '../context/EnquiryContext.jsx';
import { siteConfig } from '../data/siteConfig.js';

export default function GalleryPage() {
  const { openEnquiry } = useEnquiryModal();

  return (
    <>
      <Seo
        title="Gallery"
        path="/gallery"
        description={`Explore photographs of classrooms, computer laboratories and facilities at ${siteConfig.name}, Sirsa.`}
      />

      <section className="on-dark hero-teal-peach">
        <Container className="pt-12 pb-20 sm:pt-16 sm:pb-24">
          <SectionHeading
            as="h1"
            size="lg"
            onDark
            eyebrow="Photo Tour"
            title="Inside the Skill Centre"
            intro="Classrooms, practical computer labs, counselling desk and learning spaces on Barnala Road, Sirsa."
          />
        </Container>
      </section>

      <OverlapSection surface="light" className="pb-16 sm:pb-20">
        <Gallery />

        <Container className="pt-12 sm:pt-14">
          <ScrollReveal className="editorial-cream-panel flex flex-col justify-between gap-4 rounded-[2rem] p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-lg font-semibold text-[#252E30] sm:text-xl">
                Want to visit our computer labs?
              </h2>
              <p className="mt-1 text-sm text-[#526063]">
                Book a counselling visit or ask about upcoming classroom batches.
              </p>
            </div>
            <Button
              onClick={() => openEnquiry({ source: 'gallery-page' })}
              variant="primary"
              className="shrink-0"
            >
              <span>Enquire Now</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </ScrollReveal>
        </Container>
      </OverlapSection>
    </>
  );
}

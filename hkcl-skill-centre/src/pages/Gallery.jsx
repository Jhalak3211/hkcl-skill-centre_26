import Seo from '../components/Seo.jsx';
import Container from '../components/Container.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Gallery from '../components/Gallery.jsx';
import { OverlapSection } from '../components/MotionReveal.jsx';
import { siteConfig } from '../data/siteConfig.js';

export default function GalleryPage() {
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

      <OverlapSection surface="light" className="pb-16 sm:pb-24">
        <Gallery />
      </OverlapSection>
    </>
  );
}

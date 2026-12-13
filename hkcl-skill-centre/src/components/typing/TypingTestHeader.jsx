import { Keyboard } from 'lucide-react';
import Container from '../Container.jsx';
import SectionHeading from '../SectionHeading.jsx';

export default function TypingTestHeader() {
  return (
    <section className="border-b border-brand-100/80 bg-white/75 backdrop-blur-md">
      <Container className="py-10 sm:py-14">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-brand-800 uppercase">
          <Keyboard className="h-4 w-4 text-brand-600" aria-hidden="true" />
          Practical Typing Assessment
        </div>

        <SectionHeading
          as="h1"
          size="lg"
          className="mt-4"
          title="HKCL Typing Speed Test"
          intro="Measure your typing speed in Words Per Minute (WPM) and accuracy in real time. Choose a test duration below and begin typing—the countdown starts automatically on your first keystroke."
        />
      </Container>
    </section>
  );
}

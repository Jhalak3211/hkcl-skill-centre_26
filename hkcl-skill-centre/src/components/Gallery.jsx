import { useEffect, useState, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { ScrollReveal, StaggerReveal, StaggerItem } from './MotionReveal.jsx';
import SectionHeading from './SectionHeading.jsx';
import Container from './Container.jsx';
import { apiRequest } from '../services/api.js';
import { galleryImages, gallerySectionMeta } from '../data/gallery.js';

const GALLERY_TABS = [
  'All',
  'Computer Lab',
  'Classroom Sessions',
  'Student Milestones',
];

const STATIC_CATEGORY_MAP = {
  'lab-1': 'Computer Lab',
  'student-lab': 'Computer Lab',
  'reception-1': 'Classroom Sessions',
  'reception-2': 'Classroom Sessions',
  'campus-technology': 'Classroom Sessions',
  'staff-students': 'Student Milestones',
};

const normalizedStaticItems = galleryImages.map((img) => ({
  ...img,
  category: img.category || STATIC_CATEGORY_MAP[img.id] || 'Computer Lab',
}));

export default function Gallery() {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [dbItems, setDbItems] = useState([]);

  useEffect(() => {
    let cancelled = false;
    apiRequest('/gallery')
      .then((res) => {
        if (cancelled) return;
        if (res?.success && Array.isArray(res.items) && res.items.length > 0) {
          setDbItems(
            res.items.map((item) => ({
              id: item._id,
              src: item.imageUrl,
              title: item.title,
              alt: item.alt || item.title,
              caption: item.caption || '',
              category: item.category || 'Computer Lab',
            }))
          );
        }
      })
      .catch(() => {
        // Gracefully fall back to built-in static images when API is unavailable
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Prefer DB items when available; otherwise fall back to built-in static photos
  const allItems = dbItems.length > 0 ? dbItems : normalizedStaticItems;
  const items = useMemo(
    () =>
      activeCategory === 'All'
        ? allItems
        : allItems.filter((item) => item.category === activeCategory),
    [allItems, activeCategory]
  );

  const isOpen = selectedIndex !== null && selectedIndex < items.length;

  const handleOpen = (idx) => {
    setSelectedIndex(idx);
  };

  const handleClose = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const handleNext = useCallback(() => {
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev + 1) % items.length);
  }, [selectedIndex, items.length]);

  const handlePrev = useCallback(() => {
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [selectedIndex, items.length]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, handleClose, handleNext, handlePrev]);

  const activeItem = isOpen ? items[selectedIndex] : null;

  return (
    <section aria-labelledby="gallery-title" className="pt-12 sm:pt-16">
      <Container>
        <ScrollReveal>
          <SectionHeading
            id="gallery-title"
            title={gallerySectionMeta.title}
            intro={gallerySectionMeta.subtitle}
          />
          <div role="tablist" aria-label="Gallery categories" className="mt-6 flex flex-wrap items-center gap-2">
            {GALLERY_TABS.map((tab) => {
              const active = activeCategory === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveCategory(tab);
                    setSelectedIndex(null);
                  }}
                  className={`min-h-9 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] sm:text-sm ${
                    active
                      ? 'bg-[#236B79] text-[#FAF7F3]'
                      : 'border border-[#252E30]/15 bg-[#FAF7F3] text-[#252E30] hover:bg-[#F4E9DF]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {items.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-[#252E30]/20 bg-[#FAF7F3] p-10 text-center text-sm text-[#526063]">
            No photos published in this category yet.
          </div>
        ) : (
        <StaggerReveal
          key={activeCategory}
          staggerDelay={0.08}
          className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          as="ul"
        >
          {items.map((item, idx) => (
              <StaggerItem
                key={item.id || item.src || idx}
                as="li"
              >
                <button
                  type="button"
                  onClick={() => handleOpen(idx)}
                  aria-label={`View photo in lightbox: ${item.title || item.alt}`}
                  className="group relative block h-full w-full overflow-hidden rounded-3xl border border-[#252E30]/16 bg-[#FAF7F3] text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#252E30]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4E9DF]">
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading={idx < 2 ? 'eager' : 'lazy'}
                      className="h-full w-full object-cover object-center transition-transform duration-500 will-change-transform group-hover:scale-105"
                      onError={(e) => {
                        if (item.fallbackSrc && e.currentTarget.src !== item.fallbackSrc) {
                          e.currentTarget.src = item.fallbackSrc;
                        } else {
                          e.currentTarget.style.display = 'none';
                        }
                      }}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#252E30]/75 via-[#252E30]/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                    <div className="pointer-events-none absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7F3]/95 text-[#252E30] opacity-0 shadow-sm transition-all duration-300 group-hover:scale-105 group-hover:opacity-100">
                      <ZoomIn className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 px-5 py-4">
                    <h3 className="font-display text-base font-semibold text-[#252E30] transition-colors group-hover:text-[#236B79]">
                      {item.title}
                    </h3>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#526063] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#236B79]"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </StaggerItem>
          ))}
        </StaggerReveal>
        )}
      </Container>

      <AnimatePresence>
        {isOpen && activeItem && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Photo viewer: ${activeItem.title || activeItem.alt}`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={handleClose}
              className="absolute inset-0 bg-[#252E30]/85 backdrop-blur-xl"
              aria-hidden="true"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#252E30]/95 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#FAF7F3] sm:text-lg">
                    {activeItem.title}
                  </h3>
                  <p className="text-xs text-[#F4E9DF]/70">
                    Image {selectedIndex + 1} of {items.length}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close photo viewer (Press Escape)"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[#FAF7F3] transition-all hover:bg-white/20 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-black/50 sm:aspect-[16/9]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeItem.id || activeItem.src}
                    src={activeItem.src}
                    alt={activeItem.alt}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="max-h-[65vh] w-full object-contain"
                    onError={(e) => {
                      if (activeItem.fallbackSrc && e.currentTarget.src !== activeItem.fallbackSrc) {
                        e.currentTarget.src = activeItem.fallbackSrc;
                      } else {
                        e.currentTarget.style.display = 'none';
                      }
                    }}
                  />
                </AnimatePresence>

                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous photo (Left arrow)"
                  className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#252E30]/85 text-[#FAF7F3] shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:bg-[#31869B] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF]"
                >
                  <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next photo (Right arrow)"
                  className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#252E30]/85 text-[#FAF7F3] shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:bg-[#31869B] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF]"
                >
                  <ChevronRight className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>

              {activeItem.caption && (
                <div className="border-t border-white/10 bg-[#1B2224] px-6 py-3.5">
                  <p className="text-sm text-[#F4E9DF]/85">{activeItem.caption}</p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}

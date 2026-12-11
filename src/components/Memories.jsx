import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Camera, X } from 'lucide-react';
import { MEMORIES } from '../data';

gsap.registerPlugin(ScrollTrigger);

/**
 * Scene 6 Polaroid & scrapbook memory gallery revealed gradually on scroll.
 */
export function Memories({ reducedMotion = false }) {
  const sectionRef = useRef(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.polaroid-card');
      gsap.set(cards, { opacity: 0, y: 48, scale: 0.94 });

      ScrollTrigger.batch(cards, {
        start: 'top 86%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.85,
            stagger: 0.26,
            ease: 'power3.out',
            overwrite: true,
          }),
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="memories"
      className="memories-section"
      aria-label="Birthday Memories Gallery"
    >
      <div className="memories-header">
        <span className="section-kicker">
          <Camera size={15} />
          <span>Friendship Scrapbook</span>
        </span>
        <h2 className="section-title">Moments Shared With Your Favorite People</h2>
        <p className="section-subtitle">
          Every inside joke, spontaneous hangout, and unforgettable smile you share with your friends.
        </p>
      </div>

      <div className="polaroid-grid">
        {MEMORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            className="polaroid-card"
            style={{ '--tilt': `${item.tilt}deg` }}
            onClick={() => setSelectedPhoto(item)}
            aria-label={`View memory: ${item.label}`}
          >
            <span className="polaroid-tape" aria-hidden="true" />
            <div className="polaroid-photo-wrap">
              <img
                src={item.image}
                alt={item.label}
                loading="lazy"
                className="polaroid-photo"
              />
            </div>
          </button>
        ))}
      </div>

      {selectedPhoto && (
        <div
          className="memory-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.label}
          onClick={() => setSelectedPhoto(null)}
        >
          <div className="memory-lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close photo"
            >
              <X size={20} />
            </button>
            <img src={selectedPhoto.image} alt={selectedPhoto.label} className="lightbox-img" />
          </div>
        </div>
      )}
    </section>
  );
}

export default Memories;


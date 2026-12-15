// src/Components/Common/SectionWrapper.jsx
import { LABEL } from "./tones";

/**
 * A landing-page section: hairline on top, left-aligned header (numbered eyebrow,
 * display title, optional lead paragraph on the right), then the section body.
 */
export default function SectionWrapper({ id, index, eyebrow, title, lead, children, className = "" }) {
  return (
    <section id={id} className={`relative border-t border-white/10 text-white ${className}`}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-16 sm:pb-20">
        {title && (
          <header className="grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-5 mb-10 sm:mb-12">
            <div className="md:col-span-7">
              {eyebrow && (
                <p className={`${LABEL} mb-4`}>
                  {index && <span className="text-brand-400">{index}</span>}
                  {index && <span aria-hidden="true"> / </span>}
                  {eyebrow}
                </p>
              )}
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.05]">
                {title}
              </h2>
            </div>
            {lead && (
              <p className="md:col-span-5 md:pt-9 text-white/65 text-base sm:text-lg leading-relaxed">{lead}</p>
            )}
          </header>
        )}

        {children}
      </div>
    </section>
  );
}

import { ArrowRight } from "lucide-react";
import SectionWrapper from "../Common/SectionWrapper";
import { BTN_PRIMARY, INPUT } from "../Common/tones";

const FIELD_LABEL = "block text-sm font-medium text-white/80 mb-2";

export default function Contact() {
  return (
    <SectionWrapper id="contact" index="07" eyebrow="Contact" title="Talk to us">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-10">
        <p className="lg:col-span-5 text-lg text-white/70 leading-relaxed">
          Have a question or want to partner with us? Reach out and let’s discuss your
          cybersecurity needs.
        </p>

        <form className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="contact-name" className={FIELD_LABEL}>
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                className={`${INPUT} px-4 py-3`}
              />
            </div>
            <div>
              <label htmlFor="contact-email" className={FIELD_LABEL}>
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                className={`${INPUT} px-4 py-3`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="contact-message" className={FIELD_LABEL}>
              Message
            </label>
            <textarea
              id="contact-message"
              rows="5"
              placeholder="What would you like to protect?"
              className={`${INPUT} px-4 py-3 resize-none`}
            ></textarea>
          </div>
          <button type="submit" className={BTN_PRIMARY}>
            Send message
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </SectionWrapper>
  );
}

import { useState } from 'react';
import { Check, X } from 'lucide-react';

export function InquiryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [sent, setSent] = useState(false);
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="inquiry-modal">
        <button className="modal-close" onClick={onClose} aria-label="Close"><X size={20}/></button>
        {sent ? (
          <div className="success"><Check size={28}/><p>BRIEF RECEIVED</p><h2>We’ll shape the next step.</h2><button onClick={onClose}>Return to showcase</button></div>
        ) : (
          <>
            <p className="eyebrow">BULK SCHOOL ENQUIRY</p>
            <h2>Tell us about<br/>your programme.</h2>
            <form onSubmit={(event) => { event.preventDefault(); setSent(true); }}>
              <label>Institution name<input required placeholder="St. Xavier's School"/></label>
              <label>Work email<input required type="email" placeholder="uniforms@school.edu.np"/></label>
              <label>Approx. quantity<select defaultValue="250–499"><option>25–149</option><option>150–299</option><option>250–499</option><option>500+</option></select></label>
              <button className="quote-button" type="submit">Send programme brief</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

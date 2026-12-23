import type { Metadata } from 'next';
import { bookDemoAction } from '@/app/actions/public';
import PublicForm from '@/components/PublicForm';

export const metadata: Metadata = { title: 'Book a demo', description: 'Twenty minutes on a call, with a sample clinic to look around.', alternates: { canonical: '/demo' } };

export default function BookDemo() {
  return (
    <section className="s-sec" style={{ paddingTop: 64 }}>
      <div className="s-wrap s-split" style={{ marginTop: 0, alignItems: 'start' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(34px, 4.8vw, 50px)' }}>Book a demo</h1>
          <p className="s-sub">Leave your number and we’ll message you on WhatsApp to find a time.</p>
          <ul className="s-list" style={{ marginTop: 30 }}>
            <li><strong>Twenty minutes, on a call</strong><span>We’ll open a sample clinic and go through a normal day.</span></li>
            <li><strong>Then it’s yours to try</strong><span>You get a link to the same sample clinic, to press every button yourself.</span></li>
            <li><strong>No card, no pressure</strong><span>If it isn’t right for your clinic, we’ll say so.</span></li>
          </ul>
        </div>
        <div className="s-form">
          <PublicForm
            action={bookDemoAction}
            submit="Ask for a demo"
            busy="Sending…"
            trap="website"
            done={<><h2 style={{ fontSize: 26 }}>Thank you. We’ve got it.</h2><p>We’ll message you on WhatsApp soon.</p></>}
            fields={[
              { name: 'fullName', label: 'Your name', autoComplete: 'name' },
              { name: 'clinicName', label: 'Clinic’s name', autoComplete: 'organization' },
              { name: 'city', label: 'City', autoComplete: 'address-level2' },
              { name: 'phone', label: 'Mobile number', type: 'tel', autoComplete: 'tel' },
              { name: 'chairs', label: 'How big is the clinic? (optional)', type: 'select', options: ['1', '2 to 4', '5 or more', 'More than one branch'], hint: 'Number of dental chairs' },
              { name: 'note', label: 'Anything we should know? (optional)', type: 'textarea' },
              { name: 'agreed', label: 'Contact me', type: 'check', children: <>You may contact me about Chairside. We use this only for that. <a className="s-text" href="/privacy">Privacy notice</a></> },
            ]}
          />
        </div>
      </div>
    </section>
  );
}

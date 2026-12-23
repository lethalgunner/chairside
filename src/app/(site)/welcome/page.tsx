import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SITE } from '@/content/site';
import Calculator from './Calculator';
import TryABill from './TryABill';

export const metadata: Metadata = { title: { absolute: 'Chairside: the front desk and the books of a dental clinic, together' }, alternates: { canonical: '/welcome' } };
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

function Shot({ name, w, h, alt, first }: { name: string; w: number; h: number; alt: string; first?: boolean }) {
  return <Image className="s-shot" src={`/site/${name}.webp`} width={w} height={h} alt={alt} priority={first} unoptimized />;
}

export default function Home() {
  return (
    <>
      <section className="s-hero">
        <div className="s-wrap">
          <h1><span>Every patient seen. </span><span>Every rupee accounted for.</span></h1>
          <p className="s-lead">Chairside runs a dental clinic’s front desk and its books together. What the doctor does gets billed, what’s billed gets collected, and the cash drawer matches when you lock up.</p>
          <div className="s-cta"><Link className="s-btn" href="/demo">Book a demo</Link><a className="s-text" href="#day">See a day in the clinic</a></div>
          <p className="s-note">Early access for clinics in India. {inr(SITE.pricePerBranchYear)} a year for a branch, with every doctor and staff member included.</p>
          <div className="s-stage"><Shot first name="today" w={2360} h={1520} alt="The Today screen for a made-up clinic with two branches: ₹79,550 billed, ₹70,500 collected and ₹3,870 done but not billed." /></div>
        </div>
      </section>

      <section className="s-sec">
        <div className="s-wrap">
          <h2>Clinics don’t lose money in one big hole</h2>
          <p className="s-sub">It goes a little at a time, on busy days, and nobody notices until the month is over.</p>
          <div className="s-split">
            <ul className="s-list">
              <li><strong>Done, but never billed</strong><span>The X-ray, the second filling, the patient who left while the desk was on the phone. Chairside keeps a list until each one is billed or explained.</span></li>
              <li><strong>Billed, but never collected</strong><span>“I’ll pay next time.” You see who owes what and for how long, with a polite reminder ready to send.</span></li>
              <li><strong>Collected, but it doesn’t tally</strong><span>The drawer is ₹500 short and everyone has gone home. Closing the day takes a count, and a difference needs a reason.</span></li>
            </ul>
            <Shot name="unbilled" w={1940} h={940} alt="The Done, not billed list: four treatments worth ₹3,370, each with the patient, the doctor and a Bill button." />
          </div>
        </div>
      </section>

      <section className="s-sec tint" id="day">
        <div className="s-wrap">
          <h2>A day in the clinic</h2>
          <div className="s-day">
            <article className="s-hour"><time>9:50 am</time><div><h3>The waiting room fills up</h3><p>Each patient gets a token. The desk sees who’s waiting, who’s in the chair and how long it has been. Anyone who leaves without a bill is flagged at the top.</p><Shot name="queue" w={1940} h={1000} alt="The waiting room: two patients waiting, one in the chair, and a note that one patient was seen but not billed." /></div></article>
            <article className="s-hour"><time>11:00 am</time><div><h3>The doctor plans it once</h3><p>A root canal, a post and a crown, over three sittings, at a price the patient has agreed. As each sitting is ticked off, the desk knows what to bill.</p><Shot name="plan" w={1940} h={1120} alt="A treatment plan for a root canal and crown over three sittings, with the first one billed and two still to do." /></div></article>
            <article className="s-hour"><time>11:40 am</time><div><h3>One bill, however mixed</h3><p>Most treatment has no GST, and some items may. Chairside puts everything on one bill and keeps the GST for each line separate, at the rates your CA confirms.</p><TryABill /></div></article>
            <article className="s-hour"><time>4:00 pm</time><div><h3>Reminders are ready to go</h3><p>Tomorrow’s visits, missed appointments, cleanings that are due. You set the rules. The desk taps <em>Send</em>, and it goes from your clinic’s own WhatsApp. Treatments are never named in a message.</p><Shot name="messages" w={1940} h={1280} alt="Today’s messages: seven ready to send on WhatsApp, each with a Send button." /></div></article>
            <article className="s-hour"><time>8:45 pm</time><div><h3>The day closes properly</h3><p>Count the notes, and Chairside compares them with what should be there. Then the day is locked, and one tap sends the owner a summary on WhatsApp.</p><Shot name="day-close" w={1940} h={1380} alt="Day close: cash, UPI and card collected, what should be in the drawer, and boxes to count the notes." /></div></article>
          </div>
        </div>
      </section>

      <section className="s-sec">
        <div className="s-wrap s-split flip" style={{ marginTop: 0 }}>
          <div>
            <h2>The owner doesn’t have to be there</h2>
            <p className="s-sub">Every branch, on your phone, as it happens. Nothing to install. Your accountant gets a login that shows reports and nothing else.</p>
            <p style={{ marginTop: 26 }}><Link className="s-text" href="/features">See everything it does</Link></p>
          </div>
          <div className="s-phone"><Image src="/site/phone.webp" width={780} height={1600} alt="The same Today screen on a phone, with the figures for each branch." unoptimized /></div>
        </div>
      </section>

      <section className="s-sec pine">
        <div className="s-wrap">
          <h2>What does it cost you today?</h2>
          <p className="s-sub">Move these to match your clinic. The numbers are yours; we only multiply them.</p>
          <Calculator />
        </div>
      </section>

      <section className="s-sec">
        <div className="s-wrap">
          <h2>Moving over, without holding your breath</h2>
          <ol className="s-steps">
            <li><strong>We set it up</strong><span>Tell us your clinic’s name and city. We send you a link, you choose a password, and it’s yours.</span></li>
            <li><strong>You bring your list</strong><span>Paste your prices from Excel. Bring patients and coming appointments from a file.</span></li>
            <li><strong>Run both for a while</strong><span>Keep your current software going. Each evening Chairside compares the two totals.</span></li>
            <li><strong>Switch when it matches</strong><span>And when your CA is happy with the bills. If it isn’t for you, take all your data and go.</span></li>
          </ol>
        </div>
      </section>

      <section className="s-sec tint">
        <div className="s-wrap">
          <h2>Fair questions</h2>
          <div className="s-faq">
            <details><summary>Can I give patients Chairside bills from the first day?</summary><p>Not yet. During early access, Chairside runs beside your current software and its bills are marked as test bills. We move a clinic to real bills only after its own CA has checked them.</p></details>
            <details><summary>Does it work on the computer we already have?</summary><p>Yes. It runs in the browser on any computer, tablet or phone. It needs the internet.</p></details>
            <details><summary>Do you take a cut of UPI payments?</summary><p>No. The code on the bill uses your own UPI ID, so the money goes straight to your bank account. We never touch it.</p></details>
            <details><summary>Who can see my patients?</summary><p>Only the people you invite, and only the parts their role needs. <Link className="s-text" href="/security">How we look after your data</Link>.</p></details>
            <details><summary>What can’t it do yet?</summary><p>Tooth charts, X-rays, lab orders and refunds, among others. <Link className="s-text" href="/features#not-yet">Here’s the full list</Link>, so you can decide with your eyes open.</p></details>
          </div>
        </div>
      </section>

      <section className="s-sec s-last">
        <div className="s-wrap">
          <h2>See it with a clinic like yours</h2>
          <p className="s-sub" style={{ marginInline: 'auto' }}>Twenty minutes on a call, using a sample clinic with real-looking days in it.</p>
          <div className="s-cta"><Link className="s-btn dark" href="/demo">Book a demo</Link><Link className="s-text" href="/pricing">See the price</Link></div>
        </div>
      </section>
    </>
  );
}

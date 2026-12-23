import LegalPage, { Section, Contact } from '../components/LegalPage'
import { SITE } from '../config/site'

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy">
      <Section title="What we collect">
        <ul className="list-disc pl-5 space-y-1">
          <li>Account details: your name, email, password (stored only in scrambled form) and state.</li>
          <li>Your requests: the company, the draft text, and the date you told us you sent it.</li>
          <li>A record that you accepted the terms and confirmed you are 18 or older.</li>
          <li>Standard server logs kept by our hosting providers, which can include your IP address and browser details.</li>
        </ul>
        <p>We do not currently collect photos, selfies or face data.</p>
      </Section>
      <Section title="Why we use it">
        <p>To run your account, write your drafts, track dates, keep the service secure and meet legal duties. We do not sell your personal information, share it for targeted advertising, or use it to profile you.</p>
      </Section>
      <Section title="Who receives it">
        <p>Railway hosts our server and database. Netlify hosts our website. A company gets your request only when you send it from your own email. We may also disclose data where the law requires it.</p>
        <p>An earlier version emailed requests for users through our email provider, Resend.</p>
      </Section>
      <Section title="Saved in your browser">
        <p>We keep a sign-in token in your browser. Requests you track on the State Rights page are saved only on your device. We use no advertising or analytics cookies and do not track you across other sites, so Do Not Track signals do not change how the site works.</p>
      </Section>
      <Section title="Face data from the earlier scanning feature: retention schedule">
        <p>Face scanning is switched off. If you used it, we may still hold an encrypted face template (biometric data), your consent record and your scan results, which can include links to pages and images about other people. We did not keep your raw photo. We do not use any of this now.</p>
        <p>We permanently delete the face template and scan results when you delete them on the My Data page or ask us to, and no later than {SITE.retentionMonths} months after your last sign-in. We do not sell, lease, trade or profit from face data, and disclose it only where the law requires.</p>
      </Section>
      <Section title="How long we keep other data">
        <p>Until you delete your account or ask us to delete it, unless the law requires us to keep something longer. Copies in backups or logs can last for a limited time after that.</p>
      </Section>
      <Section title="Your choices and rights">
        <p>Wherever you live, you can ask to see, correct or delete your information. Delete your account on the My Data page, or email <Contact />. We may ask you to confirm the request from your account email. We aim to answer within 45 days. If we say no, you can reply to appeal. We will not treat you differently for asking.</p>
      </Section>
      <Section title="Security">
        <p>We use reasonable measures, including encrypted connections and encrypted face templates. No system is completely secure. If a security incident affects your data, we will notify you as the law requires.</p>
      </Section>
      <Section title="Children">
        <p>FaceRights is for adults. If you think someone under 18 has an account, tell us and we will delete it.</p>
      </Section>
      <Section title="Changes and contact">
        <p>We will post changes here with a new effective date, and ask you to accept again if the terms change in an important way. Questions: <Contact />.</p>
      </Section>
    </LegalPage>
  )
}

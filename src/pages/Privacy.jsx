import LegalPage, { Section, Contact } from '../components/LegalPage'

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" effective="December 27, 2026">
      <Section title="What we collect">
        <ul className="list-disc pl-5 space-y-1">
          <li>Account details: your name, email, password (stored only in scrambled form) and state.</li>
          <li>Your requests: the company, the letter text, the date you told us you sent it, and any reply you log.</li>
          <li>Web addresses you paste about pages showing your photo. We save them with your request and do not open them or collect the photos.</li>
          <li>Your device location, when you sign up or confirm your state. Our server works out which state you are in and discards the coordinates. We keep only the state and the date.</li>
          <li>A record that you accepted the terms and confirmed you are 18 or older.</li>
          <li>Standard server logs kept by our hosting providers, which can include your IP address and browser details.</li>
        </ul>
        <p>We do not currently collect photos, selfies or face data.</p>
      </Section>
      <Section title="Why we use it">
        <p>To run your account, write your drafts, track dates, keep the service secure and meet legal duties. We do not sell your personal information, share it for targeted advertising, or use it to profile you.</p>
      </Section>
      <Section title="Who receives it">
        <p>Railway hosts our server and database. Netlify hosts our website. Resend delivers the email that confirms your address, so it receives your email address. A company gets your request only when you send it from your own email. We may also disclose data where the law requires it.</p>
        <p>An earlier version emailed requests for users through our email provider, Resend.</p>
      </Section>
      <Section title="Saved in your browser">
        <p>We keep a sign-in token in your browser. We use no advertising or analytics cookies and do not track you across other sites, so Do Not Track signals do not change how the site works.</p>
      </Section>
      <Section title="Face data from the earlier scanning feature">
        <p>Face scanning is switched off. In December 2026 we permanently deleted the face templates, face match scores and scan results it had stored in our live database. A record that you gave consent, or that data was deleted, may remain.</p>
        <p>Any copy left in a backup lasts only until the backup expires. We do not use it, and if a backup is restored we delete the face data again. We do not sell, lease, trade or profit from face data.</p>
      </Section>
      <Section title="How long we keep other data">
        <p>Until you delete your account or ask us to delete it, unless the law requires us to keep something longer. Copies in backups or logs can last for a limited time after that.</p>
      </Section>
      <Section title="Your choices and rights">
        <p>Wherever you live, you can ask to see, correct or delete your information. Delete your account on the My Data page, or email <Contact />. We may ask you to confirm the request from your account email. We aim to answer within 45 days. If we say no, you can reply to appeal. We will not treat you differently for asking.</p>
      </Section>
      <Section title="Security">
        <p>We use reasonable measures, including encrypted connections. No system is completely secure. If a security incident affects your data, we will notify you as the law requires.</p>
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

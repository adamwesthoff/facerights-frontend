import { Link } from 'react-router-dom'
import LegalPage, { Section, Contact } from '../components/LegalPage'

export default function Terms() {
  return (
    <LegalPage title="Terms of use">
      <Section title="What FaceRights does">
        <p>FaceRights is a free tool that helps you write privacy requests and keep track of them. It prepares a draft. You review it and send it yourself. We do not send requests for you, act as your agent, or speak for you.</p>
      </Section>
      <Section title="Not legal advice">
        <p>We are not a law firm, we do not give legal advice, and using FaceRights does not create a lawyer-client relationship. Privacy laws cover only some companies, have exceptions, and change. Check the law that applies to you, or ask a lawyer.</p>
      </Section>
      <Section title="Who can use it">
        <p>You must be 18 or older and live in the United States. When you sign up or change your state, you must be in that state, and we check your device location. Do not fake or disguise your location.</p>
      </Section>
      <Section title="Your responsibilities">
        <ul className="list-disc pl-5 space-y-1">
          <li>Give true information, including your name and the state where you live.</li>
          <li>Make requests only about yourself. Do not pretend to be someone else.</li>
          <li>Read each draft before you send it, and check the company's address and instructions.</li>
          <li>Do not use FaceRights to harass anyone, to send spam, or to break the law.</li>
          <li>Keep your password to yourself.</li>
        </ul>
      </Section>
      <Section title="Companies listed">
        <p>We list companies so you can contact them. A listing does not mean a company has your data, used it, or did anything wrong. We are not affiliated with or endorsed by them. Names and trademarks belong to their owners. Contact details can go out of date.</p>
        <p>If you represent a listed company and something is wrong, email <Contact /> and we will look at it.</p>
      </Section>
      <Section title="No guarantees">
        <p>FaceRights is provided as is and as available. To the extent the law allows, we make no warranties, including that a company will reply, give you data or delete it, that drafts or dates are complete or correct, or that the service will always work.</p>
      </Section>
      <Section title="Limit of liability">
        <p>To the extent the law allows, we are not liable for indirect, incidental, special, consequential or punitive damages, or for lost data or lost opportunities, and our total liability for anything connected to FaceRights is limited to 50 US dollars.</p>
        <p>To the extent the law allows, you agree to cover reasonable losses and costs we face from claims caused by your breaking these terms or the law, or by information you sent that was false or about someone else.</p>
        <p>Nothing here limits liability or takes away rights that the law does not allow to be limited or waived. Some states do not allow some of these limits, so they may not apply to you.</p>
      </Section>
      <Section title="Ending use and changes">
        <p>You can delete your account at any time on the My Data page. We may suspend an account that breaks these terms. If we change these terms in an important way, we will ask you to accept them again. If part of these terms cannot be enforced, the rest still applies.</p>
      </Section>
      <Section title="Contact">
        <p><Contact />. See also the <Link to="/privacy" className="text-cyan-400 underline">Privacy policy</Link>.</p>
      </Section>
    </LegalPage>
  )
}

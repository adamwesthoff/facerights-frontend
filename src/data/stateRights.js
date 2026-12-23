// Letter templates and dates for state-specific requests.
// Sources checked 2026-12-22:
//   Colorado: C.R.S. 6-1-1314(5), added by HB24-1130
//     https://content.leg.colorado.gov/sites/default/files/2024a_1130_signed.pdf
//   California: 11 CCR 7021, 7200, 7221, 7222
//     https://privacy.ca.gov/wp-content/uploads/sites/357/2026/03/ccpa_regulations_eff_20260101-1.pdf

// California's automated decisionmaking rules apply from January 1, 2027.
export const CA_ADMT_START = new Date(2027, 0, 1)

export const DECISION_TYPES = [
  { value: 'employment', label: 'Job, contract work or pay' },
  { value: 'housing', label: 'Housing' },
  { value: 'lending', label: 'Loan or financial service' },
  { value: 'education', label: 'School or education program' },
  { value: 'healthcare', label: 'Healthcare' },
]

export function addDays(date, days) {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

// Skips weekends only. Holidays can push the real date later.
export function addBusinessDays(date, days) {
  const result = new Date(date)
  let added = 0
  while (added < days) {
    result.setDate(result.getDate() + 1)
    if (result.getDay() !== 0 && result.getDay() !== 6) added += 1
  }
  return result
}

const signOff = ({ fullName, email, details }) =>
  `${details ? `\nDetails to help you find my records: ${details}\n` : ''}
If you need information to verify my identity, please tell me what you need. Use anything I send only to handle this request.

Thank you,
${fullName}
${email}`

export function coloradoLetter(form) {
  return {
    subject: 'Biometric data access request (C.R.S. 6-1-1314(5))',
    body: `Hello ${form.company || '[company]'} privacy team,

I am a Colorado resident. Under C.R.S. 6-1-1314(5), please tell me, free of charge, the category or description of any biometric data of mine that you collect, and:

1. The source you collected it from.
2. The purpose for which you collected or processed it and any associated personal data.
3. The identity of any third party you disclosed or disclose it to, and why.
4. The category or description of the specific biometric data you disclose to third parties.

If you hold no biometric data about me, please say so. If you believe section 6-1-1314(5) does not apply to you, please explain why.

Please respond promptly and within any time limit Colorado law sets.
${signOff(form)}`,
  }
}

export function californiaLetter(form) {
  const decision = DECISION_TYPES.find((d) => d.value === form.decisionType)?.label.toLowerCase() || 'a significant decision'
  const asks = [form.wantAccess && 'access', form.wantOptOut && 'opt-out'].filter(Boolean)
  const sections = []

  if (form.wantAccess) {
    sections.push(`Request to access ADMT (11 CCR 7222). Please explain in plain language:
- the specific purpose for which you used automated decisionmaking technology (ADMT) with respect to me;
- the logic of the ADMT, including how it processed my personal information and the output about me;
- the outcome, how you used the output, whether it was the only factor, what other factors mattered, and what role any person played.
Please confirm receipt within 10 business days and respond within 45 calendar days (11 CCR 7021).`)
  }

  if (form.wantOptOut) {
    sections.push(`Request to opt out of ADMT (11 CCR 7221). I opt out of your use of ADMT to make a significant decision about me. If processing has started, please stop within 15 business days.
If you rely on the human appeal exception in 11 CCR 7221(b)(1), treat this as my appeal: please have a human reviewer with authority to overturn the decision review it, and tell me how to submit supporting information.
If you rely on another exception, please say which one and why.`)
  }

  return {
    subject: `California ADMT ${asks.join(' and ') || 'rights'} request`,
    body: `Hello ${form.company || '[company]'} privacy team,

I am a California resident. This concerns a decision about me (${decision})${form.decisionDate ? ` dated ${form.decisionDate}` : ''}.

${sections.join('\n\n')}
${signOff(form)}`,
  }
}

export function followUpDates(type, form, sentAt) {
  if (type === 'colorado') {
    return [{ label: 'Follow up if no reply', date: addDays(sentAt, 45).toISOString() }]
  }
  const dates = []
  if (form.wantOptOut) dates.push({ label: 'Opt-out should be in effect', date: addBusinessDays(sentAt, 15).toISOString() })
  if (form.wantAccess) {
    dates.push({ label: 'Receipt should be confirmed', date: addBusinessDays(sentAt, 10).toISOString() })
    dates.push({ label: 'Answer due (can be extended 45 days with notice)', date: addDays(sentAt, 45).toISOString() })
  }
  return dates.sort((a, b) => a.date.localeCompare(b.date))
}

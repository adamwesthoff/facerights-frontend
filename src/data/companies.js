// Names and contact routes only, read from each organization's own pages on 2026-12-22.
// Do not add claims about what an organization has done. An empty email means it uses a web form.
export const COMPANIES = [
  { name: 'Clearview AI', category: 'Face and video technology', email: 'privacy-requests@clearview.ai', url: 'https://www.clearview.ai/privacy-and-requests' },
  { name: 'Pimeyes', category: 'Face and video technology', email: 'dpo@pimeyes.com', url: 'https://pimeyes.com/en/privacy-policy' },
  { name: 'FaceFirst', category: 'Face and video technology', email: '', url: 'https://www.facefirst.com/contact-facefirst' },
  { name: 'Paravision', category: 'Face and video technology', email: 'privacy@paravision.ai', url: 'https://www.paravision.ai/privacy-policy/' },
  { name: 'Rank One Computing', category: 'Face and video technology', email: 'legal@roc.ai', url: 'https://roc.ai/privacy-policy/' },
  { name: 'Veritone', category: 'Face and video technology', email: 'privacy@veritone.com', url: 'https://www.veritone.com/privacy/' },
  { name: 'Idemia', category: 'Face and video technology', email: 'dpo@idemia.com', url: 'https://www.idemia.com/privacy-policy' },
  { name: 'Acxiom', category: 'Data, credit and people search', email: '', url: 'https://www.acxiom.com/privacy/us/' },
  { name: 'LexisNexis', category: 'Data, credit and people search', email: 'privacy@lexisnexisrisk.com', url: 'https://consumer.risk.lexisnexis.com/privacy' },
  { name: 'Epsilon', category: 'Data, credit and people search', email: 'privacy@epsilon.com', url: 'https://legal.epsilon.com/dsr/' },
  { name: 'Equifax', category: 'Data, credit and people search', email: '', url: 'https://www.equifax.com/personal/my-privacy/' },
  { name: 'TransUnion', category: 'Data, credit and people search', email: 'privacy@transunion.com', url: 'https://www.transunion.com/privacy/transunion' },
  { name: 'Experian', category: 'Data, credit and people search', email: 'privacy@experian.com', url: 'https://consumerprivacy.experian.com/' },
  { name: 'Spokeo', category: 'Data, credit and people search', email: 'CustomerCare@spokeo.com', url: 'https://www.spokeo.com/privacy-policy' },
  { name: 'BeenVerified', category: 'Data, credit and people search', email: 'privacy@beenverified.com', url: 'https://www.beenverified.com/faq/privacy/' },
  { name: 'TruthFinder', category: 'Data, credit and people search', email: 'privacy@truthfinder.com', url: 'https://app.truthfinder.com/privacy-center/' },
  { name: 'MyLife', category: 'Data, credit and people search', email: 'membersupport@mylife.com', url: 'https://mylife.com/privacyrequest' },
  { name: 'WhitePages', category: 'Data, credit and people search', email: 'privacyrequest@whitepages.com', url: 'https://www.whitepages.com/privacy/consumer-rights' },
  { name: 'Intelius', category: 'Data, credit and people search', email: 'privacy@intelius.com', url: 'https://app.intelius.com/privacy-center' },
  { name: 'ZoomInfo', category: 'Data, credit and people search', email: '', url: 'https://www.zoominfo.com/trust-center/privacy-request' },
  { name: 'Pipl', category: 'Data, credit and people search', email: 'privacy@pipl.com', url: 'https://pipl.com/privacy-policy' },
  { name: 'FamilyTreeNow', category: 'Data, credit and people search', email: 'support@familytreenow.com', url: 'https://familytreenow.com/privacy-rights' },
  { name: 'Cotality (CoreLogic)', category: 'Data, credit and people search', email: 'privacy@cotality.com', url: 'https://www.cotality.com/legal/privacy' },
  { name: 'IDmission', category: 'Identity verification', email: 'privacyteam@idmission.com', url: 'https://idmission.com/privacy' },
  { name: 'Jumio', category: 'Identity verification', email: 'DSR@jumio.com', url: 'https://www.jumio.com/privacy-center/privacy-notices/online-services-notice/' },
]

export const CATEGORIES = [...new Set(COMPANIES.map((c) => c.category))]

export const STATE_OPTIONS = [
  { code: 'CA', label: 'California' },
  { code: 'CO', label: 'Colorado' },
  { code: 'CT', label: 'Connecticut' },
  { code: 'DE', label: 'Delaware' },
  { code: 'IL', label: 'Illinois' },
  { code: 'NJ', label: 'New Jersey' },
  { code: 'OR', label: 'Oregon' },
  { code: 'TX', label: 'Texas' },
  { code: 'VA', label: 'Virginia' },
  { code: 'WA', label: 'Washington' },
  { code: 'OTHER', label: 'Another US state' },
]

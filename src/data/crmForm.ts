/** Smart CRM website-leads form — native submit config (form.arhaconstructions.com). */

export const CRM_FORM_BASE = 'https://form.arhaconstructions.com/form/website-leads-mx61csdi'
export const CRM_FORM_API = 'https://myappzbackend.com/functions/v1/form-api'
export const CRM_FORM_ID = '57a99d3a-0357-49f1-962f-adabe870e09c'
export const CRM_SUB_ACCOUNT_ID = 'f5e8920d-aa7e-4572-ac27-9d18fbc8d6d4'
/** Public anon key from the CRM embed (safe for client-side form posts). */
export const CRM_FORM_API_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlzcyI6InN1cGFiYXNlIn0.CJ12IdcxndQO5Ptx2zFbJpE39RwK9bBAi8QkUKqbcIs'

export const CRM_SUCCESS_MESSAGE = 'Thank you for your submission!'

export const LEAD_MAGNET_GUIDE = 'Five questions before you begin a home interiors project'

export type CrmSelectOption = { label: string; value: string }

export type CrmFieldDef =
  | {
      key: string
      kind: 'text' | 'email' | 'phone'
      label: string
      placeholder: string
      required: boolean
      autoComplete?: string
    }
  | {
      key: string
      kind: 'select'
      label: string
      placeholder: string
      required: boolean
      options: CrmSelectOption[]
    }

export const CRM_FIELDS: CrmFieldDef[] = [
  {
    key: 'full_name',
    kind: 'text',
    label: 'Full Name',
    placeholder: 'e.g. John Doe',
    required: true,
    autoComplete: 'name',
  },
  {
    key: 'phone',
    kind: 'phone',
    label: 'Phone',
    placeholder: '9113616705',
    required: true,
    autoComplete: 'tel-national',
  },
  {
    key: 'email',
    kind: 'email',
    label: 'Email',
    placeholder: 'you@company.com',
    required: true,
    autoComplete: 'email',
  },
  {
    key: '{{opportunity.what_type_of_property_do_you_have}}',
    kind: 'select',
    label: 'What type of property do you have?',
    placeholder: 'Select your property',
    required: false,
    options: [
      { label: 'Apartment / Flat', value: 'apartment_flat' },
      { label: 'Independent House', value: 'independent_house' },
      { label: 'Villa', value: 'villa' },
      { label: 'Duplex House', value: 'duplex_house' },
      { label: 'Commercial Space', value: 'commercial_space' },
      { label: 'Office', value: 'office' },
      { label: 'Retail / Showroom', value: 'retail_showroom' },
      { label: 'Other', value: 'other' },
    ],
  },
  {
    key: '{{opportunity.what_services_are_you_looking_for}}',
    kind: 'select',
    label: 'What services are you looking for?',
    placeholder: 'What services are you looking for?',
    required: false,
    options: [
      { label: 'Complete Home Interiors', value: 'complete_home_interiors' },
      { label: 'Modular Kitchen', value: 'modular_kitchen' },
      { label: 'Living Room Design', value: 'living_room_design' },
      { label: 'Bedroom Interiors', value: 'bedroom_interiors' },
      { label: 'Wardrobe Design', value: 'wardrobe_design' },
      { label: 'False Ceiling & Lighting', value: 'false_ceiling_lighting' },
      { label: 'TV Unit & Wall Design', value: 'tv_unit_wall_design' },
      { label: 'Bathroom Interiors', value: 'bathroom_interiors' },
      { label: 'Office Interiors', value: 'office_interiors' },
      { label: 'Commercial Interiors', value: 'commercial_interiors' },
      { label: 'Renovation & Remodeling', value: 'renovation_remodeling' },
    ],
  },
  {
    key: '{{contact.property_size_approx}}',
    kind: 'select',
    label: 'Property Size (Approx.)',
    placeholder: 'Property Size (Approx.)',
    required: false,
    options: [
      { label: 'Below 1,000 Sq. Ft.', value: 'below_1000_sq_ft' },
      { label: '1,000–1,500 Sq. Ft.', value: '10001500_sq_ft' },
      { label: '1,500–2,000 Sq. Ft.', value: '15002000_sq_ft' },
      { label: '2,000–3,000 Sq. Ft.', value: '20003000_sq_ft' },
      { label: 'Above 3,000 Sq. Ft.', value: 'above_3000_sq_ft' },
    ],
  },
  {
    key: '{{opportunity.number_of_bedrooms}}',
    kind: 'select',
    label: 'Number of Bedrooms',
    placeholder: 'Number of Bedrooms',
    required: false,
    options: [
      { label: '1 BHK', value: '1_bhk' },
      { label: '2 BHK', value: '2_bhk' },
      { label: '3 BHK', value: '3_bhk' },
      { label: '4 BHK', value: '4_bhk' },
      { label: '5+ BHK', value: '5_bhk' },
    ],
  },
  {
    key: '{{contact.is_the_property_ready_for_interior_work}}',
    kind: 'select',
    label: 'Is the property ready for interior work?',
    placeholder: 'Is the property ready for interior work?',
    required: false,
    options: [
      { label: 'Yes, Ready to Start', value: 'yes_ready_to_start' },
      { label: 'Under Construction', value: 'under_construction' },
      { label: 'Possession Pending', value: 'possession_pending' },
      { label: 'Planning to Purchase', value: 'planning_to_purchase' },
    ],
  },
  {
    key: '{{opportunity.what_is_your_estimated_interior_design_budget}}',
    kind: 'select',
    label: 'What is your estimated interior design budget?',
    placeholder: 'What is your estimated interior design budget?',
    required: false,
    options: [
      { label: 'Below ₹3 Lakhs', value: 'below_3_lakhs' },
      { label: '₹3–5 Lakhs', value: '35_lakhs' },
      { label: '₹5–10 Lakhs', value: '510_lakhs' },
      { label: '₹10–15 Lakhs', value: '1015_lakhs' },
      { label: '₹15–25 Lakhs', value: '1525_lakhs' },
      { label: '₹25–50 Lakhs', value: '2550_lakhs' },
      { label: 'Above ₹50 Lakhs', value: 'above_50_lakhs' },
      { label: 'Need Expert Guidance', value: 'need_expert_guidance' },
    ],
  },
  {
    key: '{{contact.when_are_you_planning_to_start}}',
    kind: 'select',
    label: 'When are you planning to start?',
    placeholder: 'When are you planning to start?',
    required: false,
    options: [
      { label: 'Immediately', value: 'immediately' },
      { label: 'Within 15 Days', value: 'within_15_days' },
      { label: 'Within 1 Month', value: 'within_1_month' },
      { label: 'Within 3 Months', value: 'within_3_months' },
      { label: 'Within 6 Months', value: 'within_6_months' },
      { label: 'Just Exploring', value: 'just_exploring' },
    ],
  },
  {
    key: '{{opportunity.which_interior_style_do_you_prefer}}',
    kind: 'select',
    label: 'Which interior style do you prefer?',
    placeholder: 'Which interior style do you prefer?',
    required: false,
    options: [
      { label: 'Modern', value: 'modern' },
      { label: 'Contemporary', value: 'contemporary' },
      { label: 'Minimalist', value: 'minimalist' },
      { label: 'Luxury', value: 'luxury' },
      { label: 'Traditional', value: 'traditional' },
      { label: 'Scandinavian', value: 'scandinavian' },
      { label: 'Not Sure – Need Suggestions', value: 'not_sure_need_suggestions' },
    ],
  },
  {
    key: '{{opportunity.how_did_you_hear_about_us}}',
    kind: 'select',
    label: 'How did you hear about us?',
    placeholder: 'How did you hear about us?',
    required: false,
    options: [
      { label: 'Google', value: 'google' },
      { label: 'Facebook / Instagram', value: 'facebook_instagram' },
      { label: 'Referral', value: 'referral' },
      { label: 'Website', value: 'website' },
      { label: 'Other', value: 'other' },
    ],
  },
]

/** Name / phone / email only — for lead magnet & short capture. */
export const CRM_CORE_FIELDS = CRM_FIELDS.filter(
  (f) => f.key === 'full_name' || f.key === 'phone' || f.key === 'email',
)

/** Dial codes for the phone picker (India first; visitor can override). */
export const CRM_PHONE_COUNTRIES: { code: string; name: string; dial: string }[] = [
  { code: 'IN', name: 'India', dial: '+91' },
  { code: 'AE', name: 'United Arab Emirates', dial: '+971' },
  { code: 'AU', name: 'Australia', dial: '+61' },
  { code: 'CA', name: 'Canada', dial: '+1' },
  { code: 'DE', name: 'Germany', dial: '+49' },
  { code: 'FR', name: 'France', dial: '+33' },
  { code: 'GB', name: 'United Kingdom', dial: '+44' },
  { code: 'SG', name: 'Singapore', dial: '+65' },
  { code: 'US', name: 'United States', dial: '+1' },
  { code: 'ZA', name: 'South Africa', dial: '+27' },
]

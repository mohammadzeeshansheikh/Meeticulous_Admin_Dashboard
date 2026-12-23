export type FeatureScope = 'Host' | 'Shared' | 'Customer';

export interface FeatureSwitchItem {
  id: string;
  name: string;
  key: string;
  category: string;
  scope: FeatureScope;
  description: string;
  enabled: boolean;
}

export const INITIAL_FEATURES: FeatureSwitchItem[] = [
  // ── Host (34) ──
  { id: 'f-h-1', scope: 'Host', name: 'Availability Editor', category: 'Operations', key: 'availability_editor', description: 'Weekly schedule + blocked dates editor. Off = availability locked.', enabled: true },
  { id: 'f-h-2', scope: 'Host', name: 'Badges v2 (trophy shelf)', category: 'Operations', key: 'badges_v2', description: 'Grow > Badges as a 3-across trophy grid with a page per badge (/dashboard/grow/badges/:slug), an Earn button per badge, business email verification by 6-character code, and a 1080×1920 story image to share. Off = the old badge list.', enabled: true },
  { id: 'f-h-3', scope: 'Host', name: 'Console v2 (rail grouping)', category: 'Operations', key: 'console_v2', description: 'Regrouped host dashboard rail: Clients and Schedule get their own sections, Grow collects testimonials + referrals. Ships OFF. Off = the current grouping is served. Routes are identical either way.', enabled: true },
  { id: 'f-h-4', scope: 'Host', name: 'Cover Photo', category: 'Profile', key: 'cover_photo', description: 'Vendor cover/banner image upload. Off = cover section hidden.', enabled: true },
  { id: 'f-h-5', scope: 'Host', name: 'Client CRM', category: 'Clients', key: 'crm', description: 'Host-side client management, notes, tags, and session history.', enabled: true },
  { id: 'f-h-6', scope: 'Host', name: 'Custom Hex Colour', category: 'Profile', key: 'custom_hex_color', description: 'Pro-tier custom hex colour picker. Off = preset swatches only.', enabled: false },
  { id: 'f-h-7', scope: 'Host', name: 'Custom Profile URL', category: 'Profile', key: 'custom_slug', description: 'Vendor-chosen username/slug editing. Off = slug locked.', enabled: true },
  { id: 'f-h-8', scope: 'Host', name: 'Dashboard sections v2 (Intelligence + Community)', category: 'Operations', key: 'dashboard_sections_v2', description: 'Graduates the Host Lab Intelligence and Community console sections onto REAL data: Intelligence > Overview + Revenue (live bookings), Community > Activity + Spaces + Answer (community API). Ships OFF. Off = sections hidden from the rail.', enabled: true },
  { id: 'f-h-9', scope: 'Host', name: 'Dashboard v2 (shell)', category: 'Operations', key: 'dashboard_v2', description: 'Host Lab redesign adopted as the host dashboard shell: one flat, collapsible, chevron-expand rail for every host page (Overview included). Ships OFF. Off = the current rail/panel layout is served.', enabled: true },
  { id: 'f-h-10', scope: 'Host', name: 'Digital Products', category: 'Products', key: 'digital_products', description: 'Sell downloadable digital products. Off = product mutations blocked.', enabled: true },
  { id: 'f-h-11', scope: 'Host', name: 'Earnings View', category: 'Operations', key: 'earnings', description: 'Earnings dashboard. Off = earnings page hidden.', enabled: true },
  { id: 'f-h-12', scope: 'Host', name: 'Google Calendar', category: 'Integrations', key: 'google_calendar', description: 'Google Calendar / Meet integration. Off = connect hidden, no Meet links.', enabled: true },
  { id: 'f-h-13', scope: 'Host', name: 'Host Booking Webhooks', category: 'Integrations', key: 'host_webhooks', description: 'Pro hosts receive signed booking events (confirmed, rescheduled, cancelled) at URLs they choose. Off = no webhook is sent and the settings page is hidden. Needs migration v3.263 applied first.', enabled: false },
  { id: 'f-h-14', scope: 'Host', name: 'Karma', category: 'Operations', key: 'karma', description: 'Host + guest karma: host Grow > Karma tab, karma on profiles, admin guest standing, karma notifications. The ledger fills in the background either way. Ships OFF.', enabled: true },
  { id: 'f-h-15', scope: 'Host', name: 'Paid Booking Without PAN', category: 'Payments', key: 'paid_booking_without_pan', description: 'Let a host take a PAID booking before KYC. Off = paid bookings blocked until the host has PAN on file (legacy). On = booking is accepted, money is collected and HELD (payout still needs approved KYC); withheld at 5% no-PAN rate until filed.', enabled: true },
  { id: 'f-h-16', scope: 'Host', name: 'Payout Requests', category: 'Operations', key: 'payouts', description: 'Vendor payout requests. Off = payout requests blocked.', enabled: true },
  { id: 'f-h-17', scope: 'Host', name: 'Plan Upgrade', category: 'Account', key: 'plan_upgrade', description: 'Subscription plan purchase/upgrade. Off = upgrades blocked.', enabled: true },
  { id: 'f-h-18', scope: 'Host', name: 'Pro Upgrade Follow-ups', category: 'Marketing', key: 'pro_upgrade_followups', description: 'Two follow-up emails after the commission upgrade nudge at +3 days and a founder note at +12 days. Free hosts only; stops when the host upgrades.', enabled: false },
  { id: 'f-h-19', scope: 'Host', name: 'Profile Photo', category: 'Profile', key: 'profile_photo', description: 'Vendor profile photo upload. Off = upload hidden, existing photos still shown.', enabled: true },
  { id: 'f-h-20', scope: 'Host', name: 'Route Payouts for Sales', category: 'Payments', key: 'route_sale_payouts', description: 'Pay hosts their product, course and membership sales through the same held Razorpay Route transfer as bookings. Off = no transfer is created or released for any sale.', enabled: true },
  { id: 'f-h-21', scope: 'Host', name: 'Custom Duration', category: 'Services', key: 'service_custom_duration', description: 'Arbitrary custom service duration. Off = preset durations only.', enabled: true },
  { id: 'f-h-22', scope: 'Host', name: 'Service FAQs', category: 'Services', key: 'service_faqs', description: 'Per-service FAQ builder. Off = FAQ builder hidden.', enabled: true },
  { id: 'f-h-23', scope: 'Host', name: 'Grace Period Buffer', category: 'Services', key: 'service_grace_period', description: 'Buffer minutes before/after a service. Off = no buffer option.', enabled: true },
  { id: 'f-h-24', scope: 'Host', name: 'Inclusions / Exclusions', category: 'Services', key: 'service_inclusions', description: "What's included / not included tags. Off = sections hidden.", enabled: true },
  { id: 'f-h-25', scope: 'Host', name: 'Offline Services', category: 'Services', key: 'service_offline_type', description: 'Allow offline (in-person) service type. Off = online only.', enabled: true },
  { id: 'f-h-26', scope: 'Host', name: 'Service Rich Overview', category: 'Services', key: 'service_rich_overview', description: 'Rich-text overview editor on services. Off = editor hidden.', enabled: true },
  { id: 'f-h-27', scope: 'Host', name: 'Service Thumbnail', category: 'Services', key: 'service_thumbnail', description: 'Service thumbnail crop/upload. Off = thumbnail editor hidden.', enabled: true },
  { id: 'f-h-28', scope: 'Host', name: 'Service Publishing', category: 'Services', key: 'services', description: 'Create/edit/publish services. Off = service mutations blocked.', enabled: true },
  { id: 'f-h-29', scope: 'Host', name: 'Social Links', category: 'Profile', key: 'social_links', description: 'Social profile links on the public page. Off = social section hidden.', enabled: true },
  { id: 'f-h-30', scope: 'Host', name: 'TDS/TCS v2 Withholding', category: 'Payments', key: 'tds_tcs_v2', description: 'Config-driven TDS (194-O) + TCS (Sec 52) withholding with PAN / entity / Rs5L-threshold rules. Off = legacy flat 1% TDS + 1% TCS.', enabled: true },
  { id: 'f-h-31', scope: 'Host', name: 'Theme Colours', category: 'Profile', key: 'theme_colors', description: 'Profile theme colour swatches. Off = forced to default brand colour.', enabled: false },
  { id: 'f-h-32', scope: 'Host', name: 'Tithi Proactive Nudges', category: 'Support', key: 'tithi_proactive', description: "Tithi proactively drops IN-APP nudges in a host's notification bell when a blocker is resolvable (verification stuck, no live service, earnings waiting, plan expiring).", enabled: false },
  { id: 'f-h-33', scope: 'Host', name: 'Transaction History', category: 'Operations', key: 'transactions', description: 'Vendor transaction history. Off = page hidden.', enabled: true },
  { id: 'f-h-34', scope: 'Host', name: 'Host Feedback', category: 'Operations', key: 'vendor_feedback', description: "Vendor feedback widget + 'my feedback' list. Off = feedback UI hidden and submit blocked.", enabled: true },

  // ── Shared (37) ──
  { id: 'f-s-1', scope: 'Shared', name: 'Host activation nudges', category: 'Notifications', key: 'activation_nudges', description: 'Master switch for services/activationNudges.js. OFF = no sends. ON = cron runs the 4-stage ladder (email now, WhatsApp when AiSensy templates land).', enabled: true },
  { id: 'f-s-2', scope: 'Shared', name: 'Analytics ingest', category: 'Analytics', key: 'analytics_ingest', description: 'First-party event collection at POST /api/analytics/collect. Off = endpoint answers 202 and drops.', enabled: true },
  { id: 'f-s-3', scope: 'Shared', name: 'Birthday Greetings', category: 'Notifications', key: 'birthday_greetings', description: 'Automated birthday email to hosts & guests who saved a date of birth. Off = no birthday emails sent.', enabled: true },
  { id: 'f-s-4', scope: 'Shared', name: 'Bot Gap Digest', category: 'Support', key: 'bot_gap_digest', description: "Weekly: cluster the week's unanswered support questions into themes, draft a help-doc stub for the top one, and email the team.", enabled: true },
  { id: 'f-s-5', scope: 'Shared', name: 'Bot Institutional Memory', category: 'Support', key: 'bot_institutional_memory', description: "At retrieval time Tithi also recalls the team's prior ANSWERED community questions that match, reusing real past answers.", enabled: true },
  { id: 'f-s-6', scope: 'Shared', name: 'Bot Per-Person Memory', category: 'Support', key: 'bot_person_memory', description: 'On an authenticated support thread, Tithi gets a compact context summary about the person for continuity across sessions.', enabled: true },
  { id: 'f-s-7', scope: 'Shared', name: 'Bot Account Tool-Loop', category: 'Support', key: 'bot_tool_loop', description: "Tithi uses a model tool-loop to answer a signed-in user's own account questions from live state instead of regex ladders.", enabled: true },
  { id: 'f-s-8', scope: 'Shared', name: 'Community', category: 'Community', key: 'community', description: 'Community board (read access). Ships OFF. Off = 404 for everyone except early-access members and staff.', enabled: true },
  { id: 'f-s-9', scope: 'Shared', name: 'Community Ads', category: 'Community', key: 'community_ads', description: 'Sponsored placements in the community. Ships OFF. Off = no ads shown.', enabled: true },
  { id: 'f-s-10', scope: 'Shared', name: 'Community Collaborators', category: 'Community', key: 'community_collaborators', description: 'Credit up to 2 collaborators on a community post. Ships OFF. Off = no collaborator UI.', enabled: true },
  { id: 'f-s-11', scope: 'Shared', name: 'Community onboarding emails', category: 'Community', key: 'community_email_onboarding', description: 'Welcome + 4-step onboarding sequence over 14 days. Ships OFF.', enabled: true },
  { id: 'f-s-12', scope: 'Shared', name: 'Community Memberships', category: 'Community', key: 'community_memberships', description: 'Paid/free membership tiers on host profiles + gated community posts. Ships OFF.', enabled: true },
  { id: 'f-s-13', scope: 'Shared', name: 'Community Tithi', category: 'Community', key: 'community_tithi', description: 'Tithi bot replies in the community. Ships OFF. Off = no bot replies.', enabled: true },
  { id: 'f-s-14', scope: 'Shared', name: 'Community v2 (mobile)', category: 'Community', key: 'community_v2', description: 'Feed-first mobile redesign of the community (new navbar, bottom bar, composer, drawers). Ships OFF.', enabled: true },
  { id: 'f-s-15', scope: 'Shared', name: 'Community Writes', category: 'Community', key: 'community_writes', description: 'Posting, commenting, reacting and reporting. Ships OFF. Off = 503 for everyone except staff/official badges.', enabled: true },
  { id: 'f-s-16', scope: 'Shared', name: 'Coupons', category: 'Payments', key: 'coupons', description: 'Host discount codes applied at checkout. Off = codes are rejected and no discount is applied.', enabled: true },
  { id: 'f-s-17', scope: 'Shared', name: 'CRM Automation', category: 'Sales CRM', key: 'crm_automation', description: 'Runs all CRM background jobs (lead scoring/health, attribution, sequences, send queue, reminders). Ships OFF.', enabled: false },
  { id: 'f-s-18', scope: 'Shared', name: 'CRM List Engagement', category: 'Sales CRM', key: 'crm_list_engagement', description: 'Cold-pool engagement engine: openers/clickers nurture + promotes engaged list leads to New. Ships OFF.', enabled: false },
  { id: 'f-s-19', scope: 'Shared', name: 'CRM Auto Second-Touch', category: 'Sales CRM', key: 'crm_second_touch', description: 'Automated warm follow-up to campaign clickers who have not replied/converted. Ships OFF.', enabled: false },
  { id: 'f-s-20', scope: 'Shared', name: 'Host dormant nudges', category: 'Notifications', key: 'dormant_nudges', description: 'Master switch for services/dormancyNudges.js. ON = daily cron fires the 30 / 60 / 90-day dormant track for hosts.', enabled: true },
  { id: 'f-s-21', scope: 'Shared', name: 'Empathy track (low-ratings + paused)', category: 'Notifications', key: 'empathy_track', description: 'Master switch for empathy-track scans in services/humanMoments.js. ON = enables HOST_LOW_RATINGS_RUN scan.', enabled: true },
  { id: 'f-s-22', scope: 'Shared', name: 'New Explore Ranking', category: 'Operations', key: 'explore_ranker_v2', description: 'Order Explore by search match (75 pts) + trust (25 pts) and correct typing errors. Off = old order.', enabled: false },
  { id: 'f-s-23', scope: 'Shared', name: 'Festival greetings', category: 'Notifications', key: 'festival_nudges', description: "Daily cron reads calendar_events and fires the day's greeting events.", enabled: true },
  { id: 'f-s-24', scope: 'Shared', name: 'LinkedIn host login', category: 'Auth', key: 'host_linkedin_login', description: 'Hosts can sign up and log in with LinkedIn on the host door. Off = button hidden and endpoint returns 503.', enabled: true },
  { id: 'f-s-25', scope: 'Shared', name: 'Human-moment nudges', category: 'Notifications', key: 'human_moments', description: 'Daily cron fires first-review, first-5-star, perfect-month, booking-streak, comeback and review-landed moments.', enabled: true },
  { id: 'f-s-26', scope: 'Shared', name: 'Public leaderboards', category: 'Operations', key: 'leaderboard', description: 'Public /leaderboard pages (all, by profession, by profession + city). Ships OFF; needs karma.', enabled: true },
  { id: 'f-s-27', scope: 'Shared', name: 'Marketing push', category: 'Operations', key: 'marketing_push', description: 'Admin push campaigns (offers & tips) to hosts who opted in. Kill switch: off = nothing sent.', enabled: true },
  { id: 'f-s-28', scope: 'Shared', name: 'Membership Purchase', category: 'Community', key: 'membership_purchase', description: 'Paid membership checkout (Razorpay recurring). SAFETY kill-switch. Ships OFF.', enabled: true },
  { id: 'f-s-29', scope: 'Shared', name: 'Pro Cancellation Policy', category: 'Bookings', key: 'pro_cancellation_policy', description: 'Pro hosts get stricter, customizable cancellation refund tiers.', enabled: true },
  { id: 'f-s-30', scope: 'Shared', name: 'Rebook Nudge', category: 'Bookings', key: 'rebook_nudge', description: 'Automated post-session rebook nudge to guests (Studio hosts). Off = follow-ups pause.', enabled: true },
  { id: 'f-s-31', scope: 'Shared', name: 'Booking Reschedule', category: 'Bookings', key: 'reschedule', description: 'Allow guests and vendors to reschedule bookings. Off = all reschedule blocked.', enabled: true },
  { id: 'f-s-32', scope: 'Shared', name: 'Reschedule Fee Charging', category: 'Bookings', key: 'reschedule_fee', description: 'Charge the vendor-set reschedule fee from the 2nd reschedule. Off = all reschedules free.', enabled: false },
  { id: 'f-s-33', scope: 'Shared', name: 'Guest review nudges', category: 'Notifications', key: 'review_nudges', description: 'ON = hourly cron asks guests for a review 48h after a completed paid booking with no review yet.', enabled: true },
  { id: 'f-s-34', scope: 'Shared', name: 'Review Submission', category: 'Engagement', key: 'review_submission', description: 'Guests and hosts review each other after a completed booking. Off = all new reviews blocked.', enabled: true },
  { id: 'f-s-35', scope: 'Shared', name: 'Unified Login', category: 'Auth', key: 'unified_login', description: 'Sign in by email OR phone to one account (any role). Off = phone login/OTP is guest-only.', enabled: false },
  { id: 'f-s-36', scope: 'Shared', name: 'Web push notifications', category: 'Operations', key: 'web_push', description: 'Booking push notifications + app icon badge for the installed Meeticulous app.', enabled: true },
  { id: 'f-s-37', scope: 'Shared', name: 'Razorpay Payment', category: 'Payments', key: 'razorpay_payment', description: 'Paid checkout via Razorpay. Off = paid bookings/purchases blocked.', enabled: true },

  // ── Customer (10) ──
  { id: 'f-c-1', scope: 'Customer', name: 'Booking Reminder Emails', category: 'Notifications', key: 'booking_reminders', description: '24h / 1h reminder emails. Off = reminders not sent.', enabled: true },
  { id: 'f-c-2', scope: 'Customer', name: 'Confirmation Emails', category: 'Notifications', key: 'confirmation_emails', description: 'Booking confirmation emails. Off = confirmations not sent.', enabled: true },
  { id: 'f-c-3', scope: 'Customer', name: 'Course Purchase', category: 'Payments', key: 'course_purchase', description: 'Buy video courses. Off = course checkout blocked.', enabled: true },
  { id: 'f-c-4', scope: 'Customer', name: 'Customer Booking History', category: 'Engagement', key: 'customer_bookings', description: "Guest 'my bookings' dashboard. Off = page hidden.", enabled: true },
  { id: 'f-c-5', scope: 'Customer', name: 'Guest Booking', category: 'Booking', key: 'guest_booking', description: 'Create new bookings. Off = booking creation blocked platform-wide.', enabled: true },
  { id: 'f-c-6', scope: 'Customer', name: 'Guest Login', category: 'Auth', key: 'guest_login', description: 'Customer sign-in. Off = customer login blocked.', enabled: true },
  { id: 'f-c-7', scope: 'Customer', name: 'Guest OTP Verify', category: 'Auth', key: 'guest_otp', description: 'Email OTP for unauthenticated guests. Off = OTP flow blocked.', enabled: true },
  { id: 'f-c-8', scope: 'Customer', name: 'Guest Signup', category: 'Auth', key: 'guest_signup', description: 'Customer account registration. Off = new guest signup blocked.', enabled: true },
  { id: 'f-c-9', scope: 'Customer', name: 'Product Purchase', category: 'Payments', key: 'product_purchase', description: 'Buy digital products. Off = product checkout blocked.', enabled: true },
  { id: 'f-c-10', scope: 'Customer', name: 'Guest Saved Hosts', category: 'Engagement', key: 'guest_bookmarks', description: 'Allow guests to bookmark favorite hosts and listings. Off = bookmark toggle hidden.', enabled: true },
];

// ── Operations -> Professions ──
export interface ProfessionItem {
  id: string;
  name: string;
  slug: string;
  group: string;
  status: 'Active' | 'Paused';
  hosts: number;
  services: number;
  dateAdded: string;
  suggestionsOn: boolean;
}

export interface ProfessionSuggestion {
  id: string;
  name: string;
  slug: string;
  suggestedBy: string;
}

export const INITIAL_PROFESSIONS: ProfessionItem[] = [
  { id: 'p-1', name: 'Software Engineer', slug: '/software-engineer', group: 'Technology & Product', status: 'Active', hosts: 8, services: 21, dateAdded: '20 Jun 2026', suggestionsOn: true },
  { id: 'p-2', name: 'Product Manager', slug: '/product-manager', group: 'Technology & Product', status: 'Active', hosts: 2, services: 5, dateAdded: '20 Jun 2026', suggestionsOn: true },
  { id: 'p-3', name: 'UX Designer', slug: '/ux-designer', group: 'Technology & Product', status: 'Active', hosts: 1, services: 3, dateAdded: '20 Jun 2026', suggestionsOn: true },
  { id: 'p-4', name: 'Data Scientist', slug: '/data-scientist', group: 'Technology & Product', status: 'Active', hosts: 1, services: 2, dateAdded: '20 Jun 2026', suggestionsOn: true },
  { id: 'p-5', name: 'Content Writer', slug: '/content-writer', group: 'Marketing & Creative', status: 'Active', hosts: 1, services: 4, dateAdded: '22 Jun 2026', suggestionsOn: true },
  { id: 'p-6', name: 'SEO Consultant', slug: '/seo-consultant', group: 'Marketing & Creative', status: 'Active', hosts: 1, services: 3, dateAdded: '24 Jun 2026', suggestionsOn: true },
  { id: 'p-7', name: 'Career Coach', slug: '/career-coach', group: 'Coaching & Advisory', status: 'Active', hosts: 1, services: 4, dateAdded: '28 Jun 2026', suggestionsOn: true },
  { id: 'p-8', name: 'Fitness Coach', slug: '/fitness-coach', group: 'Health & Wellness', status: 'Active', hosts: 0, services: 0, dateAdded: '02 Jul 2026', suggestionsOn: true },
  { id: 'p-9', name: 'Astrologer', slug: '/astrologer', group: 'Lifestyle & Guidance', status: 'Paused', hosts: 0, services: 0, dateAdded: '06 Jul 2026', suggestionsOn: false },
];

export const INITIAL_PROFESSION_SUGGESTIONS: ProfessionSuggestion[] = [
  { id: 'ps-1', name: 'Creators of Meeticulous', slug: '/creators-of-meeticulous', suggestedBy: 'Host onboarding' },
  { id: 'ps-2', name: 'developer', slug: '/developer', suggestedBy: 'Host onboarding' },
];

// ── Operations -> Guest Search ──
export interface GuestSearchQuery {
  query: string;
  times: number;
  lastAnswer: string;
  noMatch: boolean;
  ctrPct: number;
  lastSearched: string;
}

export interface SearchListingItem {
  id: string;
  place: number;
  title: string;
  host: string;
  city: string;
  mode: 'Online' | 'Offline' | 'Both';
  price: number;
  score: number;
  trustScore: number;
  state: 'In search' | 'Pinned' | 'Hidden' | 'Cannot be found';
  canPin: boolean;
}

export const GUEST_SEARCH_QUERIES: GuestSearchQuery[] = [
  { query: 'system design', times: 15, lastAnswer: '1 course', noMatch: false, ctrPct: 0, lastSearched: '17 Dec 2026' },
  { query: 'seo', times: 14, lastAnswer: '1 service', noMatch: false, ctrPct: 0, lastSearched: '18 Dec 2026' },
  { query: 'backend course', times: 12, lastAnswer: '1 course', noMatch: false, ctrPct: 8, lastSearched: '17 Dec 2026' },
  { query: 'seo consultation', times: 10, lastAnswer: '1 product', noMatch: false, ctrPct: 0, lastSearched: '18 Dec 2026' },
  { query: 'mock interview', times: 8, lastAnswer: 'No match', noMatch: true, ctrPct: 0, lastSearched: '18 Dec 2026' },
  { query: 'yoga', times: 6, lastAnswer: 'No match', noMatch: true, ctrPct: 0, lastSearched: '19 Dec 2026' },
  { query: 'resume template', times: 5, lastAnswer: '1 product', noMatch: false, ctrPct: 0, lastSearched: '17 Dec 2026' },
  { query: 'yoga in nagpur', times: 3, lastAnswer: 'No match', noMatch: true, ctrPct: 0, lastSearched: '17 Dec 2026' },
  { query: 'free seo in nagpur', times: 3, lastAnswer: '2 services', noMatch: false, ctrPct: 0, lastSearched: '17 Dec 2026' },
  { query: 'aastha', times: 3, lastAnswer: '2 hosts', noMatch: false, ctrPct: 0, lastSearched: '17 Dec 2026' },
  { query: 'mock interview in nagpur', times: 3, lastAnswer: '1 service', noMatch: false, ctrPct: 0, lastSearched: '17 Dec 2026' },
];

export const INITIAL_SEARCH_LISTINGS: SearchListingItem[] = [
  { id: 'sl-1', place: 1, title: 'Content writer', host: 'Diksha Karpe', city: 'Nagpur', mode: 'Online', price: 1500, score: 29.0, trustScore: 22, state: 'In search', canPin: true },
  { id: 'sl-2', place: 2, title: 'Website Development Service', host: 'Diksha Karpe', city: 'Nagpur', mode: 'Online', price: 4999, score: 29.0, trustScore: 24, state: 'In search', canPin: true },
  { id: 'sl-3', place: 3, title: 'Payment Test (team only)', host: 'Tithi · our team', city: 'Nagpur', mode: 'Online', price: 1, score: 26.0, trustScore: 25, state: 'Cannot be found', canPin: false },
  { id: 'sl-4', place: 4, title: 'SEO Consultation', host: 'Shubham Datarkar · our team', city: 'Nagpur', mode: 'Both', price: 999, score: 25.0, trustScore: 23, state: 'In search', canPin: false },
  { id: 'sl-5', place: 5, title: 'Coding Interview Practice', host: 'Shruti Hinge', city: 'Pune', mode: 'Online', price: 799, score: 23.0, trustScore: 20, state: 'In search', canPin: true },
  { id: 'sl-6', place: 6, title: 'Resume Review', host: 'Shruti Hinge', city: 'Nagpur', mode: 'Online', price: 499, score: 23.0, trustScore: 21, state: 'In search', canPin: true },
  { id: 'sl-7', place: 7, title: 'Meeticulous Demo', host: 'Shubham Datarkar · our team', city: 'Nagpur', mode: 'Online', price: 0, score: 22.1, trustScore: 24, state: 'In search', canPin: false },
  { id: 'sl-8', place: 8, title: 'Technical Support for AI Development', host: 'Sakshi Milmile', city: 'Mumbai', mode: 'Online', price: 1999, score: 20.0, trustScore: 19, state: 'In search', canPin: true },
  // 5 Pinned listings
  { id: 'sl-p1', place: 1, title: 'System Design Mock Interview (60 min)', host: 'Aastha Nikhare', city: 'Nagpur', mode: 'Online', price: 1499, score: 31.5, trustScore: 25, state: 'Pinned', canPin: true },
  { id: 'sl-p2', place: 2, title: 'Founder Growth & Positioning Audit', host: 'Shubham Datarkar', city: 'Nagpur', mode: 'Online', price: 2499, score: 30.2, trustScore: 24, state: 'Pinned', canPin: true },
  { id: 'sl-p3', place: 3, title: 'Full-Stack Portfolio & Resume Clinic', host: 'Diksha Karpe', city: 'Pune', mode: 'Both', price: 899, score: 28.4, trustScore: 23, state: 'Pinned', canPin: true },
  { id: 'sl-p4', place: 4, title: 'AI Chatbot Strategy Workshop', host: 'Sakshi Milmile', city: 'Mumbai', mode: 'Online', price: 1799, score: 27.6, trustScore: 22, state: 'Pinned', canPin: true },
  { id: 'sl-p5', place: 5, title: '1:1 Career Transition Roadmap', host: 'Shruti Hinge', city: 'Bengaluru', mode: 'Online', price: 999, score: 26.8, trustScore: 22, state: 'Pinned', canPin: true },
  // 5 Hidden listings
  { id: 'sl-h1', place: 37, title: 'Legacy Beta Call (Archived)', host: 'Internal QA', city: 'Nagpur', mode: 'Online', price: 0, score: 8.5, trustScore: 10, state: 'Hidden', canPin: false },
  { id: 'sl-h2', place: 38, title: 'Draft Wedding Photography Consult', host: 'Aarav Kulkarni', city: 'Pune', mode: 'Offline', price: 1200, score: 11.2, trustScore: 12, state: 'Hidden', canPin: false },
  { id: 'sl-h3', place: 39, title: 'Old Pricing Tier Sandbox', host: 'Shubham Datarkar · our team', city: 'Nagpur', mode: 'Online', price: 10, score: 9.0, trustScore: 11, state: 'Hidden', canPin: false },
  { id: 'sl-h4', place: 40, title: 'Seasonal Tax Filing Check-in', host: 'Rohan Deshmukh', city: 'Mumbai', mode: 'Online', price: 799, score: 12.4, trustScore: 14, state: 'Hidden', canPin: false },
  { id: 'sl-h5', place: 41, title: 'Unlisted VIP Coaching Slot', host: 'Tithi · our team', city: 'Delhi', mode: 'Both', price: 4999, score: 14.0, trustScore: 15, state: 'Hidden', canPin: false },
];

// ── People -> Staff & Roles ──
export interface StaffMember {
  id: string;
  name: string;
  email: string;
  username: string;
  role: 'Super Admin' | 'Operations Admin' | 'Finance Admin' | 'Support Lead';
  lastLogin: string;
  status: 'Active' | 'Inactive';
}

export interface AccountManager {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'Active' | 'Inactive';
}

export const INITIAL_STAFF: StaffMember[] = [
  { id: 'st-1', name: 'Shubham N Datarkar', email: 'sndatarkar@gmail.com', username: '@sndatarkar', role: 'Super Admin', lastLogin: '22 Dec 2026, 11:17 am', status: 'Active' },
  { id: 'st-2', name: 'Shubham N Datarkar', email: 'founder@meeticulous.com', username: '@founder', role: 'Super Admin', lastLogin: '—', status: 'Active' },
  { id: 'st-3', name: 'Aastha Nikhare', email: 'nikhareaastha@gmail.com', username: '@aastha', role: 'Super Admin', lastLogin: '19 Dec 2026, 4:35 pm', status: 'Active' },
  { id: 'st-4', name: 'Aastha Dadure', email: 'aasthalavita@gmail.com', username: '@aasthalavita', role: 'Operations Admin', lastLogin: '18 Dec 2026, 11:08 am', status: 'Inactive' },
  { id: 'st-5', name: 'Zeeshan', email: 'mohammadzeeshansheikh0@gmail.com', username: '@zee', role: 'Super Admin', lastLogin: '22 Dec 2026, 11:19 am', status: 'Active' },
  { id: 'st-6', name: 'Diksha Karpe', email: 'dikshakarpeth@gmail.com', username: '@diksha', role: 'Super Admin', lastLogin: '19 Dec 2026, 4:39 pm', status: 'Active' },
];

export const INITIAL_MANAGERS: AccountManager[] = [
  { id: 'am-1', name: 'Riya Deshmukh', email: 'riya.d@meeticulous.com', phone: '+91 98230 11201', status: 'Active' },
  { id: 'am-2', name: 'Karan Malhotra', email: 'karan.m@meeticulous.com', phone: '+91 98230 11202', status: 'Active' },
  { id: 'am-3', name: 'Sneha Joshi', email: 'sneha.j@meeticulous.com', phone: '+91 98230 11203', status: 'Active' },
  { id: 'am-4', name: 'Pranav Kulkarni', email: 'pranav.k@meeticulous.com', phone: '+91 98230 11204', status: 'Active' },
  { id: 'am-5', name: 'Ananya Verma', email: 'ananya.v@meeticulous.com', phone: '+91 98230 11205', status: 'Inactive' },
];

// ── Money -> GST ──
export interface GstIssue {
  id: string;
  severity: 'high' | 'medium' | 'low';
  issue: string;
  detail: string;
  amount: string;
  source: string;
  status: 'open' | 'reviewing' | 'resolved' | 'n/a';
}

export interface GstInvoice {
  invoice: string;
  date: string;
  buyer: string;
  stream: string;
  type: 'Sales' | 'Purchase' | 'Credit Notes' | 'Debit Notes' | 'Cancelled';
  gstin: string;
  pos: string;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
}

export interface GstExportPack {
  id: string;
  name: string;
  type: 'Monthly' | 'Full FY';
  records: number;
  taxable: number;
  gst: number;
  generated: string;
  status: 'complete' | 'processing';
}

export const INITIAL_GST_ISSUES: GstIssue[] = [
  { id: 'gi-1', severity: 'high', issue: 'POS_HEAD_MISMATCH', detail: 'Inter-state POS but CGST/SGST charged', amount: '₹0.01', source: 'invoice · ae074f3c...', status: 'open' },
  { id: 'gi-2', severity: 'high', issue: 'TXN_WITHOUT_INVOICE', detail: 'Paid course sale with commission has no commission invoice to the host (needs backfill)', amount: '₹0.12', source: 'commission_course · cf673db7...', status: 'open' },
  { id: 'gi-3', severity: 'high', issue: 'TXN_WITHOUT_INVOICE', detail: 'Paid membership charge with commission has no commission invoice to the host (needs backfill)', amount: '₹0.12', source: 'commission_membership · a6203756...', status: 'open' },
  { id: 'gi-4', severity: 'medium', issue: 'MISSING_GSTIN', detail: 'Host commission invoice has no buyer GSTIN (blocks host ITC)', amount: '₹0.12', source: 'invoice · 90d8c580...', status: 'open' },
  { id: 'gi-5', severity: 'medium', issue: 'MISSING_GSTIN', detail: 'Host commission invoice has no buyer GSTIN (blocks host ITC)', amount: '₹0.12', source: 'invoice · 990c186b...', status: 'open' },
  { id: 'gi-6', severity: 'medium', issue: 'MISSING_GSTIN', detail: 'Host commission invoice has no buyer GSTIN (blocks host ITC)', amount: '₹0.09', source: 'invoice · 11b4a0f1...', status: 'open' },
];

export const GST_INVOICES: GstInvoice[] = [
  // Sales (5)
  { invoice: 'BAS-COM/26/00005', date: '21 Dec 2026', buyer: 'Aastha Nikhare', stream: 'commission_course', type: 'Sales', gstin: '27AAXCN1204F1Z2', pos: '27', taxable: 420.00, cgst: 37.80, sgst: 37.80, igst: 0.00, total: 495.60 },
  { invoice: 'BAS-COM/26/00004', date: '20 Dec 2026', buyer: 'Diksha Karpe', stream: 'commission', type: 'Sales', gstin: '27BBPCD4421H1Z8', pos: '27', taxable: 260.00, cgst: 23.40, sgst: 23.40, igst: 0.00, total: 306.80 },
  { invoice: 'BAS-COM/26/00003', date: '19 Dec 2026', buyer: 'Shubham Datarkar', stream: 'commission_membership', type: 'Sales', gstin: '—', pos: '37', taxable: 0.10, cgst: 0.00, sgst: 0.00, igst: 0.02, total: 0.12 },
  { invoice: 'BAS-COM/26/00002', date: '19 Dec 2026', buyer: 'Shubham Datarkar', stream: 'commission_course', type: 'Sales', gstin: '—', pos: '37', taxable: 0.10, cgst: 0.00, sgst: 0.00, igst: 0.02, total: 0.12 },
  { invoice: 'BAS-COM/26/00001', date: '15 Dec 2026', buyer: 'Tithi', stream: 'commission', type: 'Sales', gstin: '—', pos: '21', taxable: 0.08, cgst: 0.01, sgst: 0.00, igst: 0.00, total: 0.09 },
  // Purchase (5)
  { invoice: 'VND-PUR/26/00101', date: '04 Dec 2026', buyer: 'Amazon Web Services India', stream: 'cloud_infra', type: 'Purchase', gstin: '27AAICA3918J1Z5', pos: '27', taxable: 8400.00, cgst: 756.00, sgst: 756.00, igst: 0.00, total: 9912.00 },
  { invoice: 'VND-PUR/26/00102', date: '08 Dec 2026', buyer: 'Razorpay Software Pvt Ltd', stream: 'payment_gateway', type: 'Purchase', gstin: '29AAFCR2219N1Z3', pos: '29', taxable: 2150.00, cgst: 0.00, sgst: 0.00, igst: 387.00, total: 2537.00 },
  { invoice: 'VND-PUR/26/00103', date: '11 Dec 2026', buyer: 'Zoho Corporation', stream: 'saas_tools', type: 'Purchase', gstin: '33AAACZ1289Q1Z0', pos: '33', taxable: 1800.00, cgst: 0.00, sgst: 0.00, igst: 324.00, total: 2124.00 },
  { invoice: 'VND-PUR/26/00104', date: '14 Dec 2026', buyer: 'Google Cloud India', stream: 'cloud_infra', type: 'Purchase', gstin: '07AAACG0569P1Z9', pos: '07', taxable: 3200.00, cgst: 0.00, sgst: 0.00, igst: 576.00, total: 3776.00 },
  { invoice: 'VND-PUR/26/00105', date: '18 Dec 2026', buyer: 'AiSensy Technologies', stream: 'messaging', type: 'Purchase', gstin: '06AAICA8842L1Z7', pos: '06', taxable: 1500.00, cgst: 0.00, sgst: 0.00, igst: 270.00, total: 1770.00 },
  // Credit Notes (5)
  { invoice: 'BAS-CRN/26/00001', date: '05 Dec 2026', buyer: 'Rohan Kulkarni', stream: 'refund', type: 'Credit Notes', gstin: '—', pos: '27', taxable: 84.75, cgst: 7.63, sgst: 7.63, igst: 0.00, total: 100.00 },
  { invoice: 'BAS-CRN/26/00002', date: '09 Dec 2026', buyer: 'Neha Verma', stream: 'refund', type: 'Credit Notes', gstin: '—', pos: '29', taxable: 592.37, cgst: 0.00, sgst: 0.00, igst: 106.63, total: 699.00 },
  { invoice: 'BAS-CRN/26/00003', date: '12 Dec 2026', buyer: 'Kabir Mehta', stream: 'refund', type: 'Credit Notes', gstin: '—', pos: '27', taxable: 846.61, cgst: 76.19, sgst: 76.19, igst: 0.00, total: 999.00 },
  { invoice: 'BAS-CRN/26/00004', date: '16 Dec 2026', buyer: 'Priya Nair', stream: 'commission_adj', type: 'Credit Notes', gstin: '—', pos: '32', taxable: 120.00, cgst: 0.00, sgst: 0.00, igst: 21.60, total: 141.60 },
  { invoice: 'BAS-CRN/26/00005', date: '19 Dec 2026', buyer: 'Vikram Patel', stream: 'refund', type: 'Credit Notes', gstin: '24BBFPV1122K1Z6', pos: '24', taxable: 250.00, cgst: 0.00, sgst: 0.00, igst: 45.00, total: 295.00 },
  // Debit Notes (5)
  { invoice: 'BAS-DBN/26/00001', date: '03 Dec 2026', buyer: 'Sakshi Milmile', stream: 'fee_adjustment', type: 'Debit Notes', gstin: '—', pos: '27', taxable: 50.00, cgst: 4.50, sgst: 4.50, igst: 0.00, total: 59.00 },
  { invoice: 'BAS-DBN/26/00002', date: '07 Dec 2026', buyer: 'Shruti Hinge', stream: 'late_settlement', type: 'Debit Notes', gstin: '—', pos: '27', taxable: 110.00, cgst: 9.90, sgst: 9.90, igst: 0.00, total: 129.80 },
  { invoice: 'BAS-DBN/26/00003', date: '10 Dec 2026', buyer: 'Arjun Deshmukh', stream: 'addon_charge', type: 'Debit Notes', gstin: '—', pos: '29', taxable: 180.00, cgst: 0.00, sgst: 0.00, igst: 32.40, total: 212.40 },
  { invoice: 'BAS-DBN/26/00004', date: '13 Dec 2026', buyer: 'Meera Kapoor', stream: 'fee_adjustment', type: 'Debit Notes', gstin: '—', pos: '07', taxable: 90.00, cgst: 0.00, sgst: 0.00, igst: 16.20, total: 106.20 },
  { invoice: 'BAS-DBN/26/00005', date: '17 Dec 2026', buyer: 'Ishaan Gupta', stream: 'commission_diff', type: 'Debit Notes', gstin: '—', pos: '27', taxable: 65.00, cgst: 5.85, sgst: 5.85, igst: 0.00, total: 76.70 },
  // Cancelled (5)
  { invoice: 'BAS-COM/26/00901', date: '02 Dec 2026', buyer: 'Test QA Account', stream: 'commission', type: 'Cancelled', gstin: '—', pos: '27', taxable: 10.00, cgst: 0.90, sgst: 0.90, igst: 0.00, total: 11.80 },
  { invoice: 'BAS-COM/26/00902', date: '06 Dec 2026', buyer: 'Demo Host 02', stream: 'commission_course', type: 'Cancelled', gstin: '—', pos: '27', taxable: 199.00, cgst: 17.91, sgst: 17.91, igst: 0.00, total: 234.82 },
  { invoice: 'BAS-COM/26/00903', date: '10 Dec 2026', buyer: 'Duplicate Billing #14', stream: 'commission', type: 'Cancelled', gstin: '—', pos: '29', taxable: 340.00, cgst: 0.00, sgst: 0.00, igst: 61.20, total: 401.20 },
  { invoice: 'BAS-COM/26/00904', date: '14 Dec 2026', buyer: 'Wrong POS Draft', stream: 'commission_membership', type: 'Cancelled', gstin: '—', pos: '33', taxable: 499.00, cgst: 0.00, sgst: 0.00, igst: 89.82, total: 588.82 },
  { invoice: 'BAS-COM/26/00905', date: '18 Dec 2026', buyer: 'Sandbox Booking', stream: 'commission', type: 'Cancelled', gstin: '—', pos: '27', taxable: 50.00, cgst: 4.50, sgst: 4.50, igst: 0.00, total: 59.00 },
];

export interface ItcBillItem {
  id: string;
  vendor: string;
  gstin: string;
  billNo: string;
  date: string;
  taxable: number;
  itcAmount: number;
  status: 'Available' | 'Claimed' | 'Pending' | 'At Risk' | 'Rejected';
}

export const INITIAL_ITC_BILLS: ItcBillItem[] = [
  { id: 'itc-1', vendor: 'Amazon Web Services India', gstin: '27AAICA3918J1Z5', billNo: 'AWS-IN-88412', date: '04 Dec 2026', taxable: 8400, itcAmount: 1512, status: 'Available' },
  { id: 'itc-2', vendor: 'Razorpay Software Pvt Ltd', gstin: '29AAFCR2219N1Z3', billNo: 'RZP-2026-4410', date: '08 Dec 2026', taxable: 2150, itcAmount: 387, status: 'Claimed' },
  { id: 'itc-3', vendor: 'Zoho Corporation', gstin: '33AAACZ1289Q1Z0', billNo: 'ZOH-99104', date: '11 Dec 2026', taxable: 1800, itcAmount: 324, status: 'Pending' },
  { id: 'itc-4', vendor: 'Google Cloud India', gstin: '07AAACG0569P1Z9', billNo: 'GCP-55210', date: '14 Dec 2026', taxable: 3200, itcAmount: 576, status: 'At Risk' },
  { id: 'itc-5', vendor: 'AiSensy Technologies', gstin: '06AAICA8842L1Z7', billNo: 'AIS-3319', date: '18 Dec 2026', taxable: 1500, itcAmount: 270, status: 'Rejected' },
];

export const INITIAL_GST_EXPORTS: GstExportPack[] = [
  { id: 'ge-1', name: 'GST Pack — Nov 2026', type: 'Monthly', records: 14, taxable: 12480, gst: 2246.40, generated: '10 Nov 2026, 6:10 pm', status: 'complete' },
  { id: 'ge-2', name: 'GST Pack — Oct 2026', type: 'Monthly', records: 18, taxable: 16210, gst: 2917.80, generated: '08 Oct 2026, 5:45 pm', status: 'complete' },
  { id: 'ge-3', name: 'GST Pack — Sep 2026', type: 'Monthly', records: 11, taxable: 9850, gst: 1773.00, generated: '09 Sep 2026, 4:20 pm', status: 'complete' },
  { id: 'ge-4', name: 'GSTR-1 & 3B — Q2 FY26-27', type: 'Full FY', records: 43, taxable: 38540, gst: 6937.20, generated: '01 Oct 2026, 11:05 am', status: 'complete' },
  { id: 'ge-5', name: 'GST Pack — Aug 2026', type: 'Monthly', records: 9, taxable: 7420, gst: 1335.60, generated: '07 Aug 2026, 3:12 pm', status: 'complete' },
];

export const GST_RETURN_MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

// ── Marketing -> Campaigns ──
export interface CampaignRecord {
  id: string;
  name: string;
  channel: 'Email' | 'WhatsApp' | 'Push';
  status: 'Scheduled' | 'Sent' | 'Draft';
  sent: number;
  total: number;
  created: string;
}

export const INITIAL_CAMPAIGNS: CampaignRecord[] = [
  { id: 'cp-1', name: 'Year-End Pro Upgrade Offer', channel: 'Email', status: 'Sent', sent: 312, total: 312, created: '18 Dec 2026' },
  { id: 'cp-2', name: 'Dormant Host Reactivation (30d+)', channel: 'WhatsApp', status: 'Scheduled', sent: 0, total: 84, created: '20 Dec 2026' },
  { id: 'cp-3', name: 'Holiday Availability Reminder', channel: 'Push', status: 'Sent', sent: 196, total: 196, created: '15 Dec 2026' },
  { id: 'cp-4', name: 'New Course Builder Launch', channel: 'Email', status: 'Draft', sent: 0, total: 420, created: '21 Dec 2026' },
  { id: 'cp-5', name: 'Referral Leaderboard Spotlight', channel: 'WhatsApp', status: 'Sent', sent: 148, total: 150, created: '12 Dec 2026' },
];

// ── SEO & GEO ──
export interface SeoPageRow {
  id: string;
  title: string;
  url: string;
  type: 'Services' | 'Profiles' | 'Products' | 'Courses' | 'Memberships' | 'Blog' | 'Pages';
  indexed: boolean;
  seo: number;
  geo: number;
  clicks: number;
  impressions: number;
  ctr: string;
  rank: string;
  trend: string;
  issues: number;
}

export const SEO_PAGE_TYPE_COUNTS = [
  { type: 'Pages', count: 174, seo: 92, geo: 89, route: '/seo/pages' },
  { type: 'Services', count: 22, seo: 89, geo: 82, route: '/seo/services' },
  { type: 'Profiles', count: 8, seo: 90, geo: 86, route: '/seo/profiles' },
  { type: 'Blog', count: 27, seo: 91, geo: 93, route: '/seo/blogs' },
  { type: 'Products', count: 17, seo: 94, geo: 88, route: '/seo/products' },
  { type: 'Course lists', count: 4, seo: 92, geo: 89, route: '/seo/courses' },
  { type: 'Product lists', count: 4, seo: 94, geo: 91, route: '/seo/products' },
  { type: 'Courses', count: 9, seo: 88, geo: 87, route: '/seo/courses' },
  { type: 'Memberships', count: 3, seo: 89, geo: 90, route: '/seo/memberships' },
] as const;

export const SEO_PAGES_DATA: SeoPageRow[] = [
  // Services
  { id: 'sv-1', type: 'Services', title: 'Content writer with Diksha Karpe | Meeticulous', url: 'https://meeticulous.com/diksha-karpe/content-writer', indexed: true, seo: 80, geo: 50, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 1 },
  { id: 'sv-2', type: 'Services', title: 'Website Development Service with Diksha Karpe', url: 'https://meeticulous.com/diksha-karpe/website-dev', indexed: true, seo: 81, geo: 76, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'sv-3', type: 'Services', title: 'AI Chatbot Training with Sakshi Milmile', url: 'https://meeticulous.com/sakshim/ai-chatbot-training', indexed: true, seo: 85, geo: 83, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'sv-4', type: 'Services', title: 'Technical support for AI Development', url: 'https://meeticulous.com/sakshim/technical-support-ai', indexed: true, seo: 85, geo: 83, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'sv-5', type: 'Services', title: 'System Design Session with Aastha Nikhare', url: 'https://meeticulous.com/aastha-nikhare/system-design', indexed: true, seo: 86, geo: 80, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'sv-6', type: 'Services', title: 'Talk about Meeticulous: Brand Partnership', url: 'https://meeticulous.com/snd/talk-about-meeticulous', indexed: true, seo: 89, geo: 87, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 1 },
  { id: 'sv-7', type: 'Services', title: 'Book A Demo For Meeticulous', url: 'https://meeticulous.com/team/book-a-demo', indexed: true, seo: 89, geo: 87, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'sv-8', type: 'Services', title: 'Architecture Consult: 30-Min Design & Plan', url: 'https://meeticulous.com/aastha-nikhare/arch-consult', indexed: true, seo: 89, geo: 87, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },

  // Profiles
  { id: 'pr-1', type: 'Profiles', title: 'AASTHA NIKHARE — Software Engineer | Meeticulous', url: 'https://meeticulous.com/aastha-nikhare-25', indexed: true, seo: 84, geo: 84, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 1 },
  { id: 'pr-2', type: 'Profiles', title: 'Shubham Datarkar — Content Creator', url: 'https://meeticulous.com/snd', indexed: true, seo: 86, geo: 80, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 1 },
  { id: 'pr-3', type: 'Profiles', title: 'Meeticulous Team | Meeticulous', url: 'https://meeticulous.com/team', indexed: true, seo: 90, geo: 92, clicks: 0, impressions: 1, ctr: '0.0%', rank: '11.0', trend: '—', issues: 0 },
  { id: 'pr-4', type: 'Profiles', title: 'Sakshi Milmile — Software Engineer in Nagpur', url: 'https://meeticulous.com/sakshim', indexed: true, seo: 91, geo: 84, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'pr-5', type: 'Profiles', title: 'Diksha Karpe — Software Engineer in Nagpur', url: 'https://meeticulous.com/diksha-karpe', indexed: true, seo: 91, geo: 80, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'pr-6', type: 'Profiles', title: 'Aastha Nikhare — Software Engineer in Nagpur', url: 'https://meeticulous.com/aastha-nikhare', indexed: true, seo: 92, geo: 92, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 1 },
  { id: 'pr-7', type: 'Profiles', title: 'Shubham Datarkar — Digital Marketer in Nagpur', url: 'https://meeticulous.com/sndatarkar', indexed: true, seo: 94, geo: 87, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'pr-8', type: 'Profiles', title: 'Tithi — Fitness Coach | Meeticulous', url: 'https://meeticulous.com/tithi', indexed: true, seo: 94, geo: 87, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },

  // Products
  { id: 'pd-1', type: 'Products', title: 'Engineering tools — PDF by Diksha Karpe', url: 'https://meeticulous.com/diksha-karpe/products/eng-tools', indexed: true, seo: 90, geo: 83, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 1 },
  { id: 'pd-2', type: 'Products', title: 'Landing Page Template Pack — Template', url: 'https://meeticulous.com/sndatarkar/products/landing-pack', indexed: true, seo: 94, geo: 87, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'pd-3', type: 'Products', title: 'The Booking Funnel Playbook — PDF', url: 'https://meeticulous.com/sndatarkar/products/booking-funnel', indexed: true, seo: 94, geo: 87, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'pd-4', type: 'Products', title: '30-Day Instagram Content Calendar', url: 'https://meeticulous.com/sndatarkar/products/ig-calendar', indexed: true, seo: 94, geo: 87, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'pd-5', type: 'Products', title: 'Creator Metrics Sheet — Resource', url: 'https://meeticulous.com/sndatarkar/products/metrics-sheet', indexed: true, seo: 94, geo: 87, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'pd-6', type: 'Products', title: 'Resume Template (ATS-safe)', url: 'https://meeticulous.com/aastha-nikhare/products/resume-ats', indexed: true, seo: 94, geo: 91, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'pd-7', type: 'Products', title: 'Digital products by Aastha Nikhare (5)', url: 'https://meeticulous.com/aastha-nikhare/products', indexed: true, seo: 94, geo: 95, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'pd-8', type: 'Products', title: 'Ad Copy Prompt Pack', url: 'https://meeticulous.com/sndatarkar/products/ad-prompts', indexed: true, seo: 94, geo: 87, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },

  // Courses
  { id: 'cr-1', type: 'Courses', title: 'The Skill katta — course by Diksha Karpe', url: 'https://meeticulous.com/diksha-karpe/courses/skill-katta', indexed: true, seo: 85, geo: 85, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 1 },
  { id: 'cr-2', type: 'Courses', title: 'Build Your First Website — Aastha Nikhare', url: 'https://meeticulous.com/aastha-nikhare/courses/build-website', indexed: true, seo: 89, geo: 89, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 1 },
  { id: 'cr-3', type: 'Courses', title: 'System Design from Scratch — Aastha Nikhare', url: 'https://meeticulous.com/aastha-nikhare/courses/system-design', indexed: true, seo: 89, geo: 94, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'cr-4', type: 'Courses', title: 'Crack the Backend Interview — Aastha Nikhare', url: 'https://meeticulous.com/aastha-nikhare/courses/crack-backend', indexed: true, seo: 89, geo: 94, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'cr-5', type: 'Courses', title: 'Learn to build Chatbots — Sakshi Milmile', url: 'https://meeticulous.com/sakshim/courses/chatbots', indexed: true, seo: 89, geo: 82, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 1 },
  { id: 'cr-6', type: 'Courses', title: 'Booked Out in 60 Days — Shubham Datarkar', url: 'https://meeticulous.com/sndatarkar/courses/booked-out', indexed: true, seo: 89, geo: 86, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },

  // Memberships
  { id: 'mb-1', type: 'Memberships', title: 'Annual Kit Giveaway on 31/12 — membership', url: 'https://meeticulous.com/sakshim/membership', indexed: true, seo: 89, geo: 88, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'mb-2', type: 'Memberships', title: 'The Engineering Desk — membership', url: 'https://meeticulous.com/aastha-nikhare/membership', indexed: true, seo: 89, geo: 94, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'mb-3', type: 'Memberships', title: "Shubham's Inner Loop — membership", url: 'https://meeticulous.com/sndatarkar/membership', indexed: true, seo: 89, geo: 88, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 0 },
  { id: 'mb-4', type: 'Memberships', title: 'Design Critics Club — membership', url: 'https://meeticulous.com/diksha-karpe/membership', indexed: true, seo: 91, geo: 86, clicks: 2, impressions: 18, ctr: '11.1%', rank: '14.2', trend: '↗ 3.1', issues: 0 },
  { id: 'mb-5', type: 'Memberships', title: 'AI Founders Circle — membership', url: 'https://meeticulous.com/team/ai-founders', indexed: true, seo: 92, geo: 90, clicks: 4, impressions: 32, ctr: '12.5%', rank: '9.8', trend: '↗ 5.4', issues: 0 },


  // Blog
  { id: 'bl-1', type: 'Blog', title: 'Digital Products: Meaning, Types and Examples', url: 'https://meeticulous.com/blog/digital-products', indexed: true, seo: 88, geo: 92, clicks: 0, impressions: 13, ctr: '0.0%', rank: '35.3', trend: '—', issues: 1 },
  { id: 'bl-2', type: 'Blog', title: 'How to Ask Customers for Reviews (Without Being Pushy)', url: 'https://meeticulous.com/blog/how-to-ask-customers-for-reviews', indexed: true, seo: 88, geo: 95, clicks: 0, impressions: 4, ctr: '0.0%', rank: '81.0', trend: '—', issues: 1 },
  { id: 'bl-3', type: 'Blog', title: 'How to Get Clients for a CA Firm', url: 'https://meeticulous.com/blog/how-to-get-clients-ca', indexed: true, seo: 88, geo: 99, clicks: 1, impressions: 15, ctr: '6.7%', rank: '51.9', trend: '—', issues: 1 },
  { id: 'bl-4', type: 'Blog', title: 'Digital Product Selling Website: 5 Platforms', url: 'https://meeticulous.com/blog/best-platform-digital-products', indexed: true, seo: 88, geo: 81, clicks: 0, impressions: 1, ctr: '0.0%', rank: '98.0', trend: '—', issues: 1 },
  { id: 'bl-5', type: 'Blog', title: 'How to Create Digital Products: A 5-Step Guide', url: 'https://meeticulous.com/blog/how-to-create-digital-products', indexed: true, seo: 88, geo: 97, clicks: 0, impressions: 12, ctr: '0.0%', rank: '55.5', trend: '—', issues: 1 },
  { id: 'bl-6', type: 'Blog', title: 'How to Get Clients for Digital Marketing', url: 'https://meeticulous.com/blog/how-to-get-clients-digital-marketing', indexed: true, seo: 88, geo: 99, clicks: 0, impressions: 12, ctr: '0.0%', rank: '75.2', trend: '—', issues: 1 },
  { id: 'bl-7', type: 'Blog', title: 'How to Get Clients: 7 Channels Ranked', url: 'https://meeticulous.com/blog/how-to-get-clients', indexed: true, seo: 88, geo: 99, clicks: 0, impressions: 5, ctr: '0.0%', rank: '46.2', trend: '—', issues: 1 },
  { id: 'bl-8', type: 'Blog', title: 'How to Thank Customers for Feedback', url: 'https://meeticulous.com/blog/how-to-thank-customers', indexed: true, seo: 88, geo: 99, clicks: 0, impressions: 14, ctr: '0.0%', rank: '62.3', trend: '—', issues: 1 },

  // Pages
  { id: 'pg-1', type: 'Pages', title: 'What is Availability? — Meeticulous', url: 'https://meeticulous.com/glossary/availability', indexed: true, seo: 83, geo: 97, clicks: 0, impressions: 3, ctr: '0.0%', rank: '62.0', trend: '—', issues: 2 },
  { id: 'pg-2', type: 'Pages', title: 'Meeticulous Chakra — v1.2.2 — New public release', url: 'https://meeticulous.com/changelog/1.2.2', indexed: true, seo: 84, geo: 91, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 4 },
  { id: 'pg-3', type: 'Pages', title: 'Contact support — Help — Meeticulous', url: 'https://meeticulous.com/help/docs/contact-support', indexed: true, seo: 84, geo: 87, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 2 },
  { id: 'pg-4', type: 'Pages', title: 'Moments — Meeticulous', url: 'https://meeticulous.com/moments', indexed: true, seo: 84, geo: 73, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 1 },
  { id: 'pg-5', type: 'Pages', title: 'Meeticulous Brahmastra — v1.1.8', url: 'https://meeticulous.com/changelog/1.1.8', indexed: true, seo: 84, geo: 91, clicks: 0, impressions: 0, ctr: '0.0%', rank: '—', trend: '—', issues: 4 },
  { id: 'pg-6', type: 'Pages', title: 'Contact | Meeticulous', url: 'https://meeticulous.com/contact', indexed: true, seo: 85, geo: 72, clicks: 0, impressions: 1, ctr: '0.0%', rank: '7.0', trend: '—', issues: 2 },
  { id: 'pg-7', type: 'Pages', title: 'What is 24/7 availability? — Meeticulous', url: 'https://meeticulous.com/glossary/availability-24-7', indexed: true, seo: 86, geo: 93, clicks: 0, impressions: 21, ctr: '0.0%', rank: '26.1', trend: '—', issues: 2 },
  { id: 'pg-8', type: 'Pages', title: 'Press & Media Kit — Meeticulous', url: 'https://meeticulous.com/press', indexed: true, seo: 86, geo: 84, clicks: 0, impressions: 18, ctr: '0.0%', rank: '1.8', trend: '↗ 28.9', issues: 2 },
];

export interface SeoIssueRow {
  id: string;
  severity: 'P1' | 'P2' | 'P3';
  category: 'Onpage' | 'GEO' | 'Links' | 'Technical';
  title: string;
  url: string;
}

export const SEO_ISSUES_DATA: SeoIssueRow[] = [
  { id: 'si-1', severity: 'P2', category: 'Onpage', title: 'Duplicate title across pages', url: '/diksha-karpe/content-writer' },
  { id: 'si-2', severity: 'P2', category: 'Onpage', title: 'Duplicate title across pages', url: '/changelog/1.2.2' },
  { id: 'si-3', severity: 'P2', category: 'Onpage', title: 'Duplicate title across pages', url: '/changelog/1.1.8' },
  { id: 'si-4', severity: 'P2', category: 'Links', title: 'Weak internal link coverage (<3 inbound)', url: '/snd/talk-about-meeticulous' },
  { id: 'si-5', severity: 'P2', category: 'Links', title: 'Weak internal link coverage (<3 inbound)', url: '/diksha-karpe/courses/skill-katta' },
  { id: 'si-6', severity: 'P2', category: 'GEO', title: 'Missing concise Q&A summary for AI answer engines', url: '/diksha-karpe/content-writer' },
  { id: 'si-7', severity: 'P3', category: 'Onpage', title: 'Low CTR with high impressions — rewrite title/description', url: '/glossary/advance-payment' },
  { id: 'si-8', severity: 'P3', category: 'Onpage', title: 'Low CTR with high impressions — rewrite title/description', url: '/glossary/placeholder-meeting' },
];

export interface SeoFixProposal {
  id: string;
  level: 'AUTO' | 'REVIEW' | 'DO_NOT';
  rule: string;
  url: string;
  target: string;
  evidence: string;
  status: 'proposed' | 'approved' | 'rejected';
}

export const INITIAL_SEO_PROPOSALS: SeoFixProposal[] = [
  { id: 'fx-1', level: 'AUTO', rule: 'unique-meta-title', url: '/changelog/1.2.2', target: 'Append version suffix to duplicate release title', evidence: '3 changelog URLs share identical <title>', status: 'proposed' },
  { id: 'fx-2', level: 'REVIEW', rule: 'low-ctr-title-rewrite', url: '/glossary/placeholder-meeting', target: 'Rewrite meta title with clear value hook', evidence: '109 impressions, 0 clicks, rank 6.0', status: 'proposed' },
  { id: 'fx-3', level: 'REVIEW', rule: 'geo-answer-block', url: '/diksha-karpe/content-writer', target: 'Add concise 45-word FAQ summary for AI engines', evidence: 'SEO 80 vs GEO 50 (-30 pt readiness gap)', status: 'proposed' },
  { id: 'fx-4', level: 'AUTO', rule: 'internal-link-boost', url: '/snd/talk-about-meeticulous', target: 'Add contextual cross-links from /about & host profile', evidence: 'Only 2 inbound internal links detected', status: 'proposed' },
  { id: 'fx-5', level: 'DO_NOT', rule: 'canonical-redirect', url: '/glossary/advance-payment', target: 'Keep standalone glossary URL indexed', evidence: '111 impressions; merging risks losing long-tail reach', status: 'proposed' },
  { id: 'fx-6', level: 'AUTO', rule: 'schema-faq-markup', url: '/blog/how-to-get-clients-ca', target: 'Add JSON-LD FAQPage schema for rich snippets', evidence: 'Top-performing CA article missing structured data', status: 'approved' },
  { id: 'fx-7', level: 'REVIEW', rule: 'image-alt-enrichment', url: '/aastha-nikhare/courses/system-design', target: 'Populate descriptive alt text on 4 curriculum thumbnails', evidence: 'Accessibility and visual search signal boost', status: 'approved' },
  { id: 'fx-8', level: 'AUTO', rule: 'og-card-dimensions', url: '/press', target: 'Set explicit 1200×630 OpenGraph image tags', evidence: 'Improves social preview CTR by ~18%', status: 'approved' },
  { id: 'fx-9', level: 'AUTO', rule: 'meta-desc-trim', url: '/glossary/availability-24-7', target: 'Trim meta description to 155 characters', evidence: 'Currently truncated in SERP snippet', status: 'approved' },
  { id: 'fx-10', level: 'REVIEW', rule: 'heading-hierarchy', url: '/contact', target: 'Promote section label to H2 for outline clarity', evidence: 'Skipped H2 between H1 and H3', status: 'approved' },
  { id: 'fx-11', level: 'DO_NOT', rule: 'noindex-thin-page', url: '/moments', target: 'Keep indexed while dynamic moments feed grows', evidence: 'Organic impressions trending upward', status: 'rejected' },
  { id: 'fx-12', level: 'REVIEW', rule: 'slug-shorten', url: '/blog/how-to-ask-customers-for-reviews', target: 'Shorten URL slug to /blog/ask-for-reviews', evidence: 'Existing inbound links outweigh slug brevity', status: 'rejected' },
  { id: 'fx-13', level: 'DO_NOT', rule: 'remove-glossary-link', url: '/glossary/time-slot', target: 'Retain footer glossary navigation link', evidence: 'Supports 0 orphan pages across crawl', status: 'rejected' },
  { id: 'fx-14', level: 'REVIEW', rule: 'merge-duplicate-faq', url: '/help/docs/contact-support', target: 'Keep support FAQ separate from main /contact', evidence: 'Serves distinct intent queries', status: 'rejected' },
  { id: 'fx-15', level: 'AUTO', rule: 'add-trailing-slash', url: '/team', target: 'Leave canonical without trailing slash', evidence: 'Matches Next/Vite router convention', status: 'rejected' },
];

export const SEARCH_CONSOLE_ROWS = [
  { url: 'https://meeticulous.com/glossary/advance-payment', coverage: 'Submitted and indexed', impressions: 111, clicks: 0, position: 34 },
  { url: 'https://meeticulous.com/glossary/placeholder-meeting', coverage: 'Submitted and indexed', impressions: 109, clicks: 0, position: 6 },
  { url: 'https://meeticulous.com/services/astrologer', coverage: 'Submitted and indexed', impressions: 70, clicks: 0, position: 73 },
  { url: 'https://meeticulous.com/glossary/time-slot', coverage: 'Submitted and indexed', impressions: 60, clicks: 0, position: 69 },
  { url: 'https://meeticulous.com/glossary/platform-fee', coverage: 'Submitted and indexed', impressions: 51, clicks: 0, position: 33 },
  { url: 'https://meeticulous.com/', coverage: 'Submitted and indexed', impressions: 49, clicks: 18, position: 2 },
  { url: 'https://meeticulous.com/glossary/recurring-meeting', coverage: 'Submitted and indexed', impressions: 34, clicks: 0, position: 29 },
  { url: 'https://meeticulous.com/glossary/preferred-time', coverage: 'Submitted and indexed', impressions: 32, clicks: 0, position: 6 },
  { url: 'https://meeticulous.com/features/online-scheduling', coverage: 'Submitted and indexed', impressions: 28, clicks: 0, position: 68 },
  { url: 'https://meeticulous.com/services/business-coach', coverage: 'Submitted and indexed', impressions: 26, clicks: 0, position: 69 },
  { url: 'https://meeticulous.com/about', coverage: 'Submitted and indexed', impressions: 24, clicks: 0, position: 2 },
  { url: 'https://meeticulous.com/help/docs/what-is-meeticulous', coverage: 'Submitted and indexed', impressions: 23, clicks: 0, position: 6 },
  { url: 'https://meeticulous.com/glossary/availability-24-7', coverage: 'Submitted and indexed', impressions: 21, clicks: 0, position: 26 },
];

// ── Content -> Community ──
export interface TestimonialItem {
  id: string;
  author: string;
  role: string;
  quote: string;
  rating: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  submitted: string;
}

export interface BlogCommentItem {
  id: string;
  post: string;
  author: string;
  comment: string;
  status: 'Pending' | 'Live' | 'Rejected';
  date: string;
}

export const INITIAL_TESTIMONIALS: TestimonialItem[] = [
  // Pending (5)
  { id: 'tm-1', author: 'Aarav Kulkarni', role: 'Career Coach · Pune', quote: 'Meeticulous cut my booking back-and-forth to zero. Clients pick a slot, pay with Razorpay, and show up on Meet automatically.', rating: 5, status: 'Pending', submitted: '21 Dec 2026' },
  { id: 'tm-2', author: 'Meera Nair', role: 'Product Mentor · Bengaluru', quote: 'The built-in digital product checkout and automatic GST invoices saved me hours every single month.', rating: 5, status: 'Pending', submitted: '20 Dec 2026' },
  { id: 'tm-3', author: 'Siddharth Rao', role: 'Startup Advisor · Mumbai', quote: 'Clean interface, fast payouts, and the community board actually brings repeat bookings.', rating: 4, status: 'Pending', submitted: '19 Dec 2026' },
  { id: 'tm-4', author: 'Ananya Joshi', role: 'UX Consultant · Nagpur', quote: 'My portfolio critique calls doubled within three weeks of setting up a custom Meeticulous handle.', rating: 5, status: 'Pending', submitted: '18 Dec 2026' },
  { id: 'tm-5', author: 'Kabir Mehta', role: 'Growth Strategist · Delhi', quote: 'Tithi proactively flagged my calendar sync issue before I even missed a session. Super thoughtful.', rating: 5, status: 'Pending', submitted: '17 Dec 2026' },
  // Approved (5)
  { id: 'tm-6', author: 'Diksha Karpe', role: 'Software Engineer · Nagpur', quote: 'Selling my resume templates alongside 1:1 sessions feels effortless in one dashboard.', rating: 5, status: 'Approved', submitted: '14 Dec 2026' },
  { id: 'tm-7', author: 'Shruti Hinge', role: 'Interview Coach · Pune', quote: 'Clients love the instant reminder emails—no-shows dropped below 2% since switching.', rating: 5, status: 'Approved', submitted: '12 Dec 2026' },
  { id: 'tm-8', author: 'Vikram Patel', role: 'Tech Lead · Ahmedabad', quote: 'Booked three architecture audits and every session started on time with crisp summaries.', rating: 5, status: 'Approved', submitted: '10 Dec 2026' },
  { id: 'tm-9', author: 'Priya Sharma', role: 'Content Strategist · Jaipur', quote: 'Finally an Indian creator platform that understands TDS/TCS and automated host payouts.', rating: 4, status: 'Approved', submitted: '08 Dec 2026' },
  { id: 'tm-10', author: 'Rohan Deshmukh', role: 'Engineering Manager · Hyderabad', quote: 'Course hosting plus live Q&A office hours makes cohort management genuinely fun.', rating: 5, status: 'Approved', submitted: '05 Dec 2026' },
  // Rejected (5)
  { id: 'tm-11', author: 'Promo Bot', role: 'External Guest', quote: 'Check out cheap backlinks at example-spam-site.com!', rating: 1, status: 'Rejected', submitted: '16 Dec 2026' },
  { id: 'tm-12', author: 'Test Entry', role: 'QA Account', quote: 'asdfasdf test review submission 123', rating: 3, status: 'Rejected', submitted: '13 Dec 2026' },
  { id: 'tm-13', author: 'Anonymous User', role: 'Guest', quote: 'Short duplicate entry without booking reference.', rating: 2, status: 'Rejected', submitted: '11 Dec 2026' },
  { id: 'tm-14', author: 'Outreach Account', role: 'Vendor', quote: 'DM me for marketing packages and follower boosts.', rating: 1, status: 'Rejected', submitted: '09 Dec 2026' },
  { id: 'tm-15', author: 'Duplicate Draft', role: 'Host Sandbox', quote: 'Re-submitted copy of an earlier approved testimonial.', rating: 5, status: 'Rejected', submitted: '06 Dec 2026' },
];

export const INITIAL_BLOG_COMMENTS: BlogCommentItem[] = [
  // Pending (5)
  { id: 'bc-1', post: 'how-to-get-clients-as-a-consultant', author: 'Neha Verma', comment: 'Loved the outbound script! I shared our playbook here: https://example.com/script', status: 'Pending', date: '21 Dec 2026' },
  { id: 'bc-2', post: 'get-started-with-meeticulous', author: 'Arjun Malhotra', comment: 'Does the calendar sync support multiple Google workspaces? Checking docs at https://example.com', status: 'Pending', date: '20 Dec 2026' },
  { id: 'bc-3', post: 'checkout-redesign-case-study', author: 'Devika Sharma', comment: 'Great breakdown of checkout friction. We saw similar wins after adding UPI intent.', status: 'Pending', date: '19 Dec 2026' },
  { id: 'bc-4', post: 'how-to-create-digital-products', author: 'Ishaan Gupta', comment: 'Would love a follow-up on pricing PDF templates for Indian audiences.', status: 'Pending', date: '18 Dec 2026' },
  { id: 'bc-5', post: 'best-platform-digital-products', author: 'Tanvi Bansal', comment: 'How does instant payout hold compare to weekly settlement?', status: 'Pending', date: '17 Dec 2026' },
  // Live (5)
  { id: 'bc-6', post: 'how-to-get-clients-as-a-consultant', author: 'Rohan Kulkarni', comment: 'Applied step 3 this morning and already booked two discovery calls!', status: 'Live', date: '15 Dec 2026' },
  { id: 'bc-7', post: 'get-started-with-meeticulous', author: 'Sakshi Milmile', comment: 'Onboarding literally took 6 minutes. The checklist is crystal clear.', status: 'Live', date: '14 Dec 2026' },
  { id: 'bc-8', post: 'checkout-redesign-case-study', author: 'Karan Mehta', comment: 'Huge fan of reducing form fields before OTP verification.', status: 'Live', date: '12 Dec 2026' },
  { id: 'bc-9', post: 'how-to-create-digital-products', author: 'Aastha Nikhare', comment: 'Templates + live consult bundles convert 2.4x better than standalone PDFs.', status: 'Live', date: '10 Dec 2026' },
  { id: 'bc-10', post: 'how-to-thank-customers', author: 'Priya Nair', comment: 'The 48-hour review nudge tone hits the sweet spot without sounding pushy.', status: 'Live', date: '08 Dec 2026' },
  // Rejected (5)
  { id: 'bc-11', post: 'how-to-get-clients-as-a-consultant', author: 'SEO Agency Bot', comment: 'Buy 10,000 targeted leads instantly at shady-link.test', status: 'Rejected', date: '16 Dec 2026' },
  { id: 'bc-12', post: 'get-started-with-meeticulous', author: 'Crypto Promo', comment: 'Double your earnings overnight—click my referral link.', status: 'Rejected', date: '14 Dec 2026' },
  { id: 'bc-13', post: 'checkout-redesign-case-study', author: 'Spam Guest', comment: 'Unrelated casino promotion removed by moderator.', status: 'Rejected', date: '12 Dec 2026' },
  { id: 'bc-14', post: 'best-platform-digital-products', author: 'Anonymous Troll', comment: 'Abusive comment violating community standards.', status: 'Rejected', date: '10 Dec 2026' },
  { id: 'bc-15', post: 'how-to-thank-customers', author: 'Fake Reviewer', comment: 'Duplicate automated link-drop comment.', status: 'Rejected', date: '07 Dec 2026' },
];

export const TOP_BLOG_REACTIONS = [
  { post: 'how-to-get-clients-as-a-consultant', reaction: 'heart', readers: 18 },
  { post: 'get-started-with-meeticulous', reaction: 'idea', readers: 14 },
  { post: 'checkout-redesign-case-study', reaction: 'heart', readers: 12 },
  { post: 'how-to-create-digital-products', reaction: 'clap', readers: 9 },
  { post: 'how-to-thank-customers', reaction: 'fire', readers: 7 },
];

// ── System -> Security ──
export interface BlockedIpItem {
  id: string;
  ip: string;
  source: string;
  reason: string;
  expires: string;
  added: string;
}

export interface AllowlistIpItem {
  id: string;
  ip: string;
  note: string;
  added: string;
}

export const INITIAL_BLOCKED_IPS: BlockedIpItem[] = [
  { id: 'bi-1', ip: '185.220.101.42', source: 'Auto-ban', reason: 'Repeated admin login brute-force attempts', expires: 'Never', added: '21 Dec 2026, 09:14' },
  { id: 'bi-2', ip: '45.148.10.91', source: 'Auto-ban', reason: 'API rate-limit violation (>600 req/min)', expires: '24 hours', added: '21 Dec 2026, 11:32' },
  { id: 'bi-3', ip: '198.51.100.17', source: 'Manual', reason: 'Automated comment spam bot', expires: 'Never', added: '19 Dec 2026, 16:05' },
  { id: 'bi-4', ip: '203.0.113.88', source: 'Auto-ban', reason: 'SQL injection pattern detected on /api/search', expires: '7 days', added: '18 Dec 2026, 22:41' },
  { id: 'bi-5', ip: '91.199.212.52', source: 'Manual', reason: 'Credential stuffing probe', expires: 'Never', added: '15 Dec 2026, 14:20' },
];

export const INITIAL_ALLOWLIST_IPS: AllowlistIpItem[] = [
  { id: 'ai-1', ip: '103.21.125.14', note: 'Nagpur HQ Office Static IP', added: '01 Dec 2026, 10:00' },
  { id: 'ai-2', ip: '13.232.18.201', note: 'UptimeRobot Health Monitor (AP-South)', added: '02 Dec 2026, 12:15' },
  { id: 'ai-3', ip: '52.66.104.88', note: 'Razorpay Webhook Relay', added: '05 Dec 2026, 09:30' },
  { id: 'ai-4', ip: '103.48.198.7', note: 'Founder Home Office VPN', added: '10 Dec 2026, 18:40' },
  { id: 'ai-5', ip: '34.93.44.112', note: 'Internal Staging CI Runner', added: '14 Dec 2026, 15:22' },
];

export interface ReservedSlugItem {
  id: string;
  slug: string;
  kind: 'admin' | 'premium' | 'brand' | 'route';
  reason: string;
  prefix: boolean;
  premium: boolean;
  created: string;
}

export const INITIAL_RESERVED_SLUGS: ReservedSlugItem[] = [
  { id: 'rs-1', slug: 'kyc', kind: 'admin', reason: 'kyc', prefix: false, premium: false, created: '8 Jul 2026' },
  { id: 'rs-2', slug: 'aadhya', kind: 'premium', reason: 'Popular Indian first name — premium handle', prefix: false, premium: true, created: '4 Jul 2026' },
  { id: 'rs-3', slug: 'aafreen', kind: 'premium', reason: 'Popular Indian first name — premium handle', prefix: false, premium: true, created: '4 Jul 2026' },
  { id: 'rs-4', slug: 'aanya', kind: 'premium', reason: 'Popular Indian first name — premium handle', prefix: false, premium: true, created: '4 Jul 2026' },
  { id: 'rs-5', slug: 'aarav', kind: 'premium', reason: 'Popular Indian first name — premium handle', prefix: false, premium: true, created: '4 Jul 2026' },
  { id: 'rs-6', slug: 'aarna', kind: 'premium', reason: 'Popular Indian first name — premium handle', prefix: false, premium: true, created: '4 Jul 2026' },
  { id: 'rs-7', slug: 'aarohi', kind: 'premium', reason: 'Popular Indian first name — premium handle', prefix: false, premium: true, created: '4 Jul 2026' },
  { id: 'rs-8', slug: 'aarti', kind: 'premium', reason: 'Popular Indian first name — premium handle', prefix: false, premium: true, created: '4 Jul 2026' },
  { id: 'rs-9', slug: 'abeer', kind: 'premium', reason: 'Popular Indian first name — premium handle', prefix: false, premium: true, created: '4 Jul 2026' },
  { id: 'rs-10', slug: 'abhay', kind: 'premium', reason: 'Popular Indian first name — premium handle', prefix: false, premium: true, created: '4 Jul 2026' },
  { id: 'rs-11', slug: 'abhishek', kind: 'premium', reason: 'Popular Indian first name — premium handle', prefix: false, premium: true, created: '4 Jul 2026' },
];

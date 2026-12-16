// Presenter notes shown beside the device. Each point is labelled so nobody
// mistakes our hypothesis for a GES requirement.
//   brief  = stated in the Vendor Workshop Brief v2
//   assume = our working assumption
//   decide = needs an answer from GES before we design further

export const NOTES = {
  leads: {
    default: { title: 'Lead capture', why: 'A busy stand, a visitor waiting, a connection that drops.' },
    home: {
      title: 'One tap from Home to camera',
      why: 'Stand staff open the app to do one thing. Scan sits in the centre of the fixed focus menu and again as the first card.',
      points: [
        ['brief', 'Exhibitor staff get attendee features plus lead capture when they hold the right. Capture does not imply export.'],
        ['assume', 'The count that matters at a glance is what has not reached the team yet, so it sits beside the total, in words.'],
      ],
      ask: 'Which actions must stay in the focus menu whatever the organiser configures?',
    },
    scan: {
      title: 'A read is not a save',
      why: 'The frame only promises that we are looking. Nothing claims success until the phone confirms the record was written.',
      points: [
        ['brief', 'Scan must work with poor or no connectivity.'],
        ['assume', 'Offline, the QR yields a name and a badge ID. Role, company and email need the server.'],
        ['decide', 'Is manual entry or attendee search allowed when a code cannot be read?'],
      ],
      ask: 'What can the phone read from the QR code without a network connection?',
    },
    'result-saved': {
      title: 'Three facts, kept apart',
      why: 'Stored on this phone, contact details known, visible to the team. They change at different moments, so they are never merged into one green tick.',
      points: [
        ['assume', 'Rating, follow-up and a note are optional. “Scan next” is always the primary action so the queue keeps moving.'],
        ['brief', 'Hot / Warm / Cold is the exhibitor’s own rating. It is stored apart from any AI match score.'],
        ['decide', 'Are any lead questions mandatory before the next scan?'],
      ],
      ask: 'Which fields, if any, must be completed before the next scan?',
    },
    'result-repeat': {
      title: 'Same person, new interaction',
      why: 'A second scan adds to the existing connection instead of creating a duplicate. The copy says exactly that.',
      points: [
        ['brief', 'Repeat interactions belong to one contact.'],
        ['decide', 'When two colleagues rate the same person differently, whose rating wins?'],
      ],
      ask: 'If two colleagues scan the same badge offline, what should each of them see once they reconnect?',
    },
    'result-notsaved': {
      title: 'Failure has to interrupt',
      why: 'If the write fails we say so before the visitor leaves. This is a different event from a failed upload, where the record is safe.',
      points: [
        ['assume', 'The device can tell a failed local write from a failed sync.'],
        ['decide', 'What is guaranteed if the app is closed between scan and save?'],
      ],
      ask: 'Which status is guaranteed if the app is closed and reopened?',
    },
    'result-unreadable': {
      title: 'Recover without blame',
      why: 'The message names the likely cause and the fix. No lead is created and no data is invented.',
      points: [['decide', 'Can the system tell a damaged code from a code it has never seen?']],
    },
    'result-foreign': {
      title: 'Wrong event, clear reason',
      why: 'We only show this if the app can really detect it. Otherwise it collapses into “couldn’t read that code”.',
      points: [['decide', 'Does the QR carry an event identifier the phone can check offline?']],
    },
    leads: {
      title: 'Where each record lives',
      why: 'Every row says in words whether it is on this phone or with the team. Follow-ups and unsynced leads are one tap away.',
      points: [
        ['assume', 'Staff without export rights never see an export button. They see who handles it instead.'],
        ['decide', 'Who can see, edit and export a lead captured by agency or host staff?'],
      ],
      ask: 'Who can see, edit or export this lead, and who owns the follow-up?',
    },
    lead: {
      title: 'The connection, not the scan',
      why: 'Interactions stack under one person. After sync the missing fields fill in and a colleague’s scan appears in the same timeline.',
      points: [
        ['assume', 'Team-level duplicate detection happens on the server after sync, never offline.'],
        ['decide', 'How are notes, ratings and the follow-up owner merged?'],
      ],
      ask: 'Could you show us what happens when two staff scan one badge offline and then reconnect?',
    },
    more: { title: 'Occasional things move out of the way', why: 'Stand staff work in four tabs. Their own badge and the attendee features sit one tap further.', points: [['brief', 'Exhibitor staff get attendee features plus lead capture when they hold the right.'], ['assume', 'Staff open their own badge once a day at the door, so it does not need a tab.']], ask: 'Which attendee features do stand staff actually use during show hours?' },
    badge: { title: 'Staff badge', why: 'Same component as the attendee badge. Available offline.', points: [['brief', 'Digital badge and QR scan are available offline.']] },
  },
  brand: {
    default: { title: 'Branding and layout', why: 'Same attendee, same plan, different events.' },
    home: {
      title: 'What stays familiar',
      why: 'Switch the theme and only brand surfaces change. Next up, the badge and the focus menu keep their place, size and contrast.',
      points: [
        ['brief', 'Native apps ship platform-, client- or event-branded. The web app is event-branded. Inside, the experience is always the event’s.'],
        ['assume', 'Organisers supply a brand and an action colour. Text, state and focus colours are derived by the system.'],
        ['decide', 'When a brand colour fails contrast: adjust at runtime, or block publishing in Visit Create?'],
      ],
      ask: 'If a brand colour makes the primary action hard to read, should we adjust it at runtime or require a correction before publishing?',
    },
    desktop: {
      title: 'One configuration, two layouts',
      why: 'Desktop gets the full menu and a grid. Phone gets the short focus menu and a single column. Widget priority is the same list.',
      points: [
        ['brief', 'Organisers set widgets per role, with separate mobile and desktop layouts.'],
        ['assume', 'A widget the user cannot have is removed and the grid closes up. A limit the user has reached stays visible with a next step.'],
        ['decide', 'Does tablet need its own configuration or does it inherit one of these?'],
      ],
      ask: 'What should happen when a widget is configured but unavailable to this user?',
    },
    plan: { title: 'Theme carries through', why: 'Every screen reads the same tokens, so a theme change never needs screen-by-screen work.', points: [['decide', 'Which existing themes and layouts must carry over unchanged?']] },
    recs: { title: 'Promoted is not recommended', why: 'Paid placement keeps its label in every theme and never borrows the wording of a recommendation.', points: [['brief', 'Directories list Promoted first, then Recommended by score, then Standard.']] },
    badge: { title: 'Badge under any brand', why: 'The QR always sits on white with a quiet zone, whatever the event colours are.', points: [['assume', 'Scan reliability outranks brand expression on this one component.']] },
  },
  arrive: {
    default: { title: 'First minutes onsite', why: 'Reserve journey. Wider, and tied to a sign-in method that is still open.' },
    signin: {
      title: 'Start from what we already know',
      why: 'The attendee registered elsewhere. We greet them by that registration instead of asking who they are.',
      points: [
        ['brief', 'The sign-in method is being finalised. Focus on the experience around it.'],
        ['assume', 'Role comes from registration. There is no “choose your role” step.'],
      ],
      ask: 'What does a first-time visitor already have when they arrive?',
    },
    welcome: {
      title: 'The badge first',
      why: 'At the door the only urgent thing is getting in. The badge is shown before any tour of features.',
      points: [['brief', 'Digital badge works offline.'], ['decide', 'Is a guided tour in scope for the first release?']],
    },
    interests: {
      title: 'Confirm, don’t re-ask',
      why: 'Registration answers are pre-selected. One tap confirms them, and they can be skipped.',
      points: [
        ['brief', 'At the start of an event there is little behaviour, so recommendations lean on registration data.'],
        ['assume', 'Explicit interests are editable later from the For you screen.'],
      ],
    },
    home: {
      title: 'The next booked thing',
      why: 'Home answers one question: where do I need to be, and how long will it take to walk there. With an empty plan it offers a single first step.',
      points: [
        ['brief', 'Dashboard, next items in My Event Plan, route to recommendations.'],
        ['assume', 'An empty plan shows one relevant session, not a catalogue.'],
      ],
      ask: 'How many attendees arrive with nothing booked?',
    },
    plan: {
      title: 'A draft is not a booking',
      why: 'Booked items and suggestions sit in separate groups with different marks. Conflicts are stated in minutes.',
      points: [['brief', 'My Event Plan holds confirmed sessions and meetings, suggestions, a generated draft and time conflicts.'], ['decide', 'Can a suggested session be booked from here, or only saved?']],
    },
    recs: {
      title: 'Say why, let them say no',
      why: 'Each recommendation gives one plain reason. “Not interested” is always there and never feels like a penalty.',
      points: [
        ['brief', 'A match percentage with an organiser threshold, 70% suggested as default.'],
        ['assume', 'The percentage describes fit with stated interests. It is not a probability of a sale.'],
        ['decide', 'Does “Not interested” hide one item or change what comes next?'],
      ],
    },
    badge: { title: 'Badge', why: 'Always one tap away in the focus menu.', points: [['brief', 'Digital badge works offline.']] },
  },
};

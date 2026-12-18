// Presenter notes shown beside the device. They follow the screen on the phone.
//   why   = the one-line idea of this screen
//   say   = points to make out loud
//   show  = what to click next in the demo
//   brief = what the Vendor Workshop Brief v2 says about it
//   ask   = one question for GES, only where the answer changes the design

export const NOTES = {
  leads: {
    default: {
      title: 'Lead capture at the stand',
      why: 'A busy stand, a visitor waiting, a connection that drops.',
      say: ['The whole journey is built around one promise: a scan is never lost.'],
    },
    home: {
      title: 'One tap from Home to camera',
      why: 'Stand staff open the app to do one thing, so Scan is the raised button in the middle.',
      say: [
        'The bottom navigation follows the main jobs of the role. For stand staff that is scan, leads and meetings; everything else is under More.',
        'The chart is the day so far, by hour. It answers “how are we doing” without opening a report.',
        'What has not reached the team yet is always written in words next to the total.',
      ],
      show: 'Tap Scan. Then switch Connection to Offline in the left panel and scan again.',
      brief: 'Exhibitor staff get attendee features plus lead capture when they hold the right.',
      ask: 'Is the navigation fixed per role, or can the organiser change it per event?',
    },
    scan: {
      title: 'Point, read, done',
      why: 'The camera reads on its own. Nobody presses a button between two visitors.',
      say: [
        'It reads a printed badge or the badge on the visitor’s phone. The phone shows the same Badge screen as in the second journey.',
        'The photo follows the person, so what the camera sees and what the result says always match.',
        'A creased badge fails with a reason and a fix, and no lead is invented.',
      ],
      show: 'In the left panel try New, Met before, Creased, and Printed badge / Phone screen. The flash button works.',
      brief: 'Scan must work with poor or no connectivity.',
      ask: 'What can the phone read from the QR without a network: only an ID, or name and company too?',
    },
    'result-saved': {
      title: 'Saved first, enriched later',
      why: 'The sheet says where the record is: synced, or saved and not synced yet.',
      say: [
        'Rating, follow-up and a note are optional. Scan next is always the main button, so the queue keeps moving.',
        'Hot, Warm and Cold are the exhibitor’s own judgement, with a colour wave so the choice is felt, not just seen.',
        'One qualifying question sits on the sheet; the rest are on the lead page. A voice note or a photo is one tap from the note field.',
        'The sheet can be dragged down like any native sheet.',
      ],
      show: 'Rate the lead, answer the question, record a voice note, then Scan next.',
      brief: 'The exhibitor’s rating is stored apart from any AI match score.',
      ask: 'Are any lead questions mandatory before the next scan?',
    },
    'result-repeat': {
      title: 'Same person, new visit',
      why: 'A second scan adds to the existing connection instead of creating a duplicate.',
      say: ['The sheet says “You’ve met before” and shows the earlier visit, so staff can pick up the conversation.'],
      show: 'Open the lead to see both visits in one timeline.',
      ask: 'If two colleagues rate the same person differently, whose rating does the team see?',
    },
    'result-notsaved': {
      title: 'A failure has to interrupt',
      why: 'If the phone could not save, we say so while the visitor is still there.',
      say: ['This is different from a failed upload. A failed upload is safe on the phone; a failed save is not.'],
    },
    'result-unreadable': {
      title: 'Recover without blame',
      why: 'The message names the likely cause and the fix.',
      say: ['No lead is created from a code that could not be read.'],
      ask: 'When a code cannot be read, may staff find the visitor by name instead?',
    },
    leads: {
      title: 'Where each record is',
      why: 'One list, with the exceptions pulled out as filters.',
      say: [
        'Synced is a quiet grey cloud. Not synced is the same cloud in red with a cross. No legend needed.',
        'Follow up and Not synced are one tap away, because those are the two lists staff act on.',
        'There is no export button for staff who cannot export. They see who handles it instead.',
      ],
      show: 'Switch Connection back to Online and watch the red cloud turn to Syncing, then Synced.',
      brief: 'Capture does not imply export. The rights are separate.',
      ask: 'Who can see, edit and export a lead captured by agency or host staff?',
    },
    lead: {
      title: 'The connection, not the scan',
      why: 'Every visit by this person sits under one contact.',
      say: ['Contact details fill in after sync. Until then the card says so, instead of showing empty fields.', 'A colleague’s scan of the same person appears in the same timeline.'],
      ask: 'How are notes and ratings from two colleagues merged?',
    },
    meet: {
      title: 'Meetings at the stand',
      why: 'The second job of stand staff: who is coming, and when.',
      say: ['Meetings booked by attendees land here, so the stand knows who to expect.'],
    },
    more: {
      title: 'Everything else, one tap away',
      why: 'Things staff need once a day do not take a place in the navigation.',
      say: ['Stand team and Settings are worked out. Event agenda and Floor plan point to the attendee journey.'],
      show: 'Open Stand team.',
    },
    team: {
      title: 'The stand as a team',
      why: 'Who is scanning, how many each, and who is offline with leads still on their phone.',
      say: [
        'The ranking is light motivation, not a report. The top scanner gets a small trophy.',
        '“Who sees what” is a simple example of permissions: everyone sees the stand’s leads, only the admin exports.',
      ],
      brief: 'Lead rights (capture, view, export) are granted separately.',
      ask: 'Should staff see each other’s numbers, or only their own and the stand total?',
    },
    settings: {
      title: 'Settings',
      why: 'A sketch of what stand staff would expect to control. Marked as concept.',
      say: ['Language and Sign out open real sheets. Sign out warns if leads are still not synced.'],
    },
    badge: {
      title: 'Staff badge',
      why: 'The same badge component the attendee has.',
      brief: 'Digital badge and QR scanning are both usable offline.',
    },
  },

  brand: {
    default: {
      title: 'Branding and layout',
      why: 'The organiser sets the look. The attendee sees one consistent app.',
      say: ['Change the theme in the left panel and watch what changes on the phone, and what does not.'],
    },
    home: {
      title: 'What stays familiar',
      why: 'Switch the theme and only brand surfaces change. Structure, sizes and contrast stay put.',
      say: [
        'The banner answers one question: where do I need to be next, and how long is the walk.',
        'The bottom navigation can be adjusted to the main jobs to be done. Three variants are in the left panel.',
        'The bell opens only notifications. The photo opens profile and settings. The two are never mixed.',
      ],
      show: 'Change the theme, then the “Shipped as” option. Tap the bell (it rings), then the photo.',
      brief: 'Native apps ship platform-, client- or event-branded. The web app is event-branded.',
      ask: 'If a brand colour makes the main button hard to read, do we correct it automatically or stop the organiser from publishing?',
    },
    desktop: {
      title: 'One configuration, two layouts',
      why: 'Desktop gets the full menu and a grid. Phone gets the short menu and one column.',
      say: ['The widget order is the same list on both. Only the layout differs.'],
      brief: 'Organisers set widgets per role, with separate mobile and desktop layouts.',
      ask: 'Does tablet need its own configuration, or does it inherit one of these?',
    },
    plan: {
      title: 'Schedule',
      why: 'Booked and suggested items look different, so a suggestion is never mistaken for a seat.',
      say: ['Three days, one timeline. Overlaps are called out next to the item that causes them.', 'A session added from For you appears here straight away.'],
      brief: 'My Event Plan holds confirmed items, suggestions and time conflicts.',
    },
    recs: {
      title: 'For you',
      why: 'People, sessions and paid placement are three separate blocks.',
      say: [
        'People are a slider: swipe, or use the dots. Connect turns into “Request sent”.',
        'Add to schedule turns into “In your schedule” with a link to see it. Every action shows that it worked.',
        'Each suggestion gives one plain reason. “Not interested” is always there.',
        'Promoted keeps its label and its own block. It never looks like a recommendation.',
      ],
      show: 'Connect with someone, add a session, then open Schedule.',
      brief: 'Directories list Promoted first, then Recommended by match score.',
      ask: 'Does “Not interested” hide one item, or change what is suggested next?',
    },
    badge: {
      title: 'Badge & Scan',
      why: 'One raised button, two directions: be scanned, or scan.',
      say: ['The QR always sits on white with a quiet zone, whatever the event colours are. Scanning reliability comes before brand.', 'This is the same screen the exhibitor’s camera sees in the first journey.'],
      show: 'Switch to Scan.',
      brief: 'Scan, plan, connections and badge come first on mobile.',
      ask: 'Is there still a printed badge, or is the phone the badge?',
    },
    ascan: {
      title: 'Attendees scan too',
      why: 'Scanning a stand connects the attendee with the company and a named contact.',
      say: ['The result names who you are now connected with and what you received, then offers a message.'],
      show: 'Wait for the read, then tap Message.',
      ask: 'What may an attendee scan (a stand, a person, a session), and what do they get back?',
    },
    chat: {
      title: 'From a scan to a conversation',
      why: 'The booked meeting is pinned on top of the chat.',
      say: ['Quick replies cover the three things people actually write before a meeting.'],
      show: 'Tap a quick reply and wait for the answer.',
      brief: 'One Messages inbox for chats, connection requests and meeting requests.',
    },
    inbox: {
      title: 'Messages',
      why: 'Chats, connection requests and meeting requests share one inbox.',
      say: ['A request is answered in place: Accept or Decline, with Undo. No separate screen.', 'Announcements are read-only, so nobody writes into the void.'],
      show: 'Accept the connection request, then open Portfolio from the profile.',
      brief: 'Connection and meeting requests with anti-spam rules; one Messages inbox.',
      ask: 'What are the anti-spam rules: a daily limit, or only people who match?',
    },
    portfolio: {
      title: 'Portfolio',
      why: 'One place for what I gathered: connections, collected items, requests, bookmarks.',
      say: ['Everything a scan or a tap promised earlier ends up here, so “saved to your connections” has somewhere to go.', 'Requests appear both here and in Messages. It is the same list, seen from two places.'],
      brief: 'One place for connections, collected items, requests and bookmarks (final name open).',
      ask: 'What should this area be called?',
    },
    notifs: {
      title: 'Notifications only',
      why: 'What happened, newest first. Nothing about the account lives here.',
      say: ['Each notification opens the thing it is about: the chat, the schedule, the announcement.'],
    },
    profile: {
      title: 'Profile and settings',
      why: 'Everything about me in one place, opened from my photo.',
      say: ['Name and role, interests and language can really be changed here. The badge updates with them.', 'Tap the photo to change it.', 'Privacy sits here in plain words: what an exhibitor gets when they scan me.'],
      show: 'Change the role, then open the badge.',
      ask: 'Which profile fields may an attendee edit, and which come locked from registration?',
    },
    interests: {
      title: 'Interests',
      why: 'Chosen at registration, editable at any time.',
      say: ['These drive the suggestions in For you, and every suggestion says which interest it came from.'],
      brief: 'Early in an event, recommendations lean on registration data.',
    },
    floor: {
      title: 'Floor plan is a concept',
      why: 'A top view and a 3D view drawn from one model.',
      say: [
        'This only shows what we could create on top of the map. It is not a redesign of the map engine.',
        'Areas have names, not hall numbers. Picking one draws the route from where you are.',
      ],
      show: 'Pick an area, then open the 3D view.',
      brief: 'The floor-plan engine itself is outside the scope of this work.',
      ask: 'What does the current map engine expose that a view like this could read?',
    },
    tour: {
      title: '3D view',
      why: 'The same hall, seen from inside.',
      say: ['You can fly between areas, look around, and double-tap any spot to zoom in or back out.', 'Exhibitor names sit on the stands and the gallery wall, so sponsors get a place in the view.', 'Concept only. It shows a direction, not a committed feature.'],
      show: 'Swipe the cards at the bottom, drag to look around, double-click a stand.',
    },
    menu: {
      title: 'More',
      why: 'The full menu behind the short one.',
      say: ['Shown only in the “Scan + More” navigation variant.'],
    },
  },
};

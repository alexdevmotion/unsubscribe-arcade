// Each sector has two opening formations, a dodge-only rush, a mixed squad and a boss.
export const SECTORS = [
  {
    name: 'The inbox', boss: 'Reply All', face: 'mail',
    waves: ['Push notifications', 'Inbox zero', 'Spam shower', 'Final reminder', 'Reply All'],
    remark: 'Hi again! Just circling back.',
    colors: ['#0b0831', '#29155a', '#8a36bc', '#fc6191'],
  },
  {
    name: 'The cloud', boss: 'The Watcher', face: 'eye',
    waves: ['Cookie consent', 'People you may know', 'Data leak', 'Private browsing', 'The Watcher'],
    remark: 'We value your privacy at $4.99.',
    colors: ['#040d32', '#063368', '#1768a6', '#16ead5'],
  },
  {
    name: 'The paywall', boss: 'Auto-Renew', face: 'credit',
    waves: ['Premium access', 'Hidden fees', 'Surge pricing', 'Free trial ends', 'Auto-Renew'],
    remark: 'You can cancel any time yesterday.',
    colors: ['#160a32', '#381245', '#972765', '#ff7939'],
  },
]

export const STORY = [
  {
    kicker: 'Sunday, 9:02 AM',
    heading: 'Free delivery!*',
    lines: [
      'Pip ordered a birthday donut for Gran. The delivery app took every Sunday for the next 400 years as payment.',
      'The cancel button is in orbit. Pip and Dot borrowed the bakery van.',
    ],
  },
  {
    kicker: 'Your request has been received',
    heading: 'One more thing',
    lines: [
      'Reply All sent back 84,000 copies of the same form. “To prove you are you, please find yourself in the cloud.”',
      'Dot found a file called Everyone. It was still recording.',
    ],
  },
  {
    kicker: 'Identity verified',
    heading: 'Please hold',
    lines: [
      'The file lists every stolen Sunday. Gran has been on hold since Tuesday. She’s learned the entire song.',
      'Only Auto-Renew can release the weekends. Time to pay billing a visit.',
    ],
  },
  {
    kicker: 'Sunday, 9:03 AM',
    heading: 'Plan canceled!',
    lines: [
      'Four hundred years of Sundays spilled back onto everyone’s calendars. Gran finally got her birthday donut.',
      'How did she spend the first free Sunday? Doing absolutely nothing. Pip and Dot joined her.',
    ],
  },
]

export const PERKS = {
  split: ['Reply all', 'Add two diagonal shots to each volley.', 'burst'],
  speed: ['Fast lane', 'Fire 25% more volleys per second.', 'bolt'],
  shield: ['Ad blocker', 'Start every wave with a free shield.', 'shield'],
  charge: ['Offline mode', 'Charge Do Not Disturb 60% faster.', 'moon'],
  slow: ['Bad Wi-Fi', 'Incoming spam moves 22% slower.', 'wifi'],
  pull: ['Cookie jar', 'Vacuum up treats from farther away.', 'donut'],
  life: ['Paid leave', 'Add one heart and patch up every pilot.', 'heart'],
  echo: ['Read receipt', 'Every shot can hit a second enemy.', 'mail'],
  buddy: ['Plus one', 'A little drone joins each pilot and fires.', 'drone'],
}

export const TREATS = [0, 5, 17, 36, 68, 110]
export const FORMS = [
  ['..b..b..', '.bbbbbb.', 'bbbbbbbb', 'bbbbbbbb'],
  ['.mbbbbm.', 'mbmbmbbm', '.bbbbbb.', '..mmmm..'],
  ['m.b..b.m', 'bmbbbmbb', '.mbbbbm.', 'mm.bb.mm', '..b..b..'],
  ['.cc..cc.', 'cbbccbbc', 'bbbbbbbb', '.mcmccm.'],
  ['..tcct..', '.ctbbtc.', 'tcbccbct', 'ccmm..cc'],
  ['.tctctct.', 'ctmmbmmtc', '.mttcttm.', '..cmmmc..'],
  ['.pcppcp.', 'ppmbbmpp', 'tbmppmbt', '.bt..tb.'],
  ['..tppt..', '.ppccpp.', 'mtpppptm', 'ptbttbtp', '..m..m..'],
  ['ptmptpmtp', '.tppmppt.', 'mppctcppm', '.ptmmmtp.', '..mtptm..'],
]

// A fresh "policy" governs each optional overtime cycle.
export const POLICIES = [
  ['Sponsored posts', 'Extra ads fall in pairs.'],
  ['Auto-forward', 'Alerts bounce off the sides.'],
  ['Flash sale', 'Faster spam. Double donut points.'],
]

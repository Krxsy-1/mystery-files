// Story mode: six chapters. "trait" clues narrow the line-up. "proof" items are shown to a witness who is lying.
const T = (k, v, not) => ({ k, v, not });
export const CHAPTERS = [
  {
    id: 1, title: 'Who thief my wazza?', room: 'parlour', place: 'House party, 1:15 am',
    letter: ['Twenty people entered that house party. Hugo dropped his wazza for two minutes. Fourteen had already gone home. Six were still inside.', 'One of them is breathing mango ice as we speak.'],
    suspects: ['otto', 'rosa', 'bashir', 'tunde', 'colette', 'viktor'], culprit: 'rosa',
    evidence: [
      { id: 'hair', name: 'A long black hair', text: 'On the chair where Hugo sat. Hugo’s hair is ginger.', clue: 'The thief has black hair', test: T('hair', 'black') },
      { id: 'captag', name: 'A cap tag', text: 'Freshly cut and dropped on the floor. Somebody came out tonight in a new cap.', clue: 'The thief wears a hat', test: T('hat', 'none', true) },
      { id: 'suya', name: 'A plate of suya', text: 'Still warm, inside the parlour. The man serving it was meant to be outside.', proof: true },
      { id: 'charger', name: 'A wazza charger', text: 'Under the pillow in Colette’s room. The wazza is gone, but it was here.', proof: true },
    ],
    interviews: [
      { who: 'bashir', hello: 'Good evening, detective. I just dey my own.', qa: [['Who invited you?', 'Tunde. He say make I come chop, so I come chop.'], ['Where were you all night?', 'Me? I dey outside with the suya all night. I no enter parlour.'], ['Do you vape?', 'Me? My mama go pursue me from house.']], lie: 1, proof: 'suya', crack: 'Okay, I enter. NEPA take light. I only see long tie bend down for that chair.', clue: 'The thief wears a long tie', test: T('neck', 'tie') },
      { who: 'colette', hello: 'This is my house, detective. Shoes off, please.', qa: [['How many people came?', 'I invited eight. Twenty came. One brought his own cooler.'], ['Did anybody enter your room?', 'Nobody entered my room. I locked it myself.'], ['Where was Hugo sitting?', 'On the brown chair. He has gone back to it. He is grieving.']], lie: 1, proof: 'charger', crack: 'Somebody begged me to charge something. I didn’t ask what. No bow tie, that one I’m sure.', clue: 'The thief does not wear a bow tie', test: T('neck', 'bow', true) },
    ],
    confession: 'I drive all of una come. I go drive all of una go. Nobody even offer me one puff.',
    headline: 'Mango ice suspect arrested', paper: ['Rosa Vidal, a chauffeur, was caught at dawn with a wazza that is not her own. Hugo and the wazza have been reunited.', 'An anonymous page called The Magpie posted the full story ten minutes before the arrest. There was a feather on the chair.'],
  },
  {
    id: 2, title: 'Who chop my remaining chickwizz?', room: 'kitchen', place: 'Regal Hotel kitchen, 6:20 am',
    letter: ['Ngozi kept half a chickwizz in the hotel fridge, with her name on the nylon. By morning, only the nylon remained.', 'Six people had the run of that kitchen last night. She has not spoken since. She is just looking at the fridge.'],
    suspects: ['percy', 'colette', 'greta', 'ada', 'tunde', 'viktor'], culprit: 'percy',
    evidence: [
      { id: 'button', name: 'A red coat button', text: 'In the bin, inside the empty chickwizz box. The thread is still on it.', clue: 'The thief wears a red coat', test: T('coat', 'red') },
      { id: 'cloth', name: 'A greasy lens cloth', text: 'Pepper sauce on one side. It cleans clear glass, not sunglasses.', clue: 'The thief wears clear glasses', test: T('eyes', 'glasses') },
      { id: 'setlist', name: 'Greta’s set list', text: 'Signed off at 11 pm. The show ended two hours before the chickwizz did.', proof: true },
      { id: 'key', name: 'The kitchen key', text: 'Left in the cold room door. This is the hotel’s own key.', proof: true },
    ],
    interviews: [
      { who: 'greta', hello: 'Darling, I have eleven minutes and a sore throat.', qa: [['Do you eat chickwizz?', 'I am an artist. I eat grilled fish and regret.'], ['Where were you at 1 am?', 'On stage. The show did not finish till two. Ask my knees.'], ['Did you hear anything?', 'Only applause.']], lie: 1, proof: 'setlist', crack: 'Fine. I came down for ice. Somebody was bending inside that fridge like a mechanic. When he stood up, I saw a bow tie, with sauce on it.', clue: 'The thief wears a bow tie', test: T('neck', 'bow') },
      { who: 'colette', hello: 'Twice in one month, detective. I will start charging you rent.', qa: [['Who can open the kitchen?', 'Only me. That key has never left my pocket.'], ['Is the fridge for guests?', 'The fridge is for people with sense. So, no.'], ['How is Ngozi?', 'She held the nylon for one hour. We had to collect it from her.']], lie: 0, proof: 'key', crack: 'I gave somebody the key to get warm water. An elderly person, grey hair and everything. I was raised to respect elders. You see my life?', clue: 'The thief has grey hair', test: T('hair', 'grey') },
    ],
    confession: 'I only wan taste am. Then I taste am finish. At my age, you no go leave half chickwizz for fridge and call it theft.',
    headline: 'Elder statesman of theft', paper: ['Percy Flint, 67, was arrested on Thursday with pepper sauce on his bow tie. He asked if there was any drink.', 'The Magpie page posted a photo of the empty nylon at 1:15 am. Nobody had found it yet.'],
  },
  {
    id: 3, title: 'Ah, my babe dey cheat on me?', room: 'laundry', place: 'Tunde’s flat, 1:35 am',
    letter: ['Rosa called Tunde. “Baby, I hook for washing machine. I don call plumber.” He rushed home and met the plumber straffing her. The man jumped the window before Tunde could see his face.', 'We checked the washing machine. It is not even plugged in. Find me this plumber.'],
    suspects: ['hugo', 'otto', 'bashir', 'viktor', 'percy'], culprit: 'hugo',
    evidence: [
      { id: 'gingerhair', name: 'A ginger hair', text: 'On the pillow. Tunde has black hair, and so does Rosa.', clue: 'The plumber has ginger hair', test: T('hair', 'ginger') },
      { id: 'hatring', name: 'A clean ring in the dust', text: 'On top of the washing machine. He took off his hat first, like a gentleman.', clue: 'The plumber wears a hat', test: T('hat', 'none', true) },
      { id: 'gatebook', name: 'The gate book', text: 'Bashir’s handwriting. “1:05 am, plumber, no tools.”', proof: true },
      { id: 'complaint', name: 'A noise complaint', text: 'From Percy, the landlord. Written at 1:20 am, underlined three times.', proof: true },
    ],
    interviews: [
      { who: 'bashir', hello: 'Good evening. I just dey my own, as usual.', qa: [['Who came in tonight?', 'Nobody passed my gate. Not even mosquito.'], ['Do you know Rosa?', 'She greets me well. I don’t want trouble.'], ['Do you know Tunde?', 'He doesn’t greet me well.']], lie: 0, proof: 'gatebook', crack: 'I write am, abeg. Plumber without spanner. I ask am where your tools dey, he say “inside”. He get full beard, that one.', clue: 'The plumber has a beard', test: T('face', 'beard') },
      { who: 'percy', hello: 'Whatever it is, it is not covered by the rent.', qa: [['Is the plumbing bad?', 'My pipes are perfect. It is the tenants that leak.'], ['Did you hear anything?', 'Nothing. I was asleep by nine with cotton wool in my ears.'], ['Who fixes things here?', 'The estate plumbers. They wear blue, and they never come the same day.']], lie: 1, proof: 'complaint', crack: 'Of course I heard. The whole street heard. He ran past my window with one slipper. I can tell you his coat was not blue, so he was not from the estate.', clue: 'The plumber does not wear a blue coat', test: T('coat', 'blue', true) },
    ],
    confession: 'I no be plumber. I no even get spanner. I paint sunflowers. She said come and look at the pipe, and I am a very curious person.',
    headline: 'Plumber had no spanner', paper: ['Hugo Pell, a painter, has admitted that he has never fixed a pipe. The washing machine is in good health.', 'Tunde is staying with friends. The Magpie page announced the breakup at 1:10 am, before he got home.'],
  },
  {
    id: 4, title: 'Who leak the group chat?', room: 'hostel', place: 'Boys’ room, 2:40 am',
    letter: ['The group is called “Boys Only (No Leaks)”. It has six members. By 2:40 am, all their girlfriends had the screenshots.', 'Three relationships are gone and one engagement is under review. One of the six did this. They are all in that room, and nobody is talking.'],
    suspects: ['viktor', 'hugo', 'tunde', 'percy', 'otto', 'bashir'], culprit: 'viktor',
    evidence: [
      { id: 'greyhair', name: 'A short grey hair', text: 'On the laptop the screenshots were sent from.', clue: 'The leaker has grey hair', test: T('hair', 'grey') },
      { id: 'comb', name: 'A tiny comb', text: 'Too small for a head. This one is for a moustache.', clue: 'The leaker has a moustache', test: T('face', 'moustache') },
      { id: 'lastseen', name: 'Tunde’s phone', text: 'The lock screen says it all. “Last seen today at 2:31 am.”', proof: true },
      { id: 'chatlog', name: 'A printed chat', text: 'Hugo sent 214 messages today. The last one says “delete this”.', proof: true },
    ],
    interviews: [
      { who: 'tunde', hello: 'My guy, this is not a good time. My phone is ringing and I know who it is.', qa: [['What was in the chat?', 'Football. Bible verses. Mostly Bible verses.'], ['Were you awake at 2:30?', 'Me? I don sleep since ten. I was even snoring.'], ['Who is the admin?', 'We don’t have admin. We have brotherhood. We had.']], lie: 1, proof: 'lastseen', crack: 'Okay, I was online. My light was off. Somebody sat at that laptop, typing with one finger. His long tie kept touching the keyboard.', clue: 'The leaker wears a long tie', test: T('neck', 'tie') },
      { who: 'hugo', hello: 'I would like to say that I was hacked.', qa: [['Are you active in the group?', 'Me? I muted that group since January. I don’t even read it.'], ['Did your girlfriend see it?', 'Which one? No. Don’t write that.'], ['Who do you suspect?', 'Whoever is calm. Look for the calm one.']], lie: 0, proof: 'chatlog', crack: 'I type a lot when I am nervous. Fine. When I came out to beg everybody to delete, one of us was already dressed to go out. Hat and all. By 2:30 am!', clue: 'The leaker wears a hat', test: T('hat', 'none', true) },
    ],
    confession: 'I no leak am. I sell am. There is a difference. Five thousand per screenshot, and the voice notes were extra.',
    headline: 'No leaks, one salesman', paper: ['Viktor Lenz sold 46 screenshots to six customers before 2:40 am. He offered our reporter a discount.', 'His biggest buyer was the Magpie page, which paid in full and asked for more.'],
  },
  {
    id: 5, title: 'Who steal my jerry can of fuel?', room: 'compound', place: 'Percy’s compound, 5:15 am',
    letter: ['There is fuel scarcity. Percy queued for six hours to fill 25 litres. He put the jerry can beside the gen and slept with one eye open. It was the wrong eye.', 'This morning only the cover is there. Somebody in this compound has light, and it is not Percy.'],
    suspects: ['ingrid', 'ada', 'otto', 'bashir', 'colette', 'ngozi'], culprit: 'ingrid',
    evidence: [
      { id: 'blonde', name: 'A blonde hair', text: 'Caught in the thread of the jerry can cover.', clue: 'The thief has blonde hair', test: T('hair', 'blonde') },
      { id: 'hose', name: 'A length of hose', text: 'Used to pull the fuel out by mouth. Lip balm on the end, and not one hair. No beard or moustache did this.', clue: 'The thief has no beard or moustache', test: T('face', 'none') },
      { id: 'fuelnote', name: 'A black market receipt', text: 'Signed by Otto at 3:10 this morning. “21 litres. No refund. You no see me.”', proof: true },
      { id: 'candle', name: 'A burnt candle', text: 'From Colette’s window. Still soft. Her flat had no light last night.', proof: true },
    ],
    interviews: [
      { who: 'otto', hello: 'I fix engines. What goes inside them is not my business.', qa: [['Do you sell fuel?', 'With this scarcity? If I had fuel, would I be trekking?'], ['Where were you at three?', 'In bed. I have not touched fuel since Sunday.'], ['Is Percy your friend?', 'Percy owes me for two carburettors. So, no.']], lie: 1, proof: 'fuelnote', crack: 'I bought it, okay? Somebody brought it to my window at three, asking me to measure it. Big scarf up to the nose, like harmattan. In this heat!', clue: 'The thief wears a scarf', test: T('neck', 'scarf') },
      { who: 'colette', hello: 'Detective. We must stop meeting like this. It is bad for bookings.', qa: [['Did you have light last night?', 'All night. My inverter is very strong. I even ironed.'], ['Did you see anybody?', 'I mind my business. It is a big business.'], ['How do you find Percy’s gen?', 'Loud. It sings like someone is owing it.']], lie: 0, proof: 'candle', crack: 'There is no inverter. I was at the window with a candle, fanning myself. Somebody crossed the compound carrying something heavy, in a woolly hat.', clue: 'The thief wears a woolly hat', test: T('hat', 'beanie') },
    ],
    confession: 'One week without light. Every night I hear your gen dey sing, and I vex. I only wanted to charge my phone. Then I remembered the fridge. Then the fan.',
    headline: 'Light restored, dignity not', paper: ['Ingrid Holm took 25 litres and used four. She sold the rest at a price we cannot print.', 'The Magpie page knew the amount to the last litre. The students we asked say it has started posting about them too.'],
  },
  {
    id: 6, title: 'Who dey run the school anonymous page?', room: 'lab', place: 'Campus computer lab, 11:30 pm',
    letter: ['At midnight yesterday, the Magpie page posted a student’s private pictures. She is 22, she is one of ours, and she did nothing wrong. We have had the post taken down. I want the person who put it up.', 'Every page needs an admin, and this one logs in from the computer lab. You have closed five cases for me. That page was early to all of them. Finish it.'],
    suspects: ['ada', 'otto', 'colette', 'tunde', 'bashir', 'greta'], culprit: 'ada',
    evidence: [
      { id: 'blackhair', name: 'A black hair', text: 'Between the keys of the computer the page logs in from.', clue: 'The admin has black hair', test: T('hair', 'black') },
      { id: 'redwool', name: 'A scrap of red wool', text: 'Torn on the window catch. Somebody leaves this way when the lab is locked.', clue: 'The admin wears a red coat', test: T('coat', 'red') },
      { id: 'flash', name: 'A flash drive', text: 'Tunde’s name is on it. The computer says it was used here at nine tonight.', proof: true },
      { id: 'notif', name: 'Greta’s phone', text: 'She left it charging. “You and 61 others follow The Magpie. Turn off post alerts?”', proof: true },
    ],
    interviews: [
      { who: 'tunde', hello: 'After what that page did to me? I hope you catch them.', qa: [['When did you get here?', 'Just now, with everybody. I have not been in this lab since first year.'], ['Do you know who runs it?', 'If I knew, you would not need to be here.'], ['Why do you think they do it?', 'For likes. People will burn your house for likes.']], lie: 0, proof: 'flash', crack: 'I came at nine to delete what they posted about me. Somebody was already on that computer, wrapped in a scarf, typing without looking at the keys. She asked me how I was feeling. She was taking notes.', clue: 'The admin wears a scarf', test: T('neck', 'scarf') },
      { who: 'greta', hello: 'I teach voice here on Fridays. I have nothing to do with the internet.', qa: [['Do you know the page?', 'I have never opened it in my life. My students talk, I close my ears.'], ['Do you know the girl?', 'She sings alto. She has not come to class. I am not joking today, detective.'], ['Did anybody ask you about her?', 'Everybody asks. Nobody asks if she is fine.']], lie: 0, proof: 'notif', crack: 'I follow it. We all follow it, and I am ashamed. A young woman told me on Thursday that something big was coming. She pushed up her glasses and smiled. I should have asked her what.', clue: 'The admin wears clear glasses', test: T('eyes', 'glasses') },
    ],
    confession: 'Una dey click am. I only dey post am. Five stories, and everybody laughed. I thought this was one more. Then I saw her sit down on the floor in the corridor, and I still did not delete it.',
    headline: 'We got this one wrong', paper: ['Ada Okafor, a reporter for this paper, ran the Magpie page. She has been handed to the police and the university. The pictures are gone and the page is closed.', 'The student is back in class. To the 9,000 people who opened that post: she did nothing wrong. You had a choice too.'],
  },
];
export const fits = (s, t) => (s[t.k] === t.v) !== !!t.not;

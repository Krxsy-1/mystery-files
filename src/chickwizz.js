// "Who chop my remaining chickwizz?" The clues here are never explained to the player.
// Times and people are also written as plain data (TRUTH), so a test can prove that only one person could have done it.
export const EVIDENCE = [
  { id: 'cbutton', name: 'A red button', place: 'bin', text: 'It was inside the box, under the greasy paper. The thread is torn, not cut.' },
  { id: 'cfridge', name: 'The fridge log', place: 'fridge', text: 'This fridge remembers every time the door opens: 11:25 pm, 12:48 am, 1:12 am, 6:20 am.', times: [['11:25 pm', 'The fridge door opened.'], ['12:48 am', 'The fridge door opened.'], ['1:12 am', 'The fridge door opened again.']] },
  { id: 'ccloth', name: 'A lens cloth', place: 'stove', text: 'Somebody hid it inside a pot. It is for cleaning glasses, and it smells of pepper sauce.' },
  { id: 'cset', name: 'Greta’s set list', place: 'cold', text: 'Signed “Finished, 11:00 pm”. The whole hotel says they heard singing until two.', times: [['11:00 pm', 'Greta’s show ended, says her own set list.']] },
  { id: 'cglass', name: 'A glass with lipstick', place: 'cold', text: 'Honey and warm water, in the coldest room in the hotel. Somebody was looking after a throat.' },
  { id: 'ckey', name: 'The kitchen key', place: 'pass', text: 'Colette ties a tag on it and writes the times. “Out 12:40. In 1:00.” There is no name.', times: [['12:40 am', 'The kitchen key went out.'], ['1:00 am', 'The kitchen key came back.']] },
  { id: 'cnote', name: 'An envelope', place: 'pass', text: '“Ngozi. ₦5,000 for the chickwizz. Final offer. V.” The money is still inside.' },
  { id: 'cgate', name: 'The gate book', place: 'wash', text: 'Bashir’s handwriting. “12:46 to 12:55, Viktor, waiting for rider. 1:10, Ada enter.”', times: [['12:46 am', 'Viktor stood at the gate until 12:55.'], ['1:10 am', 'Ada came in through the gate.']] },
  { id: 'ccalls', name: 'Tunde’s call log', text: 'Rosa, 12:30 to 1:05. Thirty-five minutes without a break.', times: [['12:30 am', 'Tunde was on a call with Rosa until 1:05.']] },
];
/** Things people told you. They can be used as proof too. */
export const WORDS = [
  { id: 'tngozi', name: 'Ngozi’s word', who: 'ngozi', text: 'She taped the box shut at 11:25 pm, alone, then locked the kitchen.', times: [['11:25 pm', 'Ngozi taped the box shut and locked the kitchen.']] },
  { id: 'tasked', name: 'Ngozi’s list', who: 'ngozi', text: 'Viktor offered money for it. Percy begged for one bite, and she refused.' },
  { id: 'tcolette', name: 'Colette’s word', who: 'colette', text: 'She gave the key to an elderly person at 12:40. Nobody locked the kitchen after.' },
  { id: 'tgreta', name: 'Greta’s word', who: 'greta', text: 'She was hiding in the cold room. At 12:48 she saw a bow tie at the fridge, not the face.', times: [['12:48 am', 'Greta saw a bow tie at the fridge.']] },
];
export const PLACES = [['fridge', 'Fridge'], ['bin', 'Bin'], ['stove', 'Stove'], ['pass', 'Table'], ['cold', 'Cold room'], ['wash', 'Sink']];
/** Three hints for each clue, from a nudge to the exact spot. */
export const HINTS = {
  cbutton: ['Whoever ate it had to throw the box somewhere.', 'Try the bin.', 'Lift the lid of the box, then the greasy paper.'],
  cfridge: ['Something in this room keeps time better than any witness.', 'Try the fridge.', 'Look at the small screen above the shelves.'],
  ccloth: ['Not everything in a pot is food.', 'Try the stove.', 'Take the lid off the pot on the right.'],
  cset: ['One room here is too quiet.', 'Try the cold room.', 'Open the door. There is paper on the carton.'],
  cglass: ['Somebody was comfortable where nobody should be.', 'Try the cold room.', 'Open the door and look beside the paper.'],
  ckey: ['Colette writes everything down.', 'Try the table.', 'It is lying beside the plates.'],
  cnote: ['Somebody wanted it badly enough to pay.', 'Try the table.', 'Pull the drawer.'],
  cgate: ['Bashir came in for tea this morning. He forgot something.', 'Try the sink.', 'It is lying open on the counter.'],
};

export const PEOPLE = ['ngozi', 'percy', 'colette', 'greta', 'ada', 'tunde', 'viktor'];
/** qa: [question, answer, what you learn]. shows: what happens when you put a piece of evidence in front of them. */
export const TALK = {
  ngozi: { hello: 'I wrote my name on it. In capital letters.', calm: 'I don’t know that one. I only know what I lost.',
    qa: [['When did you last see it?', '11:25. I taped the box shut myself, put it in the nylon, and locked the kitchen. I was alone. Then I gave Colette the key.', 'tngozi'], ['Did anybody ask you for some?', 'Two people. Viktor offered me money, like it was land. Percy begged me for one bite. I told him, old man, buy your own.', 'tasked'], ['Who do you suspect?', 'Everybody. Even you. Where were you by one?']],
    shows: { cbutton: 'That was not in the box when I taped it. I checked my chicken very well.', cnote: 'I told him no. Then he left money there like I am a vending machine.' } },
  percy: { hello: 'Good morning. Is there breakfast?', calm: 'What is that one? My eyes are old.',
    qa: [['Where were you around one?', 'Me? I dey sleep since ten. With cotton wool for my ear.'], ['Do you like chickwizz?', 'At my age? My doctor go slap me.'], ['Is your coat missing a button?', 'This coat is older than you. It is missing many things.']],
    shows: { cbutton: 'Red button? Three of us get red coat for this place. Ask the others.', ccloth: 'Fine cloth. Greta wears glasses too, you know.', ckey: 'I don’t need a key to sleep.', tasked: 'So I asked. Is asking a crime? She could have said no nicely.' } },
  colette: { hello: 'Detective. I will start charging you rent.', calm: 'I don’t know anything about that, and I would like it off my table.',
    qa: [['Who had the kitchen key?', 'Me. That key has never left my pocket.'], ['Were you awake?', 'I sleep by midnight, like somebody with sense.'], ['Would you eat a guest’s food?', 'I own a hotel. If I want chicken, chicken comes to me.']],
    shows: { ckey: { text: 'Okay! At 12:40 an elderly person came to beg me for the key. For warm water. I was raised to respect elders. It came back at one, and this morning I found the door open. Nobody locked it.', learn: 'tcolette', crack: true }, cbutton: 'My coat is yellow, detective. It is not a mystery coat.' },
    after: ['Which elder?', 'It was dark and I was wearing my bonnet. We have three old people in this hotel. I am not adding gossip to my problems.'] },
  greta: { hello: 'Darling, I have eleven minutes and a sore throat.', calm: 'How ugly. Is it for me?',
    qa: [['Where were you around one?', 'On stage. The show did not finish till two. Ask my knees.'], ['Did you see anybody?', 'Only my public.'], ['Do you eat chickwizz?', 'I am an artist. I eat grilled fish and regret.']],
    shows: { cset: { text: 'So it finished at eleven. After that there was an encore. A long one. You can’t prove I was not singing.', step: true }, cglass: { need: 'cset', early: 'Many women wear lipstick, darling. I was on stage.', text: 'Stop. It was a recording. My voice has been gone since Tuesday. I pressed play and hid in the cold room, so nobody would know. At 12:48 somebody came in and ate it standing up. I did not see a face. I saw a bow tie, shaking with joy.', learn: 'tgreta', crack: true }, ccloth: 'I use silk, darling.' },
    after: ['Who wears a bow tie here?', 'Percy, Tunde and Colette. It is a hotel full of waiters who are not waiters.'] },
  ada: { hello: 'Good morning. Off the record, or on it?', calm: 'Interesting. Can I take a picture of that?',
    qa: [['Where were you around one?', 'Outside. I reached here after one, when it was already bones.'], ['Who told you about it?', 'People tell me things. It’s a gift.'], ['Is your coat missing a button?', 'I lost one in a bus last week. You can print that.']],
    shows: { cfridge: '1:12? Maybe it opened by itself. Fridges are emotional.', cgate: 'You see? 1:10. I was late for my own story.', cbutton: 'Red, yes. So is Tunde’s coat. So is Percy’s.' } },
  tunde: { hello: 'My guy, I can’t even afford my own food. How will I steal another person’s?', calm: 'I don’t know what that is, and I’m not ready to learn.',
    qa: [['Where were you around one?', 'On the phone. Rosa was explaining herself, from 12:30 till after one.'], ['Can you prove it?', 'Take my phone. 12:30 to 1:05. She talked. I cried.', 'ccalls'], ['Is your coat missing a button?', 'I borrowed this coat. It came with problems.']],
    shows: { cbutton: 'It looks like mine. It looks like Ada’s too. I’m begging you, don’t start.', tgreta: 'Bow tie? I’m wearing one, yes. But I was on the phone, crying.' } },
  viktor: { hello: 'If it was stolen, it was undervalued.', calm: 'I would not pay for that.',
    qa: [['You offered money for it?', 'Five thousand naira. It was generous. Chicken loses value every hour.'], ['Where were you around one?', 'At the gate, waiting for my own order. The rider was late. I have feelings about it.'], ['Did you borrow the key?', 'I don’t borrow. I acquire.']],
    shows: { cnote: 'My handwriting, yes. Wanting is not a crime. Ask any museum.', cgate: 'You see? 12:46 to 12:55. I stood there like a security man.' } },
};

export const SUSPECTS = ['percy', 'colette', 'greta', 'ada', 'tunde', 'viktor'];
export const WHY = [['share', 'Ngozi refused to share it'], ['money', 'It was worth money'], ['story', 'It would make a good story'], ['rule', 'It broke a kitchen rule']];
export const WHEN = [['1125', '11:25 pm'], ['1248', '12:48 am'], ['112', '1:12 am'], ['620', '6:20 am']];
export const ANSWER = { who: 'percy', why: 'share', when: '1248' };
/** What an innocent person says when you accuse them. */
export const INNOCENT = {
  viktor: 'I was at the gate until 12:55. It is written down. In pen.', ada: 'The gate opened for me at 1:10. It was already eaten by then. Whoever did it.', tunde: 'I was on the phone from 12:30 to 1:05. Crying. You have the call log!',
  colette: 'My coat is yellow, detective. You found a red button. Please.', greta: 'My coat is yellow, darling. The button is red. Even I can see that, and I am not wearing my good glasses.',
};
/** The argument with Percy. One right answer at each step. Near misses cost nothing, because they are fair thinking. */
export const DUEL = [
  { say: 'Me? I dey sleep since ten. With cotton wool for my ear. Who wan drag old man?', accept: 'tcolette',
    near: { ckey: 'Key dey write name now? That tag only get time.', tgreta: 'Bow tie? Tunde wears one. Colette wears one. Go and drag them.', cbutton: 'Three red coats dey this hotel. Pick another one.', cfridge: 'So fridge open. I say I dey sleep.' } },
  { say: 'An elder? Viktor dey gate. Greta dey cold room. So na me remain, abi? Okay. I go kitchen. For warm water. Water na crime? I no touch that fridge.', accept: 'ccloth',
    near: { cfridge: 'Fridge open, yes. Fridge talk who open am?', tgreta: 'She saw a tie. A tie can stand near a fridge.', cbutton: 'Maybe that one is Tunde’s. Ask him.', tasked: 'I asked for one bite. She said no. I went to bed. With sadness.' } },
  { say: 'That cloth? I use am clean table. Anyway, Greta wears glasses like mine. Ask her! She was the one hiding there in the dark.', accept: 'cbutton',
    near: { tgreta: 'She will defend herself now. Of course.', cglass: 'So she was there. Thank you. Arrest her.', cset: 'So she lied. Thank you. Arrest her.' } },
  { say: 'Greta’s coat is yellow. Yes. Okay. The button is mine. It fell when I greeted Ngozi, before she closed the box. You see? No case.', accept: 'tngozi',
    near: { cbutton: 'I have already told you it’s mine. Are you all right?', cfridge: 'That is the fridge. We are talking about my button.' } },
];
export const FAIL = 'Hm. That one no concern me, small detective.';
export const CONFESSION = 'I only wan taste am. Then I taste am finish. I begged her for one bite. One. She said, old man, buy your own. So I stood up straight in that kitchen, and I chewed it slowly, with respect.';
export const DENIAL = 'You know what? I want my lawyer. And my tea. You have a cloth and a button. I have white hair and a sad face. Let us see who they believe.';

/* ---------- for the test: what is true of each suspect ---------- */
export const TRUTH = {
  redCoat: ['percy', 'ada', 'tunde'], bowTie: ['percy', 'colette', 'tunde'], elder: ['percy', 'viktor', 'greta'], clearGlasses: ['percy', 'ada', 'greta'],
  awayAt1248: ['viktor', 'ada', 'tunde'],
};

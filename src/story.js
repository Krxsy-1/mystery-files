// Story mode: six chapters. "trait" clues narrow the line-up. "proof" items are shown to a witness who is lying.
const T = (k, v, not) => ({ k, v, not });
export const CHAPTERS = [
  {
    id: 1, title: 'The Midnight Roadster', room: 'garage', place: 'Motor museum, 11:58 pm',
    letter: ['Someone took the 1961 roadster out at midnight with the headlights off. By dawn it was back, engine still warm. There was a feather on the driver’s seat, placed where we would find it.', 'Six people had a reason to be near that garage, and at least two of them will lie to your face. Search it before somebody cleans it. Then bring me the driver.'],
    suspects: ['otto', 'rosa', 'bashir', 'tunde', 'colette', 'viktor'], culprit: 'rosa',
    evidence: [
      { id: 'hair', name: 'A long black hair', text: 'Caught in the stitching of the driver’s headrest. Someone wiped down the wheel and missed this.', clue: 'The driver has black hair', test: T('hair', 'black') },
      { id: 'hatbox', name: 'A dented hat box', text: 'Kicked under the workbench, lid crushed, nothing inside. Whoever hid it walked out wearing the hat.', clue: 'The driver wears a hat', test: T('hat', 'none', true) },
      { id: 'ticket', name: 'A gate ticket', text: 'Stamped at the main gate at 11:52 pm. The gate was supposed to be locked. Somebody opened it.', proof: true },
      { id: 'glass', name: 'A champagne glass', text: 'Engraved with the crest of the Regal Hotel. The rim is still wet. Somebody from the bar stood here in the dark and finished a drink.', proof: true },
    ],
    interviews: [
      { who: 'bashir', hello: 'Nine years on that gate, detective. Ask what you came to ask.', qa: [['Where were you at midnight?', 'At my post. I left once, to feed the cat. She is the only one who comes when I call.'], ['Was the gate open?', 'Locked from ten until morning. Nobody came through. Write that down.'], ['Do you know cars?', 'I know what one sounds like when the driver does not want to be heard.']], lie: 1, proof: 'ticket', crack: 'All right. Eight minutes to twelve, I opened it. I was told to look at the ground, and I did. All I saw was a long tie blowing over one shoulder.', clue: 'The driver wears a long tie', test: T('neck', 'tie') },
      { who: 'colette', hello: 'I have a hotel full of people who pay me not to talk to you. Be quick.', qa: [['Were you at the museum?', 'To collect a painting for the lobby. I was gone by nine. I do not like that building after dark.'], ['Did any of your guests go out?', 'Nobody left my bar before one in the morning. Not a guest, not a glass.'], ['Who drives you home?', 'I walk. Four minutes. Lately it feels longer, as if somebody is keeping pace.']], lie: 1, proof: 'glass', crack: 'That is mine. It left my bar at half past eleven, in somebody’s hand, and I was afraid to ask whose. I will give you this much. There was no bow tie. I notice a bow tie.', clue: 'The driver does not wear a bow tie', test: T('neck', 'bow', true) },
    ],
    confession: 'Eleven years I have driven that man, and he has never once asked my name. Then a key came in the post, with a feather. Somebody knew exactly how tired I was.',
    headline: 'Who sent the key?', paper: ['Rosa Vidal, a chauffeur, confessed at first light to taking the roadster. She did not plan it alone. Someone chose her, posted her the key and waited.', 'Police will not name that person. This paper understands there will be another theft, and that it will be a teapot.'],
  },
  {
    id: 2, title: 'The Emerald Teapot', room: 'tearoom', place: 'Regal Hotel, 4:20 pm',
    letter: ['The Regal’s emerald teapot vanished during afternoon tea, with the tea still in it. There was another feather in the saucer.', 'The evening paper seemed to know about it early. Find out who poured themselves a teapot.'],
    suspects: ['percy', 'colette', 'greta', 'ada', 'tunde', 'viktor'], culprit: 'percy',
    evidence: [
      { id: 'button', name: 'A red coat button', text: 'Under the cake trolley, with the thread still attached.', clue: 'The thief wears a red coat', test: T('coat', 'red') },
      { id: 'cloth', name: 'A lens cloth', text: 'Folded in a teacup. It smells of peppermint and has polished clear glass, not dark.', clue: 'The thief wears clear glasses', test: T('eyes', 'glasses') },
      { id: 'stub', name: 'An opera ticket stub', text: 'Greta’s own matinee. It ended at two, so she had plenty of time to be here.', proof: true },
      { id: 'key', name: 'The cabinet key', text: 'Baked into a scone. The teapot cabinet was opened with the hotel’s own key.', proof: true },
    ],
    interviews: [
      { who: 'greta', hello: 'Darling, I have eleven minutes and a sore throat.', qa: [['Did you take tea at the Regal?', 'I take tea everywhere. It takes to me.'], ['Were you there at four?', 'At four I was on stage, dying beautifully. The matinee ran until six.'], ['What do you make of the teapot?', 'Vulgar. I adore it.']], lie: 1, proof: 'stub', crack: 'Fine. I was at the corner table. I saw the back of somebody leaving very slowly, the way you walk with hot tea. There was a bow tie in the mirror.', clue: 'The thief wears a bow tie', test: T('neck', 'bow') },
      { who: 'colette', hello: 'Twice in one month, detective. I shall start charging you rent.', qa: [['Who can open the cabinet?', 'Only me. The key has never left my pocket.'], ['Is the teapot insured?', 'For more than the hotel. Do not read anything into that.'], ['Who served tea?', 'I did. We are short of waiters and long on scones.']], lie: 0, proof: 'key', crack: 'I lent it out. Somebody offered to value the teapot, very politely. An older sort of person, with grey hair.', clue: 'The thief has grey hair', test: T('hair', 'grey') },
    ],
    confession: 'I valued it at nothing so that I could afford it. Then a note came, with a feather, telling me which day the cabinet would be easiest. I do wish I had not brought the tea.',
    headline: 'Dealer in hot water', paper: ['Percy Flint, antique dealer, was arrested on Thursday with a teapot under his coat and tea down his trousers.', 'The so called Magpie remains at large. Our reporter was first on the scene. Again.'],
  },
  {
    id: 3, title: 'The Forged Sunflower', room: 'gallery', place: 'City gallery, 7:05 am',
    letter: ['The gallery’s most famous sunflower is a copy. The paint is still wet. The real one left in the night, and a feather is stuck to the frame.', 'Somebody in this town paints very well. Find them.'],
    suspects: ['hugo', 'greta', 'ingrid', 'otto', 'ada', 'bashir'], culprit: 'hugo',
    evidence: [
      { id: 'fringe', name: 'A striped wool fringe', text: 'Trapped in the back of the frame when it was hung again.', clue: 'The forger wears a scarf', test: T('neck', 'scarf') },
      { id: 'sleeve', name: 'A yellow thread', text: 'Stuck in the wet varnish. It is coat wool, not paint.', clue: 'The forger wears a yellow coat', test: T('coat', 'yellow') },
      { id: 'pillow', name: 'A small pillow', text: 'Behind the guard’s chair. It has been used, and quite recently.', proof: true },
      { id: 'ferry', name: 'A ferry ticket', text: 'Last crossing from the lighthouse, dated last night.', proof: true },
    ],
    interviews: [
      { who: 'bashir', hello: 'They moved me here after the business with the gate.', qa: [['Did you see anything?', 'Nothing. And I was wide awake all night, both eyes.'], ['Who comes in early?', 'Painters. They like the light. They never tip.'], ['Do you like the sunflower?', 'I liked the old one better. The new one looks at you.']], lie: 0, proof: 'pillow', crack: 'I shut my eyes for a minute. An hour. Somebody stepped over my legs and said sorry. I remember their eyes, because there was nothing in front of them. No glasses.', clue: 'The forger wears nothing over the eyes', test: T('eyes', 'none') },
      { who: 'ingrid', hello: 'I came in by the first boat this morning. I do not stay in town.', qa: [['When did you arrive?', 'On the first boat, at six. I have not slept off the island for a year.'], ['Why the gallery?', 'It is warm and nobody talks to me. Usually.'], ['Do you paint?', 'I paint the lighthouse. Every spring. Two colours.']], lie: 0, proof: 'ferry', crack: 'So I came last night. I like to look at the pictures when it is quiet. There was somebody on a ladder. I saw ginger hair in the lamp light.', clue: 'The forger has ginger hair', test: T('hair', 'ginger') },
    ],
    confession: 'Mine is better. Hang them side by side. I was paid with a feather and a compliment, and it was the compliment that did it.',
    headline: 'Sunflower was still wet', paper: ['Hugo Pell has confessed to painting the second best sunflower in the city. The best one is still missing.', 'Readers ask how the Magpie knows every lock and every guard. We ask it too.'],
  },
  {
    id: 4, title: 'The Night Train Letter', room: 'train', place: 'Sleeper train, 2:40 am',
    letter: ['A sealed letter was taken from the mail safe on the sleeper train. It names the Magpie. The train did not stop, so the thief is still on board.', 'I want that letter back before anybody burns it.'],
    suspects: ['viktor', 'ngozi', 'tunde', 'greta', 'otto', 'colette'], culprit: 'viktor',
    evidence: [
      { id: 'felt', name: 'A crushed brim print', text: 'In the dust on the luggage rack. Wide and round, the shape of a fedora.', clue: 'The thief wears a fedora', test: T('hat', 'fedora') },
      { id: 'greyhair', name: 'A short grey hair', text: 'In the wax seal of the empty envelope.', clue: 'The thief has grey hair', test: T('hair', 'grey') },
      { id: 'punch', name: 'A ticket punch', text: 'Ngozi’s own punch, found in this compartment. She was here during the night.', proof: true },
      { id: 'music', name: 'A page of sheet music', text: 'A nocturne, with fresh pencil marks. Somebody was awake and writing.', proof: true },
    ],
    interviews: [
      { who: 'ngozi', hello: 'Tickets, please. Sorry. Habit.', qa: [['Did you come in here last night?', 'No. I never opened this door after midnight.'], ['Who has a key to the mail safe?', 'I do, and the driver, and anybody with a hairpin.'], ['Did the train stop?', 'My trains do not stop.']], lie: 0, proof: 'punch', crack: 'I heard the safe and I looked in. I should have reported it. It was dark. I can only tell you the coat was not yellow. Yellow shows in the dark.', clue: 'The thief does not wear a yellow coat', test: T('coat', 'yellow', true) },
      { who: 'tunde', hello: 'If this is about the piano on the roof, that has not happened yet.', qa: [['What piano?', 'Nothing. A dream. I dream about pianos.'], ['Were you awake at two?', 'Fast asleep from ten. The wheels put me right out.'], ['Do you know Viktor?', 'He collects things. I would like not to be one of them.']], lie: 1, proof: 'music', crack: 'I was writing. Somebody passed my door humming, off key. When they turned I saw a moustache. A smug one.', clue: 'The thief has a moustache', test: T('face', 'moustache') },
    ],
    confession: 'I collect letters. That one was about a bird, so naturally I wanted it. But when I opened the envelope there was only a clipping from the newspaper inside. I think it was a joke on both of us.',
    headline: 'Collector collected', paper: ['Viktor Lenz stepped off the night train in handcuffs at six o’clock. The letter naming the Magpie turned out to be empty.', 'Not quite empty, a source says. There was a newspaper clipping inside. It was one of ours.'],
  },
  {
    id: 5, title: 'The Lighthouse Swap', room: 'lighthouse', place: 'North Point light, 5:15 am',
    letter: ['Someone put a green bulb in the lighthouse. Eleven ships are now parked in a field, and while the coastguard counted them the Magpie emptied the harbour bank.', 'This one was a distraction. Find who changed the bulb and we find who gave the order.'],
    suspects: ['ingrid', 'ada', 'otto', 'bashir', 'colette', 'ngozi'], culprit: 'ingrid',
    evidence: [
      { id: 'blonde', name: 'A blonde hair', text: 'Wound around the thread of the new bulb.', clue: 'The culprit has blonde hair', test: T('hair', 'blonde') },
      { id: 'cup', name: 'A cocoa cup', text: 'Still warm. No whisker marks in the froth, so no beard and no moustache.', clue: 'The culprit has no beard or moustache', test: T('face', 'none') },
      { id: 'receipt', name: 'A boat fuel receipt', text: 'Signed by Otto at 3:10 this morning.', proof: true },
      { id: 'postcard', name: 'A hotel postcard', text: 'From the Regal, in Colette’s handwriting. “See you on the island tonight.”', proof: true },
    ],
    interviews: [
      { who: 'otto', hello: 'I fix engines. Bulbs are not engines.', qa: [['Do you have a boat?', 'I have half a boat. The other half is in my kitchen.'], ['Where were you at three?', 'In bed. I have not touched a boat since Sunday.'], ['Who asked you here?', 'You did.']], lie: 1, proof: 'receipt', crack: 'I ran somebody across at three. They paid double and said nothing. There was a big scarf up to the nose.', clue: 'The culprit wears a scarf', test: T('neck', 'scarf') },
      { who: 'colette', hello: 'Detective. We must stop meeting like this. It is bad for bookings.', qa: [['When were you last on the island?', 'Years ago. The stairs, you know. All those stairs.'], ['Who are your friends here?', 'I have guests, not friends. It is tidier.'], ['What do you know about the bank?', 'That it closes at four and has terrible chairs.']], lie: 0, proof: 'postcard', crack: 'I came for cocoa and gossip. I left at four. As I went down somebody was going up with a box, in a woolly hat.', clue: 'The culprit wears a woolly hat', test: T('hat', 'beanie') },
    ],
    confession: 'A year alone on this rock. Then letters started coming, kind ones, asking about my nights. Whoever wrote them asks questions for a living. I only had to change a bulb.',
    headline: 'Green light for robbery', paper: ['Ingrid Holm changed a bulb and eleven ships changed course. The harbour bank lost everything but the chairs.', 'Tomorrow night the Regal Hotel unveils a grand piano with silver keys. Security will be tight. We shall be there first.'],
  },
  {
    id: 6, title: 'The Rooftop Piano', room: 'rooftop', place: 'Regal Hotel roof, 11:30 pm',
    letter: ['The piano with the silver keys is on the roof of the Regal. The keys are gone. The lift holds two people, so the Magpie had to be up here before anybody else.', 'You have caught five helpers. All of them were asked questions first, by somebody who always gets there early. Finish it.'],
    suspects: ['ada', 'otto', 'colette', 'tunde', 'bashir', 'greta'], culprit: 'ada',
    evidence: [
      { id: 'blackhair', name: 'A black hair', text: 'Across the piano strings.', clue: 'The Magpie has black hair', test: T('hair', 'black') },
      { id: 'redwool', name: 'A scrap of red wool', text: 'Torn on the roof rail, on the side nobody uses.', clue: 'The Magpie wears a red coat', test: T('coat', 'red') },
      { id: 'fork', name: 'A tuning fork', text: 'Tunde’s initials are on it. The piano was tuned up here, tonight.', proof: true },
      { id: 'paper', name: 'Tomorrow’s newspaper', text: '“Silver keys stolen from rooftop.” It was printed at six this evening, five hours before the theft.', proof: true },
    ],
    interviews: [
      { who: 'tunde', hello: 'I told you on the train. I dreamed this.', qa: [['When did you come up here?', 'With everybody else, at eleven. I had not seen it before that.'], ['Is it a good piano?', 'It was. Now it is a table.'], ['Who knew about the keys?', 'Anybody who reads the paper.']], lie: 0, proof: 'fork', crack: 'I tuned it at nine. I was not meant to say. Somebody was already up here, taking notes, wrapped in a scarf. They asked me how the keys come off.', clue: 'The Magpie wears a scarf', test: T('neck', 'scarf') },
      { who: 'greta', hello: 'If I am in the paper tomorrow, I want the left side of my face.', qa: [['Did you speak to anybody tonight?', 'Admirers. Only admirers.'], ['Have you seen tomorrow’s paper?', 'How could I? It is not tomorrow.'], ['Do you play?', 'I am accompanied, darling. I do not accompany.']], lie: 1, proof: 'paper', crack: 'She gave it to me at seven. She said keep it, it will be true by midnight. I thought it was a joke. She pushed her glasses up and winked.', clue: 'The Magpie wears clear glasses', test: T('eyes', 'glasses') },
    ],
    confession: 'Nobody reads about a quiet town, detective. So I gave them something to read. Six front pages in a row. You were the best character in all of them.',
    headline: 'The Magpie wrote the news', paper: ['Ada Okafor, star reporter of this paper, planned every robbery she reported. She was caught by the one detective who read to the end.', 'The Evening Lantern is looking for a new reporter. The hours are honest.'],
  },
];
export const fits = (s, t) => (s[t.k] === t.v) !== !!t.not;

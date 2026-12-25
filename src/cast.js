// The recurring cast of the story. Looks double as puzzle traits.
const c = (id, name, job, g, coat, hair, hat, eyes, neck, face, long, skin, mouth, brow, jaw) => ({ id, name, job, g, coat, hair, hat, eyes, neck, face, long: !!long, skin, mouth, brow, jaw });
export const CAST = [
  c('otto', 'Otto', 'Mechanic', 'm', 'blue', 'ginger', 'cap', 'none', 'none', 'moustache', 0, 0, 0, 0, 1),
  c('ada', 'Ada', 'Reporter, The Evening Lantern', 'f', 'red', 'black', 'none', 'glasses', 'scarf', 'none', 1, 4, 0, 0, 2),
  c('viktor', 'Viktor', 'Collector', 'm', 'green', 'grey', 'fedora', 'none', 'tie', 'moustache', 0, 0, 2, 1, 0),
  c('colette', 'Colette', 'Owner, Regal Hotel', 'f', 'yellow', 'blonde', 'none', 'none', 'bow', 'none', 1, 1, 0, 0, 2),
  c('hugo', 'Hugo', 'Painter', 'm', 'yellow', 'ginger', 'beanie', 'none', 'scarf', 'beard', 0, 0, 1, 2, 1),
  c('ngozi', 'Ngozi', 'Train conductor', 'f', 'blue', 'black', 'cap', 'none', 'tie', 'none', 0, 5, 1, 0, 0),
  c('percy', 'Percy', 'Antique dealer', 'm', 'red', 'grey', 'none', 'glasses', 'bow', 'moustache', 0, 1, 3, 2, 0),
  c('ingrid', 'Ingrid', 'Lighthouse keeper', 'f', 'green', 'blonde', 'beanie', 'none', 'scarf', 'none', 1, 0, 1, 1, 0),
  c('tunde', 'Tunde', 'Pianist', 'm', 'red', 'black', 'fedora', 'sunglasses', 'bow', 'none', 0, 4, 0, 0, 1),
  c('rosa', 'Rosa', 'Chauffeur', 'f', 'green', 'black', 'cap', 'sunglasses', 'tie', 'none', 1, 2, 3, 0, 2),
  c('bashir', 'Bashir', 'Night guard', 'm', 'blue', 'black', 'none', 'none', 'tie', 'beard', 0, 3, 1, 2, 1),
  c('greta', 'Greta', 'Opera singer', 'f', 'yellow', 'grey', 'fedora', 'glasses', 'scarf', 'none', 1, 1, 0, 1, 2),
];
export const who = (id) => CAST.find((x) => x.id === id);

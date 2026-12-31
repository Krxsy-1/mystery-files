"""The daily and endless suspects. Ten people, each built four times so that every coat, hat, collar and beard can be photographed on them as a separate layer.
Look A: open collar, no hat, clear glasses, beard. B: long tie, cap, sunglasses, moustache. C: bow tie, fedora. D: scarf, woolly hat."""
from people import *
from people import one, PEOPLE
DYES = {'coat': {'red': RED, 'blue': BLUE, 'green': GREEN, 'yellow': YELLOW}, 'hair': {'black': BLACK, 'ginger': GINGER, 'blonde': BLONDE, 'grey': GREY}}
AFRO, S = f'{SYS}/hair/afro01', f'{SYS}/skins/'
TACHE, FULLB, SCRUFF = 'bodyparts06*/*/grinsegold_moustache', 'bodyparts06*/*/grinsegold_full_beard', 'bodyparts06*/*/elvs_scruffy_beard1'
CLEAR, FORM = 'glasses01*/*/spamrakuen_tbm_glasses_frames_01', 'glasses02*/*/punkduck_glasses_modern_form'
MEN = [
    ('african', 'young', S + 'young_african_male', dict(shape={**FULL, 'head/head-oval': .5}, tone=(.80, .78, .77), squash={'hair': .84}), AFRO, FULLB),
    ('african', 'young', S + 'middleage_african_male', dict(shape={'head/head-round': .7, 'nose/nose-scale-horiz-incr': .3, 'chin/chin-width-incr': .4}, weight='maxweight', tone=(1.0, .98, .97), squash={'hair': .84}), AFRO, FULLB),
    ('african', 'old', S + 'old_african_male', dict(shape={'head/head-rectangular': .5, 'cheek/l-cheek-bones-incr': .5, 'cheek/r-cheek-bones-incr': .5}, soft=.8, tone=(.92, .9, .89), squash={'hair': .85}), AFRO, FULLB),
    ('african', 'young', S + 'young_african_male', dict(shape={'head/head-diamond': .5, 'nose/nose-hump-incr': .2, 'chin/chin-height-incr': .3}, weight='minweight', tone=(1.55, 1.45, 1.38), squash={'hair': .90}), AFRO, SCRUFF),
    ('caucasian', 'young', S + 'middleage_caucasian_male', dict(shape={'head/head-rectangular': .3, 'nose/nose-hump-incr': .2}), f'{SYS}/hair/short02', SCRUFF),
]
WOMEN = [
    ('african', 'young', S + 'young_african_female', dict(shape={**FULL, 'head/head-oval': .5, 'cheek/l-cheek-bones-incr': .5, 'cheek/r-cheek-bones-incr': .5}, tone=(.80, .78, .78)), 'hair02*/*/elvs_braided_rows'),
    ('african', 'young', S + 'middleage_african_female', dict(shape={**FULL, 'head/head-round': .8, 'nose/nose-scale-horiz-incr': .3}, weight='maxweight', tone=(1.0, .98, .98)), 'hair01*/*/elvs_double_mh_braid'),
    ('african', 'young', S + 'young_african_female', dict(shape={'head/head-diamond': .6, 'mouth/mouth-lowerlip-volume-incr': .4}, tone=(1.6, 1.48, 1.4), lips=(160, 50, 58)), 'hair01*/*/toigo_inverted_bob'),
    ('african', 'old', S + 'old_african_female', dict(shape={'head/head-square': .4, 'nose/nose-scale-horiz-incr': .2}, soft=.75, tone=(.95, .93, .92)), AFRO),
    ('caucasian', 'young', S + 'middleage_caucasian_female', dict(shape={'head/head-oval': .4, 'nose/nose-hump-incr': .15}), f'{SYS}/hair/short03'),
]
def looks(n, sex, race, age, skin, k, hair, beard=None):
    man = sex == 'male'; k = dict(k); fit = dict(puff={'hat': .97}, pinch=.34, move={'hat': (0, .07, -.03)}, tilt={'hat': -7})
    base = dict(k, hairc=BLACK, coat=RED, frame=(.012, .011, .012), tie=(.012, .012, .015), felt=(.03, .026, .024), dyes=DYES, quick=True)
    # under a hat the hair is worn fuller, so its colour still shows at the sides: it is a clue
    full = dict(squash={'hair': .98 if 'afro' in hair else 1.06}) if man or 'afro' in hair else {}
    def mk(l, parts, **q): PEOPLE[f'{n}{l}'] = one(sex, age, race, skin, parts={'hair': hair, **parts}, **{**base, **(full if 'hat' in parts else {}), **q})
    mk('a', {'glasses': CLEAR, 'suit': 'suits03*/*/elvs_male_coveralls_1' if man else SUIT_F, **({'beard': beard} if man else {})}, frame=(.05, .02, .012))
    mk('b', {'glasses': FORM, 'hat': FACECAP, 'suit': SUIT_TIE if man else SUIT_F_TIE, **({'tache': TACHE} if man else {})}, felt=(.012, .014, .020), tie=(.10, .06, .015), puff={'hat': 1.03})
    mk('c', {'hat': TRILBY, 'suit': SUIT_BOW}, **fit)
    mk('d', {'hat': BEANIE, 'suit': 'shirts01*/*/toigo_fisherman_sweater' if man else 'shirts02*/*/mindfront_knitted_sweater_01'}, scarf=SCARF_CREAM, felt=(.05, .055, .065))
for i, (race, age, skin, k, hair, beard) in enumerate(MEN): looks(f'm{i}', 'male', race, age, skin, k, hair, beard)
for i, (race, age, skin, k, hair) in enumerate(WOMEN): looks(f'f{i}', 'female', race, age, skin, k, hair)
EXTRAS = [f'{g}{i}{l}' for g in 'mf' for i in range(5) for l in 'abcd']

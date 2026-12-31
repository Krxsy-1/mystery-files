"""Who each character is made of. Shapes are MakeHuman targets and how strongly to use them."""
SYS = 'makehuman_system_assets_cc0'
PEOPLE = {
    'viktor': dict(
        shape={'macrodetails/caucasian-male-old': 1, 'macrodetails/universal-male-old-averagemuscle-averageweight': 1, 'nose/nose-hump-incr': .45, 'nose/nose-scale-vert-incr': .25, 'nose/nose-point-down': .3, 'head/head-rectangular': .5, 'chin/chin-width-incr': .3, 'cheek/l-cheek-bones-incr': .5, 'cheek/r-cheek-bones-incr': .5, 'cheek/l-cheek-volume-decr': .3, 'cheek/r-cheek-volume-decr': .3},
        parts={'eyes': f'{SYS}/eyes/high-poly', 'lashes': f'{SYS}/eyelashes/eyelashes01', 'teeth': f'{SYS}/teeth/teeth_base', 'tongue': f'{SYS}/tongue/tongue01', 'brows': f'{SYS}/eyebrows/eyebrow010', 'hair': f'{SYS}/hair/short02', 'tache': 'bodyparts06_cc-by/clothes/grinsegold_moustache', 'hat': 'hats03_cc-by/clothes/elvs_male_trilby_hat', 'suit': 'suits01_cc0/clothes/toigo_male_suit_tie_and_jacket'},
        thin={'hat': .28}, skin=f'{SYS}/skins/old_caucasian_male', eye='grey', grey=('brows', 'tache', 'hair'), puff={'hat': .95}, collar=.95, neck=.8, pinch=.34, move={'hat': (0, .07, -.03)}, tilt={'hat': -7}, coat=(.012, .040, .026), felt=(.020, .021, .023), tie=(.075, .010, .017)),
}
# The other eleven share a base and only say what makes them different.
def one(sex, age, race, skin, eye='brown', shape={}, parts={}, **k):
    if sex == 'female': shape = {'chin/chin-width-decr': .55, 'chin/chin-bones-decr': .45, 'chin/chin-height-decr': .2, 'nose/nose-scale-horiz-decr': .3, 'nose/nose-volume-decr': .25, 'head/head-scale-horiz-decr': .35, 'head/head-fat-decr': .45, **EYES, **shape}; k.setdefault('lips', (150, 62, 66))
    base = {f'macrodetails/{race}-{sex}-{age}': 1, f"macrodetails/universal-{sex}-{age}-averagemuscle-{k.pop('weight', 'averageweight')}": 1}
    p = {'eyes': f'{SYS}/eyes/high-poly', 'lashes': f"{SYS}/eyelashes/eyelashes0{'2' if sex == 'female' else '1'}", 'teeth': f'{SYS}/teeth/teeth_base', 'tongue': f'{SYS}/tongue/tongue01', 'brows': f"{SYS}/eyebrows/eyebrow0{'06' if sex == 'female' else '10'}"}
    return dict(shape={**base, **shape}, parts={**p, **parts}, skin=skin, eye=eye, **k)
EYES = {f'eyes/{s}-eye-{n}': w for s in 'lr' for n, w in (('scale-incr', .35), ('height2-incr', .25))}
BLACK, GINGER, BLONDE, GREY = (.0035, .0032, .0034), (.23, .058, .014), (.42, .27, .11), (.17, .165, .16)
RED, BLUE, GREEN, YELLOW = (.115, .008, .013), (.014, .032, .085), (.012, .040, .026), (.36, .19, .016)
TRILBY, FACECAP, FLATCAP, BEANIE = 'hats03*/*/elvs_male_trilby_hat', 'hats01*/*/toigo_maga_hat', 'hats03*/*/elvs_male_flat_cap1', 'hats03*/*/mindfront_knitted_hat_01'
SUIT_TIE, SUIT_BOW, SUIT_DINNER, SUIT_F, SUIT_F_TIE = ('suits01*/*/' + x for x in ('toigo_male_suit_tie_and_jacket', 'toigo_suit_with_jacket_and_bowtie', 'toigo_suit_with_dinner_jacket', 'toigo_female_suit', 'toigo_female_double-breasted_suit'))
FULL = {'mouth/mouth-lowerlip-volume-incr': .35, 'mouth/mouth-upperlip-volume-incr': .3}
SCARF_RED, SCARF_NAVY, SCARF_CREAM = (.13, .012, .02), (.012, .02, .05), (.42, .37, .28)
PEOPLE.update(
    otto=one('male', 'young', 'african', f'{SYS}/skins/middleage_african_male', shape={'head/head-round': .6, 'nose/nose-scale-horiz-incr': .2, 'chin/chin-width-incr': .4}, weight='maxweight', tone=(1.15, 1.12, 1.1), hairc=(.50, .115, .018), coat=BLUE, felt=(.012, .014, .018),
        puff={'hat': 1.05}, squash={'hair': .89}, parts={'hair': f'{SYS}/hair/afro01', 'tache': 'bodyparts06*/*/grinsegold_moustache', 'hat': FACECAP, 'suit': 'suits03*/*/elvs_male_coveralls_1'}),
    ada=one('female', 'young', 'african', f'{SYS}/skins/young_african_female', shape={**FULL, 'head/head-oval': .5, 'cheek/l-cheek-bones-incr': .4, 'cheek/r-cheek-bones-incr': .4}, hairc=BLACK, coat=RED, scarf=SCARF_CREAM, frame=(.02, .012, .010),
        parts={'hair': 'hair02*/*/elvs_hazel_hair', 'glasses': 'glasses01*/*/spamrakuen_tbm_glasses_frames_01', 'suit': SUIT_F}),
    colette=one('female', 'young', 'african', f'{SYS}/skins/young_african_female', 'brownlight', shape={'mouth/mouth-lowerlip-volume-incr': .4, 'head/head-invertedtriangular': .4, 'nose/nose-scale-horiz-decr': .25}, tone=(1.75, 1.6, 1.5), hairc=BLONDE, coat=YELLOW, tie=(.012, .012, .014),
        parts={'hair': 'hair01*/*/toigo_inverted_bob', 'suit': SUIT_BOW}, lips=(168, 52, 58)),
    hugo=one('male', 'young', 'caucasian', 'skins02*/*/toigo_light_skin_male_ginger', 'green', shape={'head/head-rectangular': .3, 'nose/nose-hump-incr': .2, 'nose/nose-point-up': .2}, hairc=GINGER, coat=YELLOW, scarf=SCARF_NAVY, felt=(.03, .045, .06),
        parts={'hair': f'{SYS}/hair/short02', 'beard': 'bodyparts06*/*/elvs_scruffy_beard1', 'hat': BEANIE, 'suit': 'shirts01*/*/toigo_fisherman_sweater'}),
    ngozi=one('female', 'young', 'african', f'{SYS}/skins/middleage_african_female', shape={**FULL, 'head/head-round': .5, 'nose/nose-scale-horiz-incr': .15}, tone=(.86, .84, .84), hairc=BLACK, coat=BLUE, tie=(.10, .010, .018), felt=(.012, .022, .055),
        parts={'hair': 'hair02*/*/elvs_braided_rows', 'hat': FLATCAP, 'suit': SUIT_F_TIE}),
    percy=one('male', 'old', 'african', f'{SYS}/skins/old_african_male', shape={'head/head-oval': .4, 'chin/chin-height-incr': .3}, weight='minweight', tone=(1.12, 1.08, 1.06), hairc=GREY, coat=RED, tie=(.010, .013, .030), frame=(.20, .11, .03), clear=True,
        parts={'hair': f'{SYS}/hair/afro01', 'tache': 'bodyparts06*/*/grinsegold_moustache', 'glasses': 'glasses02*/*/punkduck_glasses_modern_form', 'suit': SUIT_BOW}, squash={'hair': .9}),
    ingrid=one('female', 'old', 'caucasian', 'skins01*/*/*aged_eurasian_female', 'lightblue', shape={'head/head-rectangular': .3, 'cheek/l-cheek-bones-incr': .5, 'cheek/r-cheek-bones-incr': .5}, soft=.55, hairc=BLONDE, coat=GREEN, scarf=SCARF_RED, felt=(.16, .15, .13),
        parts={'hair': 'hair02*/*/elvs_keylth_hair', 'hat': BEANIE, 'suit': 'shirts02*/*/mindfront_knitted_sweater_01'}),
    tunde=one('male', 'young', 'african', f'{SYS}/skins/young_african_male', shape={**FULL, 'head/head-oval': .4, 'chin/chin-width-incr': .2}, hairc=BLACK, coat=RED, tie=(.008, .008, .009), felt=(.014, .013, .014), frame=(.01, .01, .011), puff={'hat': .95}, pinch=.34, move={'hat': (0, .07, -.03)}, tilt={'hat': -7},
        parts={'hair': f'{SYS}/hair/afro01', 'hat': TRILBY, 'glasses': 'glasses02*/*/punkduck_glasses_modern_form', 'suit': SUIT_DINNER}, squash={'hair': .86}),
    rosa=one('female', 'young', 'african', f'{SYS}/skins/young_african_female', shape={**FULL, 'head/head-diamond': .4, 'chin/chin-prominent-incr': .2}, tone=(.9, .88, .88), hairc=BLACK, coat=GREEN, tie=(.16, .10, .02), felt=(.010, .010, .011), frame=(.012, .010, .010),
        parts={'hair': 'hair01*/*/elvs_double_mh_braid', 'hat': FACECAP, 'glasses': 'glasses02*/*/punkduck_glasses_modern_form', 'suit': SUIT_F_TIE}),
    bashir=one('male', 'young', 'african', f'{SYS}/skins/middleage_african_male', shape={'head/head-rectangular': .5, 'nose/nose-scale-horiz-incr': .15}, tone=(1.0, .98, .96), hairc=BLACK, coat=BLUE, tie=(.10, .06, .015),
        parts={'hair': f'{SYS}/hair/afro01', 'beard': 'bodyparts06*/*/grinsegold_full_beard', 'suit': SUIT_TIE}, squash={'hair': .84}),
    greta=one('female', 'old', 'caucasian', f'{SYS}/skins/old_caucasian_female', 'blue', shape={'head/head-oval': .4, 'nose/nose-hump-incr': .2}, soft=.8, hairc=GREY, coat=YELLOW, scarf=SCARF_RED, felt=(.03, .02, .022), frame=(.06, .008, .012), puff={'hat': .97}, pinch=.3, move={'hat': (0, .08, -.03)}, tilt={'hat': -7},
        parts={'hair': f'{SYS}/hair/short03', 'hat': TRILBY, 'glasses': 'glasses01*/*/spamrakuen_tbm_glasses_frames_01', 'suit': SUIT_F}),
)

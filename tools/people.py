"""Who each character is made of. Shapes are MakeHuman targets and how strongly to use them."""
SYS = 'makehuman_system_assets_cc0'
PEOPLE = {
    'viktor': dict(
        shape={'macrodetails/caucasian-male-old': 1, 'macrodetails/universal-male-old-averagemuscle-averageweight': 1, 'nose/nose-hump-incr': .45, 'nose/nose-scale-vert-incr': .25, 'nose/nose-point-down': .3, 'head/head-rectangular': .5, 'chin/chin-width-incr': .3, 'cheek/l-cheek-bones-incr': .5, 'cheek/r-cheek-bones-incr': .5, 'cheek/l-cheek-volume-decr': .3, 'cheek/r-cheek-volume-decr': .3},
        parts={'eyes': f'{SYS}/eyes/high-poly', 'lashes': f'{SYS}/eyelashes/eyelashes01', 'teeth': f'{SYS}/teeth/teeth_base', 'tongue': f'{SYS}/tongue/tongue01', 'brows': f'{SYS}/eyebrows/eyebrow010', 'hair': f'{SYS}/hair/short02', 'tache': 'bodyparts06_cc-by/clothes/grinsegold_moustache', 'hat': 'hats03_cc-by/clothes/elvs_male_trilby_hat', 'suit': 'suits01_cc0/clothes/toigo_male_suit_tie_and_jacket'},
        thin={'hat': .28}, skin=f'{SYS}/skins/old_caucasian_male', eye='grey', grey=('brows', 'tache', 'hair'), puff={'hat': .95}, collar=.95, neck=.8, pinch=.34, move={'hat': (0, .07, -.03)}, tilt={'hat': -7}, coat=(.012, .040, .026), felt=(.020, .021, .023), tie=(.075, .010, .017)),
}

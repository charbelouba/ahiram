
F['models.js'] = F['models.js'].rstrip() + '\n' + open('v2/v69/uncanny.js').read().replace('entMat()', 'entMat({ thing: 1 })')
i = F['models.js'].index("from './gfx.js'"); j = F['models.js'].rindex('import {', 0, i); head = F['models.js'][j:i]; assert 'newSoup' in head and 'entMat' in head
F['models.js'] = F['models.js'][:j] + head.replace('import {', 'import { drawDeco,', 1) + F['models.js'][i:]
rep('game.js', "import { prepShare,", "import { makeUncanny, prepShare,")
rep('game.js', "det = buildDetails(MAP, world, scene);", "det = buildDetails(MAP, world, scene), unc = makeUncanny(MAP, world, scene, glowTex);")
rep('game.js', "det.tick(dt, T, me.x, me.z); tombTick(dt);", "det.tick(dt, T, me.x, me.z); unc.tick(dt, T, cam, G ? G.round : 1, Snd); tombTick(dt);")
rep('game.js', 'window.__ac = { whisper66', 'window.__ac = { unc, cam, whisper66')

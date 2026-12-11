import json,sys
h=open('elev-mal.html',encoding='utf-8').read()
m=open('matte.js',encoding='utf-8').read()
assert '/*__MATTE__*/' in h, 'mangler plassholder for matte.js'
h=h.replace('/*__MATTE__*/', m)
open('elev-mal.js','w',encoding='utf-8').write("window.ELEV_MAL = "+json.dumps(h)+";\n")
print("elev-mal.js", len(h), "tegn")

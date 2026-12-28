"""앱이 쓰는 글자만 남긴 글꼴을 만든다. 새 글자가 생기면 core.test.mjs가 알려 준다.
uvx --from 'fonttools[woff]' python font/build.py Jua-Regular.ttf PretendardVariable.ttf
주아체는 github.com/google/fonts/ofl/jua, 프리텐다드는 github.com/orioncactus/pretendard의 공식 파일"""
import re,sys,pathlib
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
here=pathlib.Path(__file__).parent
src=''.join((here.parent/f).read_text() for f in('index.html','core.js','game.js','star.js'))
src=re.sub(r'/\*[\s\S]*?\*/|<!--[\s\S]*?-->','',src)
chars=''.join(sorted(set(map(chr,range(32,127)))|{c for c in src if ord(c)>126}))
(here/'chars.txt').write_text(chars)
for path,name,family in((sys.argv[1],'jua',None),(sys.argv[2],'text','Gideokkung Text')):
    f=TTFont(path)
    if 'fvar' in f: f=instancer.instantiateVariableFont(f,{'wght':(500,900)})
    o=subset.Options(flavor='woff2',layout_features=['kern','liga','calt','ccmp'],name_IDs=['*'],notdef_outline=True)
    s=subset.Subsetter(o);s.populate(text=chars);s.subset(f)
    # 프리텐다드의 이름은 고친 글꼴에 쓸 수 없다(OFL의 Reserved Font Name). 저작권과 라이선스 글은 남긴다
    if family:
        for r in list(f['name'].names):
            if r.nameID in(1,3,4,6,16,18,20,25): r.string=family.replace(' ','') if r.nameID in(6,25) else family
    subset.save_font(f,here/(name+'.woff2'),o)

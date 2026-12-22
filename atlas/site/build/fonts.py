"""읽기 화면에 쓰이는 한글·라틴·문장부호만 담은 파생 글꼴을 만듭니다."""
import sys,unicodedata,hashlib
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.woff2 import compress

root=Path(__file__).resolve().parents[3]
out=Path(sys.argv[1]).resolve()
raw=''.join(p.read_text(encoding='utf-8') for p in out.rglob('*.js') if 'engines' not in p.parts and 'offline' not in p.parts)
chars=''.join(sorted(set(unicodedata.normalize('NFC',raw)+''.join(chr(i) for i in range(32,127))+'℃₩←→×·…—‘’“”•%◀▶')))
for index,style in enumerate(('4Regular','5Medium','6SemiBold','7Bold')):
 src=root/'prototype/assets/fonts'/('Freesentation-'+style+'.woff2')
 dest=out/'fonts'/((str(index+4))+'00.woff2')
 opts=subset.Options()
 opts.layout_features=['kern','liga','ccmp','locl','mark','mkmk']
 opts.hinting=False
 opts.name_IDs=[0,1,2,3,4,5,6,13,14]
 font=TTFont(src,recalcTimestamp=False)
 builder=subset.Subsetter(options=opts);builder.populate(text=chars)
 builder.subset(font)
 for field in font['name'].names:
  if field.nameID in (1,3,4,6,16):
   field.string=('PX Guide '+style if field.nameID!=6 else 'PXGuide-'+style).encode(field.getEncoding())
 font.flavor='woff2';font.save(dest)

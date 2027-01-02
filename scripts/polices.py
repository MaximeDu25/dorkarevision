"""Recréer les polices PDF à partir des deux polices OFL de l'application avec fonttools."""
import base64, json, io
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
assets=Path(__file__).resolve().parents[1]/'assets'
fonts=[]
for file,weight,name in [('sans',440,'DMText'),('sans',750,'DMBold'),('literata',640,'FrauncesTitle')]:
 f=TTFont(assets/(file+'.ttf'))
 f=instantiateVariableFont(f,{a.axisTag:weight if a.axisTag=='wght' else 24 if a.axisTag=='opsz' and file=='literata' else a.defaultValue for a in f['fvar'].axes})
 f.recalcTimestamp=False
 def unit(n):return round(n*1000/f['head'].unitsPerEm)
 buf=io.BytesIO()
 f.save(buf)
 h=f['head']
 fonts.append(dict(name=name,map={chr(k):f.getGlyphID(v) for k,v in f.getBestCmap().items() if k<=65535},
  widths=[unit(f['hmtx'][n][0]) for n in f.getGlyphOrder()],box=[unit(i) for i in [h.xMin,h.yMin,h.xMax,h.yMax]],asc=unit(f['hhea'].ascent),desc=unit(f['hhea'].descent),cap=unit(f['OS/2'].sCapHeight),data=base64.b64encode(buf.getvalue()).decode()))
(assets/'fonts.js').write_text('const paperFonts='+json.dumps(fonts,separators=(',',':'))+';',encoding='ascii')

from pathlib import Path
import json, re
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
slug = 'kontrola-pip-agencja-zatrudnienia-cudzoziemcy'
title = 'Kontrola PIP w agencji zatrudniającej cudzoziemców'
desc = 'Kontrola PIP w agencji: dokumenty cudzoziemców, zastępstwo, odpowiedzialność i zastrzeżenia do protokołu. Poradnik dla pracodawców.'
url = f'https://emigrante.pl/blog/{slug}.html'
template = (root/'public/blog/dobrowolne-chorobowe-2027-cudzoziemiec-zus.html').read_text(encoding='utf-8')
head = template.split('<script type="application/ld+json">')[0]
head = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', head)
head = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*', r'\g<1>'+desc, head)
head = re.sub(r'(<meta property="og:title" content=")[^"]*', r'\g<1>'+title, head)
head = head.replace('dobrowolne-chorobowe-2027-cudzoziemiec-zus.html', slug+'.html').replace('og-dobrowolne-chorobowe-2027.png','kontrola-pip-agencja.png')
schema = {'@context':'https://schema.org','@type':'Article','headline':title,'description':desc,'inLanguage':'pl','datePublished':'2026-12-03','dateModified':'2026-12-03','image':'https://emigrante.pl/blog/kontrola-pip-agencja.png','mainEntityOfPage':url,'author':{'@type':'Organization','name':'Redakcja emigrante.pl'},'publisher':{'@type':'Organization','name':'emigrante.pl','url':'https://emigrante.pl/'}}
nav = template.split('<body>',1)[1].split('<main',1)[0]
tail = template[template.index('<footer>'):]
body = (root/'editorial/kontrola-pip-body.html').read_text(encoding='utf-8')
page = head+'<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False)+'</script>\n</head><body>'+nav+'<main class="wrap"><article><div class="kicker">Agencje zatrudnienia · Kontrola PIP</div><h1>'+title+'</h1>'+body+'</article></main>'+tail
(root/f'public/blog/{slug}.html').write_text(page,encoding='utf-8')

# Autorska grafika informacyjna; bez cudzych fotografii i znaków urzędowych.
im=Image.new('RGB',(1200,630),'#0b1f3a'); d=ImageDraw.Draw(im)
def font(size,bold=False): return ImageFont.truetype('C:/Windows/Fonts/'+('arialbd.ttf' if bold else 'arial.ttf'),size)
d.rounded_rectangle((56,48,350,90),radius=20,fill='#c8f31d')
d.text((76,57),'PORADNIK DLA AGENCJI',font=font(19,True),fill='#0b1f3a')
d.text((56,128),'Kontrola PIP',font=font(72,True),fill='white')
d.text((58,222),'Zatrudniasz cudzoziemców?',font=font(39),fill='#e8eddc')
for i,(a,b) in enumerate([('01','Dokumenty'),('02','Zastępstwo'),('03','Współpraca')]):
    x=56+i*370
    d.rounded_rectangle((x,330,x+346,490),radius=18,fill='#18334e')
    d.text((x+24,350),a,font=font(31,True),fill='#c8f31d')
    d.text((x+24,415),b,font=font(30,True),fill='white')
d.text((58,558),'emigrante.pl',font=font(30,True),fill='#c8f31d')
d.text((800,566),'MATERIAŁ WŁASNY',font=font(20),fill='white')
im.save(root/'public/blog/kontrola-pip-agencja.png',optimize=True)

cards={
'pl':('Kontrola PIP', '3 grudnia 2026',title,'Dokumenty, zastępstwo i współpraca z inspektorem. Jak przygotować agencję i korzystać z praw kontrolowanego.'),
'en':('Labour inspections','3 December 2026','PIP inspections at agencies employing foreigners','Documents, staff cover and cooperation with inspectors. Practical guide in Polish.'),
'es':('Inspección laboral','3 de diciembre de 2026','Inspección PIP en agencias que emplean a extranjeros','Documentación, sustituciones y colaboración con la inspección. Guía en polaco.'),
'uk':('Інспекція праці','3 грудня 2026','Перевірка PIP в агенції, що працевлаштовує іноземців','Документи, заміщення відповідальних осіб і співпраця з інспектором. Посібник польською.'),
'ru':('Инспекция труда','3 декабря 2026','Проверка PIP в агентстве, нанимающем иностранцев','Документы, замещение ответственных лиц и взаимодействие с инспектором. Статья на польском.')}
for lang,values in cards.items():
    path=root/f'src/i18n/locales/{lang}.json'
    raw=path.read_text(encoding='utf-8')
    data=json.loads(raw)
    if not any(x.get('href')==f'/blog/{slug}.html' for x in data['blog']['items']):
        card=dict(zip(['category','date','title','excerpt'],values),href=f'/blog/{slug}.html',image='/blog/kontrola-pip-agencja.png')
        # Zachowaj format pozostałej części słownika.
        start=raw.index('"blog":')
        pos=raw.index('[',raw.index('"items":',start))+1
        fragment=json.dumps(card,ensure_ascii=False,indent=2)
        fragment='\n'+ '\n'.join('      '+line for line in fragment.splitlines())+','
        raw=raw[:pos]+fragment+raw[pos:]
        path.write_text(raw,encoding='utf-8')
path=root/'public/sitemap.xml'; raw=path.read_text(encoding='utf-8')
if url not in raw: path.write_text(raw.replace('</urlset>',f'  <url><loc>{url}</loc><lastmod>2026-12-03</lastmod></url>\n</urlset>'),encoding='utf-8')
print(url)

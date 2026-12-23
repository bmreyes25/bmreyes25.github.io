# Builds the instrument cluster drawing (two SVG layers) and drops it into index.html
import math,re,sys
CX,CY=912,410
def P(r,a):
    a=math.radians(a);return f'{CX-r*math.cos(a):.1f} {CY-r*math.sin(a):.1f}'
def arc(r,a,b):
    return f'M{P(r,a)}A{r} {r} 0 {int(abs(b-a)>180)} {int(b>a)} {P(r,b)}'
def ring(r1,r2,a,b):
    return f'M{P(r2,a)}A{r2} {r2} 0 0 {int(b>a)} {P(r2,b)}L{P(r1,b)}A{r1} {r1} 0 0 {int(b<a)} {P(r1,a)}Z'
def A(r,a,b,w,col,ex=''):  # stroked arc measured in degrees
    return f'<path d="{arc(r,a,b)}" pathLength="{abs(b-a)}" fill="none" stroke="{col}" stroke-width="{w}" {ex}/>'
def tick(r1,r2,a,w,col='#fff'):
    return f'<path d="M{P(r1,a)}L{P(r2,a)}" stroke="{col}" stroke-width="{w}"/>'
TK='stroke-dasharray=".5 .5"'
b=[]
b.append('''<defs>
<linearGradient id="bz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d6a4a"/><stop offset=".35" stop-color="#4a3226"/><stop offset=".8" stop-color="#3a2620"/><stop offset="1" stop-color="#241814"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#7d6241"/><stop offset=".45" stop-color="#a88a5e"/><stop offset="1" stop-color="#2c211a"/></linearGradient>
<linearGradient id="trim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9b48c"/><stop offset=".45" stop-color="#8a6c4c"/><stop offset="1" stop-color="#c2a67e"/></linearGradient>
<linearGradient id="lip" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f1ecc6"/><stop offset=".3" stop-color="#a39c78"/><stop offset=".8" stop-color="#6b6347"/><stop offset="1" stop-color="#c8bd90"/></linearGradient>
<linearGradient id="lipv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b8468" stop-opacity="0"/><stop offset=".55" stop-color="#b8b08a"/><stop offset="1" stop-color="#f1ecc6"/></linearGradient>
<radialGradient id="podg" cx=".18" cy=".42" r=".75"><stop offset="0" stop-color="#1a2144"/><stop offset=".38" stop-color="#121527"/><stop offset=".75" stop-color="#0b0b0f"/><stop offset="1" stop-color="#0d0b0b"/></radialGradient>
<linearGradient id="tab" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#34333b"/><stop offset="1" stop-color="#232229"/></linearGradient>
<radialGradient id="lcd" gradientUnits="userSpaceOnUse" cx="912" cy="300" r="420"><stop offset="0" stop-color="#1b1a24"/><stop offset=".6" stop-color="#21202b"/><stop offset="1" stop-color="#2c2a35"/></radialGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a3352"/><stop offset=".25" stop-color="#4b4470"/><stop offset=".5" stop-color="#5a5388"/><stop offset=".72" stop-color="#3a3554"/><stop offset="1" stop-color="#2a2833"/></linearGradient>
<linearGradient id="hl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b7a7ff" stop-opacity=".1"/><stop offset=".3" stop-color="#cfc6ff" stop-opacity=".75"/><stop offset=".55" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#b7a7ff" stop-opacity=".12"/></linearGradient>
<linearGradient id="amb" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8dffa4"/><stop offset=".4" stop-color="#3dea68"/><stop offset="1" stop-color="#12a63c" stop-opacity=".1"/></linearGradient>
<linearGradient id="cells" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fdfdf8"/><stop offset="1" stop-color="#d9dbe2" stop-opacity=".55"/></linearGradient>
<linearGradient id="grn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9f23a"/><stop offset="1" stop-color="#98e81c"/></linearGradient>
<radialGradient id="back"><stop offset="0" stop-color="#07070b"/><stop offset=".62" stop-color="#07070b" stop-opacity=".88"/><stop offset="1" stop-color="#07070b" stop-opacity="0"/></radialGradient><radialGradient id="gsp"><stop offset="0" stop-color="#2fe060" stop-opacity=".42"/><stop offset=".5" stop-color="#1fae4a" stop-opacity=".16"/><stop offset="1" stop-color="#1fae4a" stop-opacity="0"/></radialGradient><radialGradient id="rsp"><stop offset="0" stop-color="#ff2018" stop-opacity=".45"/><stop offset="1" stop-color="#ff2018" stop-opacity="0"/></radialGradient><linearGradient id="low" gradientUnits="userSpaceOnUse" x1="0" y1="412" x2="0" y2="618"><stop offset="0" stop-color="#1b1411"/><stop offset=".5" stop-color="#120e0c"/><stop offset="1" stop-color="#0a0807" stop-opacity="0"/></linearGradient>
<filter id="b3" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="b9" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="b40" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="38"/></filter>
<filter id="lit" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4.5" result="g"/><feComponentTransfer in="g" result="h"><feFuncA type="linear" slope=".75"/></feComponentTransfer><feMerge><feMergeNode in="h"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="podc"><path d="M40 541C41 470 48 415 66 374C82 338 112 312 152 292C186 276 222 271 262 271L330 226C344 217 362 212 384 212H650V470L480 416Q470 412 458 420L288 546Q282 550 272 550H48Q40 550 40 541Z"/></clipPath>
</defs>''')
# one side of the housing, mirrored for the other
OUT='M650 193H372C330 193 292 199 254 219L108 303C64 329 34 372 26 430C20 470 17 510 17 548Q18 572 42 573H268Q284 573 298 563L478 420Q488 412 502 412H650'
WIN='M40 541C41 470 48 415 66 374C82 338 112 312 152 292C186 276 222 271 262 271L330 226C344 217 362 212 384 212H650V412H494Q480 411 470 418L288 546Q282 550 272 550H48Q40 550 40 541Z'
side=f'''<g id="side"><ellipse cx="82" cy="372" rx="80" ry="185" fill="url(#gsp)"/>
<path d="{OUT}Z" fill="url(#bz)"/><path d="{OUT}" fill="none" stroke="url(#trim)" stroke-width="2.2" opacity=".75"/>
<path d="M273 210C300 199 336 195 372 195H510L496 211H384C362 212 344 217 330 226L262 271H274Z" fill="url(#gold)" opacity=".85"/>
<path d="{WIN}" fill="url(#podg)"/>
<g clip-path="url(#podc)"><path d="M60 420C70 350 130 300 250 285L190 370L160 500L50 545Z" fill="#33408c" opacity=".26" filter="url(#b9)"/>
<path d="M300 273C350 276 384 300 384 344V424Q383 446 366 459L250 548H600V270Z" fill="#0a0909" opacity=".62"/><path d="M262 272H330Q384 280 384 340V424Q383 446 366 459L262 541" fill="none" stroke="#c9c2b0" stroke-opacity=".12" stroke-width="1.5"/></g>
<path d="M44 455C41 490 40 520 40 541Q40 550 48 550H60V455Z" fill="url(#lipv)" opacity=".8"/>
<path d="M46 549.500H272Q282 550 290 544.500" fill="none" stroke="url(#lip)" stroke-width="4.500" stroke-linecap="round"/><path d="M46 551H272" stroke="#fff8cf" stroke-width="9" opacity=".22" filter="url(#b3)"/>
<path d="M286 548L470 418Q480 411 494 411.500H575" fill="none" stroke="#6d533c" stroke-width="5"/><path d="M286 545L469 415.500Q480 409 494 409H575" fill="none" stroke="#d8bd92" stroke-width="1.300" opacity=".8"/>
<path d="M262 271C222 271 186 276 152 292C112 312 82 338 66 374" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.500"/>
<path d="M121 285L110 285C74 306 46 330 34 366C22 402 16 448 14 494C20 450 26 408 38 374C52 338 84 312 121 285Z" fill="#2fe060" filter="url(#b3)" opacity=".8"/><path d="M121 285L110 285C74 306 46 330 34 366C22 402 16 448 14 494C20 450 26 408 38 374C52 338 84 312 121 285Z" fill="url(#amb)"/></g>'''
b.append('<ellipse cx="912" cy="400" rx="860" ry="250" fill="url(#back)"/><path d="M286 573L480 421Q490 412 502 412H1322Q1334 412 1344 421L1538 573L1600 640H224Z" fill="url(#low)"/>')
b.append(side+f'<use href="#side" transform="matrix(-1 0 0 1 {2*CX} 0)"/>')
# indicator tabs behind the dial
b.append('<path d="M566 87C610 81 655 78 694 80Q711 81 717 94L738 132L600 300Q590 291 556 291Q533 290 533 268C534 210 542 150 548 104Q550 89 566 87Z" fill="url(#tab)"/>')
b.append(f'<path d="M1084 130L1106 92Q1112 80 1128 79C1172 77 1220 80 1262 85Q1279 87 1280 102L1287 187H1160Z" fill="url(#tab)"/><path d="M1190 214H1290L1294 276Q1294 291 1278 291H1246Q1236 291 1232 280Q1216 244 1190 214Z" fill="url(#tab)"/>')
# dial body
b.append(f'<path d="M{P(352,-3)}A352 352 0 0 1 {P(352,183)}Z" fill="#050506"/>')
b.append(A(349,0,180,3,'url(#trim)','opacity=".8"')+A(345,0,180,3,'#050506'))
LCD=f'M{P(336,-1)}A336 336 0 0 1 {P(336,180)}V418H1301Q1308 418 1308.500 425L1313 504Q1314 528 1290 528H624Q603 528 595 512Q577 466 576 416Z'
b.append(f'<path d="{LCD}" fill="url(#lcd)"/>')
b.append(f'<path d="{ring(322,342,0,180)}" fill="url(#glass)" opacity=".85"/>'+A(341,1,179,1.4,'url(#hl)')+A(330,12,150,5,'#fff','opacity=".05"')+A(322,0,180,1.5,'#0d0c12'))
b.append(f'<path d="{ring(319,335,-15,0)}" fill="#3a3844" opacity=".7"/>')
b.append(A(317,0,180,7,'#54545f')+A(317,-15,0,5,'#4a4a55'))
# fine graduations
b.append(A(276,0,180,46,'#101016')+A(276,0,180,46,'#6b6a74',TK)+A(309.5,0,180,3.4,'#5b4fc4',TK)+A(303,0,180,6.4,'#2f62f2')+A(303,0,180,2,'#6f9bff','opacity=".7"'))
b.append(A(276,-20.500,0,46,'#101016')+A(276,-20.500,0,46,'#55545e',TK)+A(303,-20.500,0,8,'#55545e',TK))
b.append(A(276,180,187,46,'#55545e',TK+' opacity=".6"')+A(303,180,187,10,'#55545e',TK+' opacity=".5"'))
b.append(A(278,0,180,17,'#101016')+A(278,0,134,13,'#f4f3ef',TK))
b.append(f'<path d="M{P(284.5,134)}A284.5 284.5 0 0 1 {P(284.5,179.2)}L{P(262,179.2)}A262 262 0 0 0 {P(262,161)}L{P(271,157)}A271 271 0 0 0 {P(271,134)}Z" fill="#fbfaf3"/>')
b.append(f'<path d="M{P(284.5,-.8)}A284.5 284.5 0 0 0 {P(284.5,-9)}L{P(289,-11.5)}A289 289 0 0 0 {P(289,-20.500)}L{P(268,-20.500)}A268 268 0 0 1 {P(268,-11)}L{P(271.5,-8.5)}A271.500 271.500 0 0 1 {P(271.5,-.8)}Z" fill="url(#grn)" stroke="#0d0d12" stroke-width="3" paint-order="stroke"/>')
for i in range(1,8):
    big=i in(2,4,6);b.append(tick(284 if big else 294,309 if big else 308,i*22.5,8 if big else 6.5,'#0c0c12' ).replace('stroke-width="8"','stroke-width="12"').replace('stroke-width="6.5"','stroke-width="10"')+tick(285 if big else 295,310 if big else 308,i*22.5,7.5 if big else 6))
b.append(tick(299,310,-10,7)+tick(299,310,-18,7))
b.append(f'<path d="M{P(250,60)}A250 250 0 0 1 {P(250,150)}Q960 215 {P(250,60)}Z" fill="#fff" opacity=".025"/>')
# static text and lamps
T=lambda x,y,s,t,c='#f8f7f3',e='':f'<text x="{x}" y="{y}" font-size="{s}" fill="{c}" {e}>{t}</text>'
b.append(T(992,276,31,'mph')+T(1184,467,26,'Range')+T(1180,508,41,'143')+T(1247,508,24,'miles')+T(1057,508,35,'50')+T(1093,508,23,'°F')+T(750,508,32,'Menu')+T(740,506,32,':'))
b.append('<g transform="translate(716 500) scale(.92)" fill="none" stroke="#f8f7f3"><circle r="16.500" stroke-width="2.600"/><circle r="6.500" fill="#f8f7f3" stroke="none"/><path d="M-9.500 0L-14 -0M9.500 0H14" stroke-width="0"/><path d="M-9.300 -4V4L-14 0ZM9.300 -4V4L14 0ZM-4 9.300H4L0 14Z" fill="#f8f7f3" stroke="none"/><path d="M-11 -26H11L0 -7Z" fill="#f8f7f3" stroke="#22212b" stroke-width="2.500" paint-order="stroke"/></g>')
b.append('<g filter="url(#lit)" fill="#8ce62a">'+T(551,212,23.5,'READY','#8ce62a')+T(1119,110,22,'ACC','#8ce62a')+T(1223,110,22,'LKAS','#8ce62a')+'</g>')
W='#fbfcff'
# battery side
b.append(f'''<g filter="url(#lit)"><path d="M272 302L286 291H362V297.500H318Q311 303 300 303Z" fill="{W}"/><path d="M266 304Q226 330 206 349Q184 366 176 384M167.500 398L158 487" fill="none" stroke="{W}" stroke-width="5"/>
<path d="M168 387H219V393.500H168Z" fill="{W}"/><path d="M153 491H172Q180 491 185 497.500H232V504H153Z" fill="{W}"/>{T(369,307,33,'F',W)}{T(238,512,33,'L',W)}</g>
<g filter="url(#lit)"><path d="M280 305Q236 333 214 353Q193 370 185 384M177 398L167 487" fill="none" stroke="#8fe60f" stroke-width="7.500"/></g>
<g filter="url(#lit)"><path class="fl" d="M77 482H145V493H77ZM77 495H145V506.500H77Z" fill="url(#cells)" transform="matrix(-1 0 0 1 222 0)"/></g>
<g filter="url(#lit)" transform="translate(255 376)"><path d="M10 6L38 6L38 27M14 10" fill="none"/><path d="M40 9V31H9M44 13V35H13" fill="none" stroke="{W}" stroke-width="2.200"/><path d="M0 4H5V0H11V4H22V0H28V4H34V26H0Z" fill="{W}"/><path d="M3.500 8H30.500V18H3.500Z" fill="#10111a"/><path d="M6 12H13V14.500H6ZM20 12H23V9.500H25.500V12H28.500V14.500H25.500V17H23V14.500H20Z" fill="{W}"/></g>''')
# fuel side
cells='<path d="M1680 399H1750L1764 505H1696Z" fill="url(#cells)"/>'
splits=''.join(f'M{1718+i*1.6:.1f} {399+i*11.78:.1f}H{1752+i*1.55:.1f}' for i in range(1,9))
b.append(f'''<g filter="url(#lit)"><path d="M1467 287.500H1545L1559 299H1531Q1521 299 1514 294H1467Z" fill="{W}"/><path d="M1548 302Q1590 331 1612 349Q1640 366 1652 384M1657 397L1671 487M1560 302Q1600 329 1622 347Q1650 366 1661 384M1666 397L1680 487" fill="none" stroke="{W}" stroke-width="5"/>
<path d="M1613 384.500H1664V391H1613Z" fill="{W}"/><path d="M1602 497H1650Q1656 490 1666 490H1684V503.500H1602Z" fill="{W}"/>{T(1441,304,33,'F',W)}{T(1575,511,33,'E',W)}</g>
<g filter="url(#lit)" class="fl">{cells}</g><path d="{splits}" stroke="#0b0c16" stroke-width="1.7" class="fl"/>
<g filter="url(#lit)" transform="translate(1545 372)"><path d="M-3 9V26L-16 17.500Z" fill="{W}"/><path d="M0 3Q0 0 3 0H15Q18 0 18 3V29H21V33H-2V29H0Z" fill="{W}"/><path d="M3.500 4.500H14.500V13H3.500Z" fill="#10111a"/><path d="M18 5L27 10V24Q27 29 23.500 29T20.500 24V18H18" fill="none" stroke="{W}" stroke-width="2.600"/></g>
<g filter="url(#lit)" fill="none" stroke="#35e85c" stroke-width="3.200" transform="translate(1393 335)"><path d="M-4 -7V7Q-12 6 -12 0T-4 -7ZM4 -7V7Q12 6 12 0T4 -7ZM-15 -5L-24 -9M-15 0H-25M-15 5L-24 9M15 -5L24 -9M15 0H25M15 5L24 9"/></g>''')
# live layer
t=[]
t.append('''<defs><radialGradient id="gb"><stop offset="0" stop-color="#4a45ff" stop-opacity=".95"/><stop offset=".45" stop-color="#3330e0" stop-opacity=".42"/><stop offset="1" stop-color="#2a20c0" stop-opacity="0"/></radialGradient><radialGradient id="gg"><stop offset="0" stop-color="#5dff62" stop-opacity=".8"/><stop offset=".45" stop-color="#29c93a" stop-opacity=".34"/><stop offset="1" stop-color="#1aa02a" stop-opacity="0"/></radialGradient><radialGradient id="gw"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="gm" maskUnits="userSpaceOnUse" x="560" y="330" width="180" height="160"><ellipse cx="624" cy="410" rx="86" ry="72" fill="url(#gw)"/></mask></defs>''')
t.append(f'<g id="ev">{A(278,0,39,17,"#101016",'id="evu"')}{A(278,0,39,13,"#1f63ff",TK+' id="evt"')}{A(278,0,30,13,"#2f86ff",'id="evs"')}</g>')
hal=lambda i,g,c:f'<g id="{i}" opacity="0"><g mask="url(#gm)">{A(276,-15,15,46,c,TK)}{A(311,-15,15,12,c,TK)}</g><ellipse cx="596" cy="410" rx="46" ry="46" fill="url(#{g})"/><ellipse cx="634" cy="410" rx="56" ry="50" fill="url(#{g})" opacity=".55"/></g>'
t.append(hal('hb','gb','#7a74ff')+hal('hg','gg','#4fe05a'))
t.append(A(317,0,180,7.5,'#fdfdfb','id="trp" stroke-dasharray="0 999"')+f'<path id="trc" d="{arc(317,0,-20.500)}" pathLength="20.5" fill="none" stroke="#fdfdfb" stroke-width="7.500" stroke-dasharray="0 999"/>')
pin=lambda x:f'<ellipse cx="{x}" cy="410" rx="6.500" ry="4.500" fill="#d9d6cf"/><ellipse cx="{x-1}" cy="408.500" rx="3" ry="1.500" fill="#fff"/>'
t.append(pin(576)+pin(1249))
t.append(f'<path d="M588 406.500H662V413.500H588ZM1162 406.500H1236V413.500H1162Z" fill="#fdfdfb" stroke="#0c0c12" stroke-width="3" paint-order="stroke"/>')
t.append(f'<path id="lab" d="{arc(233,-24,40)}" fill="none"/><g font-size="20" letter-spacing=".5" fill="#f8f7f3"><text><textPath href="#lab" startOffset="{233*math.radians(3.2):.0f}">CHARGE</textPath></text><text><textPath href="#lab" startOffset="{233*math.radians(26.6):.0f}">POWER</textPath></text></g>')
t.append('<g id="needle"><path d="M588 405.800H664V414.200H588Z" fill="#fffefa" stroke="#0c0c12" stroke-width="1.500" stroke-opacity=".6" paint-order="stroke"/></g>')
t.append('<text id="mph" x="984" y="276" font-size="126" text-anchor="end" fill="#f8f7f3">0</text><text id="odo" x="957" y="508" font-size="35" text-anchor="end" fill="#f8f7f3">168378</text><text x="960" y="508" font-size="26" fill="#f8f7f3">miles</text>')
u=[]
u.append('<g filter="url(#lit)"><g id="gp">'+T(566,182,60,'P','#ff3b30')+'</g><g id="gd" opacity="0">'+T(566,182,60,'D',W)+'</g><g id="evl"><path d="M557 226H580L578.500 230.500H566L565 234H577L575.700 238H563.500L562.500 241.500H576L574.500 246H551ZM583 226H591.500L589.500 239L601 226H610L591 246H581.500Z" fill="#8ce62a" transform="translate(-1 -3)"/></g></g>')
u.append('<g id="brk"><ellipse cx="1470" cy="616" rx="88" ry="42" fill="url(#rsp)"/><g filter="url(#lit)">'+T(1438,618,25,'BRAKE','#ff3a2c')+'</g></g>')
STR='M121 285L110 285C74 306 46 330 34 366C22 402 16 448 14 494C20 450 26 408 38 374C52 338 84 312 121 285Z'
wh=f'<ellipse cx="46" cy="380" rx="46" ry="150" fill="url(#gw2)" opacity=".3"/><path d="{STR}" fill="#fff" stroke="#fff" stroke-width="2" filter="url(#lit)"/>'
u.append(f'<radialGradient id="gw2"><stop offset="0" stop-color="#eafff0"/><stop offset="1" stop-color="#d8ffe4" stop-opacity="0"/></radialGradient><g id="amw" opacity="0">{wh}<g transform="matrix(-1 0 0 1 {2*CX} 0)">{wh}</g></g>')
VB=f'viewBox="0 20 1824 640"'
out=f'<svg id="bs" {VB} role="img" aria-label="Drawing of my car’s instrument cluster at night">{"".join(b)}</svg>\n    <canvas id="fac"></canvas><canvas id="map" role="img" aria-label="Moving street map on the instrument cluster"></canvas>\n    <svg id="lm" {VB} aria-hidden="true">{"".join(u)}</svg><svg id="lv" {VB} aria-hidden="true">{"".join(t)}</svg>'
out=re.sub(r'(\d\.\d)00\b',r'\1',out)
if __name__=='__main__':
    p='src/index.html';s=open(p).read()
    i=s.index('<div id="pod">')+len('<div id="pod">');j=s.index('</div></div>\n  <div id="ctl">')
    s=s[:i]+out+s[j:]
    open(p,'w').write(s);print(len(out))

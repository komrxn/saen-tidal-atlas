import React from 'react';
import {createRoot} from 'react-dom/client';
import {Player} from '@remotion/player';
import {Easing, interpolate, useCurrentFrame} from 'remotion';

const frames = 160;

const continent = 'M-60 -12L279-12C310 30 365 26 392 52L436 57 456 89 491 99 523 80 563 86 579 115 621 126 639 157 620 187 638 207 671 210 689 237 673 259 682 281 653 300 658 328 632 347 604 347 588 366 597 388 624 393 653 379 682 394 670 419 698 447 690 475 658 495 666 528 635 560 613 579 611 614 584 630 558 666 538 685 506 704 488 739H-60Z';
const ridges = [
  'M-20 116C121 24 270 77 388 137S487 234 591 238',
  'M-20 147C112 79 260 96 367 155S473 265 587 254',
  'M-20 173C137 106 253 128 353 181S470 288 572 276',
  'M-20 205C143 128 246 153 341 204S454 310 571 298',
  'M-20 234C139 161 233 177 330 223S445 335 553 317',
  'M-20 261C115 207 231 210 307 244S409 350 515 339',
  'M-20 319C127 249 222 255 300 281S396 379 495 377',
  'M-20 381C124 314 223 313 290 341S354 420 471 412',
  'M-20 432C118 363 197 363 274 389S354 475 468 450',
  'M-20 475C114 412 188 423 264 447S348 514 448 491',
  'M-20 525C93 472 173 470 251 491S351 557 470 524',
  'M-20 578C85 513 168 520 251 543S348 603 489 564',
  'M-20 633C88 574 160 568 244 591S351 645 507 612',
];

const basin = 'M951 254C884 278 827 344 737 336C704 329 705 276 668 241C618 192 554 172 490 180C426 174 367 198 328 236C291 268 272 322 274 377C276 446 315 498 378 527C439 564 522 560 593 530C647 510 695 465 717 409C746 365 829 407 900 373L979 325Z';
const innerShore = 'M737 336C704 329 705 276 668 241C618 192 554 172 490 180C426 174 367 198 328 236C291 268 272 322 274 377C276 446 315 498 378 527C439 564 522 560 593 530C647 510 695 465 717 409';
const towns = [
  {label:'TEV', x:490, y:182, dx:-22, dy:-22},
  {label:'VEL', x:278, y:373, dx:-77, dy:-13},
  {label:'NERA', x:603, y:525, dx:12, dy:38},
];

function CalderaChart({opacity, scale, townsAlpha}) {
  return <g opacity={opacity} transform={`translate(480 360) scale(${scale}) translate(-480 -360)`}>
    <path d="M0 0H803Q832 121 806 216T795 331Q771 385 807 439T805 578Q750 643 771 720H0Z" fill="url(#talren-land)" stroke="#a8b99b" strokeWidth="1.2"/>
    <g fill="none" stroke="#b4bca1" strokeOpacity=".35">
      <path d="M771 313C749 238 692 118 539 107C402 78 267 124 216 234C144 352 173 490 289 579C418 665 614 644 746 481"/>
      <path d="M785 299C780 217 705 93 553 82C392 59 258 109 195 219C119 357 162 504 278 601C414 695 629 666 754 499"/>
      <path d="M740 315C718 220 645 145 531 143C401 125 292 178 247 269C198 376 224 481 317 555C443 629 620 605 722 449"/>
      <path d="M750 304C725 206 649 132 532 128C400 110 279 164 233 260C183 376 212 494 305 564C436 649 627 624 735 465"/>
    </g>
    <path d={basin} fill="url(#talren-depth)"/>
    <path d={innerShore} fill="none" stroke="#c6c8a1" strokeWidth="2"/>
    <g fill="none" stroke="#93c7c2" strokeWidth="1.5" strokeOpacity=".65">
      <path d="M754 356c50 4 93-21 145-40m-149 58c60 7 103-16 159-35"/>
      <path d="M789 361c-36 8-62 8-91 3m12-6-12 6 10 9"/>
      <path d="M304 375C318 267 442 212 550 223s142 58 157 124m-385 57c29 78 137 121 215 101 51-9 110-30 143-80" opacity=".64"/>
    </g>
    <g fontFamily="Menlo,monospace" fontSize="21" fill="#f0e0b7">
      <text x="116" y="205" fill="#c3cba8">Crater rim</text>
      <path d="M224 211h45l35 34" fill="none" stroke="#b8c7a6" strokeWidth="1.2"/>
      <text x="760" y="285">Breach to sea</text>
      <path d="M795 294l-24 36" fill="none" stroke="#e0d6aa" strokeWidth="1.2"/>
      <text x="799" y="456" fill="#bcd8ce">Eastern Sea</text>
      <path d="M788 624v10h116v-10" fill="none" stroke="#d9cca9" strokeWidth="1.3"/>
      <text x="823" y="659" fontSize="18">5 km</text>
    </g>
    <text x="491" y="358" fill="#f0e0b7" textAnchor="middle" fontFamily="Georgia,serif" fontSize="37">Un Caldera</text>
    <text x="491" y="395" fill="#bcd8ce" textAnchor="middle" fontFamily="Menlo,monospace" fontSize="20">Flooded crater · 19 km across</text>
    <g opacity={townsAlpha} fill="#f4da99" fontFamily="Menlo,monospace" fontSize="22" fontWeight="bold">
      {towns.map(({label,x,y,dx,dy}) => <g key={label}>
        <circle cx={x} cy={y} r="10" fill="#1a3436" stroke="#f4da99" strokeWidth="1.6"/>
        <circle cx={x} cy={y} r="4"/>
        <text x={x+dx} y={y+dy} stroke="#172a2a" strokeWidth="5" paintOrder="stroke">{label}</text>
      </g>)}
    </g>
  </g>;
}

function Talren() {
  const frame = useCurrentFrame();
  const bounds = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
  const smooth = {...bounds, easing:Easing.inOut(Easing.cubic)};
  const zoom = interpolate(frame, [8, 101], [1, 3.15], smooth);
  const center = interpolate(frame, [8, 101], [570, 480], smooth);
  const detail = interpolate(frame, [58, 101], [0, 1], smooth);
  const reveal = interpolate(frame, [7, 42], [0, 1], bounds);
  const townsAlpha = interpolate(frame, [94, 134], [0, 1], bounds);
  return <svg width="960" height="720" viewBox="0 0 960 720" data-map-frame={frame} data-map-detail={detail.toFixed(3)} style={{overflow:'hidden'}}>
    <defs>
      <linearGradient id="talren-land" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#14241b"/><stop offset=".55" stopColor="#53705a"/><stop offset="1" stopColor="#213e32"/>
      </linearGradient>
      <radialGradient id="talren-soundings">
        <stop offset="0" stopColor="#92bda9" stopOpacity=".5"/><stop offset="1" stopColor="#535c4d" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id="talren-depth">
        <stop offset="0" stopColor="#122a31"/><stop offset="1" stopColor="#2b5b5c"/>
      </radialGradient>
      <pattern id="talren-grid" width="46" height="46" patternUnits="userSpaceOnUse">
        <path d="M46 0H0V46" fill="none" stroke="#e4d7b2" strokeOpacity=".21"/>
      </pattern>
      <clipPath id="talren-shore"><path d={continent}/></clipPath>
    </defs>
    <rect x="10" y="10" width="940" height="700" fill="#142a2c"/>
    <g transform={`translate(${center} 365) scale(${zoom}) translate(-610 -365)`} opacity={1 - detail}>
      <path d={continent} fill="url(#talren-land)" stroke="#dec9a0" strokeWidth="1.6"/>
      <g clipPath="url(#talren-shore)" fill="none" stroke="#d2ca9d" strokeWidth=".7" opacity=".43">
        {ridges.map(d=><path key={d} d={d}/>)}
        <path d="M132 0c72 85-37 158 19 239 55 80 140 48 169 127 27 74-83 161-36 288" strokeWidth="1.3"/>
      </g>
      <path d="M648 289c102 33 140 123 133 196-13 106-85 195-206 242m90-463c126 25 186 119 189 214 2 118-68 210-138 256" fill="none" stroke="#9dbba4" strokeWidth=".85" opacity=".36"/>
      <ellipse cx="643" cy="372" rx="106" ry="83" fill="url(#talren-soundings)"/>
      <g opacity={.55 + .45 * reveal}>
        <circle cx="618" cy="366" r="26" fill="none" stroke="#efd6a6" strokeWidth="1" opacity=".65"/>
        <circle cx="618" cy="366" r="12" fill="none" stroke="#efd6a6" strokeWidth="1"/>
        <circle cx="618" cy="366" r="4.2" fill="#fff0bb"/>
        <path pathLength="1" strokeDasharray="1" strokeDashoffset={1-reveal} d="M635 364h36l19-23h80" stroke="#ffe6ac" strokeWidth="1.15" fill="none"/>
        <text x="685" y="329" fill="#fee5b2" fontFamily="Menlo,monospace" fontSize="20" opacity={reveal}>UN CALDERA</text>
      </g>
      <text x="175" y="361" fill="#f9e4bc" fontFamily="Georgia,serif" fontSize="39" letterSpacing="4">TALREN</text>
      <text x="705" y="494" fill="#d5e1cc" fontFamily="Georgia,serif" fontStyle="italic" fontSize="24" opacity=".82">Eastern Sea</text>
    </g>
    <CalderaChart opacity={detail} scale={interpolate(frame, [58, 153], [.72, 1], smooth)} townsAlpha={townsAlpha}/>
    <rect x="10" y="10" width="940" height="700" fill="url(#talren-grid)" stroke="#d9c69c" strokeOpacity=".46"/>
    <text x="44" y="69" fontFamily="Menlo,monospace" fontSize="21" letterSpacing="1.7" fill="#f3e2bb">{frame < 78 ? 'EIR / EASTERN TALREN' : 'TALREN / UN CALDERA'}</text>
    <path d="M884 61V119m-23-29h46m-23-29-6 13m6-13 6 13" fill="none" stroke="#e6d5ac" strokeWidth="1.15"/>
    <text x="879" y="51" fontFamily="Menlo,monospace" fontSize="13" fill="#f3e2bb">N</text>
  </svg>;
}

export function mountTalrenMap(node) {
  const root = createRoot(node);
  let player;
  let frame = 0;
  root.render(<Player
    ref={instance => {
      player = instance;
      if (instance && frame) instance.seekTo(frame);
    }}
    component={Talren}
    compositionWidth={960}
    compositionHeight={720}
    durationInFrames={frames}
    fps={30}
    style={{width:'100%', height:'100%'}}
    autoPlay={false}
    controls={false}
    clickToPlay={false}
    doubleClickToFullscreen={false}
    disableSpaceKeyControl
    allowFullscreen={false}
    numberOfSharedAudioTags={0}
    acknowledgeRemotionLicense
  />);
  return progress => {
    const next = Math.round((frames - 1) * progress);
    if (next === frame) return;
    frame = next;
    if (player && player.getCurrentFrame() !== frame) player.seekTo(frame);
  };
}

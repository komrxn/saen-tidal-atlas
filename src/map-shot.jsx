import React from 'react';
import {createRoot} from 'react-dom/client';
import {Player} from '@remotion/player';
import {interpolate, useCurrentFrame} from 'remotion';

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

function Talren() {
  const frame = useCurrentFrame();
  const bounds = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
  const zoom = interpolate(frame, [0, 38, 159], [1, 1.04, 1.85], bounds);
  const reveal = interpolate(frame, [24, 96], [0, 1], bounds);
  const marker = interpolate(frame, [15, 52], [.36, 1], bounds);
  const circle = interpolate(frame, [28, 118], [18, 52], bounds);
  return <svg width="960" height="720" viewBox="0 0 960 720" data-map-frame={frame}>
    <defs>
      <linearGradient id="talren-land" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#14241b"/><stop offset=".55" stopColor="#53705a"/><stop offset="1" stopColor="#213e32"/>
      </linearGradient>
      <radialGradient id="talren-soundings">
        <stop offset="0" stopColor="#92bda9" stopOpacity=".5"/><stop offset="1" stopColor="#535c4d" stopOpacity="0"/>
      </radialGradient>
      <pattern id="talren-grid" width="46" height="46" patternUnits="userSpaceOnUse">
        <path d="M46 0H0V46" fill="none" stroke="#e4d7b2" strokeOpacity=".21"/>
      </pattern>
      <clipPath id="talren-shore"><path d={continent}/></clipPath>
    </defs>
    <rect x="10" y="10" width="940" height="700" fill="url(#talren-grid)" stroke="#d9c69c" strokeOpacity=".46"/>
    <g transform={`translate(570 365) scale(${zoom}) translate(-610 -365)`}>
      <path d={continent} fill="url(#talren-land)" stroke="#dec9a0" strokeWidth="1.6"/>
      <g clipPath="url(#talren-shore)" fill="none" stroke="#d2ca9d" strokeWidth=".7" opacity=".43">
        {ridges.map(d=><path key={d} d={d}/>)}
        <path d="M132 0c72 85-37 158 19 239 55 80 140 48 169 127 27 74-83 161-36 288" strokeWidth="1.3"/>
      </g>
      <path d="M648 289c102 33 140 123 133 196-13 106-85 195-206 242m90-463c126 25 186 119 189 214 2 118-68 210-138 256" fill="none" stroke="#9dbba4" strokeWidth=".85" opacity=".36"/>
      <ellipse cx="643" cy="372" rx="106" ry="83" fill="url(#talren-soundings)"/>
      <g opacity={marker}>
        <circle cx="618" cy="366" r={circle} fill="none" stroke="#efd6a6" strokeWidth=".85" opacity={.8 - .4 * reveal}/>
        <circle cx="618" cy="366" r="12" fill="none" stroke="#efd6a6" strokeWidth="1"/>
        <circle cx="618" cy="366" r="4.2" fill="#fff0bb"/>
        <path pathLength="1" strokeDasharray="1" strokeDashoffset={1-reveal} d="M635 364h36l19-23h80" stroke="#ffe6ac" strokeWidth="1.15" fill="none"/>
        <text x="692" y="329" fill="#fee5b2" fontFamily="Menlo,monospace" fontSize="12" letterSpacing="1.5" opacity={reveal}>UN CALDERA</text>
      </g>
      <text x="175" y="361" fill="#f9e4bc" fontFamily="Georgia,serif" fontSize="39" letterSpacing="4">TALREN</text>
      <text x="774" y="494" fill="#d5e1cc" fontFamily="Georgia,serif" fontStyle="italic" fontSize="18" letterSpacing="2" opacity=".77">Eastern Sea</text>
    </g>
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

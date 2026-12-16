// Positions follow the front view shown in the game's controller lessons.
(() => {
  const guide = document.querySelector('#controls');
  const diagram = guide.querySelector('.diagram');
  const tip = guide.querySelector('.hint p');
  const devices = [...guide.querySelectorAll('[data-device]')];
  const actions = [...guide.querySelectorAll('[data-action]')];
  const bindings = {
    move:  {ps:'Left stick', xbox:'Left stick', keys:'WASD', tip:'Move as you hit to use your Raider’s directional attack.'},
    lock:  {ps:'L2', xbox:'LT', keys:'Tab', tip:'Hold to track a target. Flick the right stick to switch targets.',
            keyTip:'Hold Tab to track a target. Tap an arrow key to switch targets.'},
    use:   {ps:'Cross', xbox:'A', keys:'E', tip:'Tap to collect loot or the trophy. Hold near a fallen ally to revive them.'},
    map:   {ps:'D-pad up', xbox:'D-pad up', keys:'M', tip:'Check the full island map for your crew and the next objective.'},
    hit:   {ps:'Square', xbox:'X', keys:'J', tip:'Tap for a quick hit or hold to charge. Moving changes your attack.'},
    skill: {ps:'Triangle', xbox:'Y', keys:'K', tip:'Use your special attack. As Ardan, hold and release to spin through a crowd.'},
    class: {ps:'R2', xbox:'RT', keys:'Left Shift', tip:'As Ardan, hold to guard. Stand still and tap just before impact to parry.'},
    dodge: {ps:'Circle', xbox:'B', keys:'Space', tip:'Tap to dodge or hold to sprint. Attacks and dodges share stamina.'}
  };
  const symbols = {
    Square: '<rect x="-9" y="-9" width="18" height="18" rx="1"/>',
    Triangle: '<path d="M0 -11 11 9H-11Z"/>',
    Circle: '<circle r="10"/>',
    Cross: '<path d="M-8 -8 8 8M8 -8 -8 8"/>'
  };
  const colors = {
    Square:'#ffacdb', Triangle:'#6df4c4', Circle:'#ff877e', Cross:'#81c4ff',
    X:'#77c2ff', Y:'#ffd65c', B:'#ff867d', A:'#9bee88'
  };
  let device = 'ps';
  let selected = 'hit';
  const glyph = name => symbols[name]
    ? `<g fill="none" stroke="currentColor" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">${symbols[name]}</g>`
    : `<text y="8" font-size="23">${name}</text>`;

  function badge(name) {
    if (colors[name]) return `<span class="face" style="color:${colors[name]}"><svg viewBox="-17 -17 34 34">${glyph(name)}</svg></span>`;
    if (name === 'WASD') return '<span class="wasd"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span>';
    if (name === 'Left stick') return '<span class="stick-badge">L</span>';
    if (name === 'D-pad up') return '<span class="map-badge"><svg viewBox="0 0 32 32"><path d="M10 2H22V10H30V22H22V30H10V22H2V10H10Z" fill="#324c57" stroke="#859a9e"/><path d="M11 3H21V12L16 16 11 12Z" fill="#ffd580"/><path d="M13 10 16 6 19 10Z" fill="#0a202a"/></svg></span>';
    return `<kbd>${name}</kbd>`;
  }

  const finishes = `<defs>
    <linearGradient id="porcelain" x2=".18" y2="1">
      <stop stop-color="#fffcee"/><stop offset=".38" stop-color="#e8e8d6"/>
      <stop offset=".78" stop-color="#a7bbba"/><stop offset="1" stop-color="#536f79"/>
    </linearGradient>
    <linearGradient id="hull" x2="0" y2="1">
      <stop stop-color="#325564"/><stop offset=".56" stop-color="#112e3a"/><stop offset="1" stop-color="#071922"/>
    </linearGradient>
    <linearGradient id="brass" x2=".2" y2="1">
      <stop stop-color="#fff2bd"/><stop offset=".48" stop-color="#e1ae58"/><stop offset="1" stop-color="#865323"/>
    </linearGradient>
    <radialGradient id="rubber" cx=".42" cy=".24" r=".85">
      <stop stop-color="#49616b"/><stop offset=".7" stop-color="#193341"/><stop offset="1" stop-color="#091823"/>
    </radialGradient>
  </defs>`;

  function stick(x, y, move) {
    return `<g transform="translate(${x} ${y})" ${move ? 'data-lit="move"' : ''}>
      <circle r="46" fill="url(#hull)" stroke="#061420" stroke-width="3"/>
      <circle r="39" stroke="#829599" stroke-width="1.5" fill="#05111a"/>
      <circle r="32" cy="-2" class="cap" fill="url(#rubber)" stroke="#526d78" stroke-width="3"/>
      <circle r="25" cy="-2" fill="none" stroke="#a6bbc0" stroke-width="1.8" stroke-dasharray="1 3" opacity=".7"/>
      <text y="5" font-size="19" fill="currentColor">${move ? 'L':'R'}</text>
    </g>`;
  }
  function crossPad(x,y) {
    return `<g transform="translate(${x} ${y})"><circle r="46" fill="#081825" stroke="#7a8c92" stroke-width="2"/>`+
      [0,90,180,270].map(angle => `<g transform="rotate(${angle})" ${angle === 0 ? 'data-lit="map"' : ''}>
        <path class="cap" d="M-13 -38H13V-16L0 -3 -13 -16Z" fill="url(#hull)" stroke="#546d7a" stroke-width="1.5"/>
        <path d="M-6 -22L0 -31 6 -22Z" fill="currentColor"/>
      </g>`).join('') + '</g>';
  }

  function controller() {
    const ps = device === 'ps';
    const shoulders = [93,387].map((x,i) => {
      const action = i ? 'class' : 'lock';
      return `<g transform="translate(${x} 0)">
        <g data-lit="${action}">
          <path class="cap" d="M-35 51V28Q-34 12 -20 11L20 11Q34 12 35 28V51Z" fill="url(#hull)" stroke="#8fabad" stroke-width="2"/>
          <text y="39" font-size="23">${bindings[action][device]}</text>
        </g>
        <rect x="-42" y="49" width="84" height="33" rx="11" fill="url(#hull)" stroke="#a3b3ad" stroke-width="2"/>
        <text y="71" font-size="18">${i?'R':'L'}${ps?'1':'B'}</text>
      </g>`;
    }).join('');
    const face = ['skill','dodge','use','hit'].map((action,i) => {
      const label = bindings[action][device];
      const [x,y] = [[382,120],[423,161],[382,202],[341,161]][i];
      return `<g transform="translate(${x} ${y})" data-lit="${action}" style="color:${colors[label]}">
        <circle r="22" cy="2" fill="#010b14"/>
        <circle class="cap" r="20" fill="url(#rubber)" stroke="#425361" stroke-width="1.5"/>
        ${glyph(label)}
      </g>`;
    }).join('');
    // On Xbox the D-pad and left stick trade places.
    return `<svg viewBox="0 0 480 352" class="controller-art">
      ${finishes}${shoulders}
      <path d="M81 80C45 90 23 190 14 268Q7 335 42 340Q67 346 103 287L138 249H342L377 287Q413 346 438 340Q473 335 466 268C457 190 435 90 399 80Q240 62 81 80Z" fill="#020b12" stroke="#010c13" stroke-width="7"/>
      <path d="M81 80C41 90 16 216 14 270Q10 330 42 335Q66 337 103 274L130 229H350L377 274Q414 337 438 335Q470 330 466 270C464 216 439 90 399 80Q240 62 81 80Z" fill="url(#porcelain)" stroke="#e1eadc" stroke-width="2"/>
      <path d="M126 96Q240 76 354 96L351 190 414 305Q381 278 341 246Q321 270 299 265L265 252H215L181 265Q159 270 139 246Q99 278 66 305L129 190Z" fill="url(#hull)" stroke="#102631" stroke-width="3"/>
      <path d="M146 86Q240 80 334 86L321 134Q318 146 302 146H178Q162 146 159 134Z" fill="#0b2d38" stroke="url(#brass)" stroke-width="2.5"/>
      <circle cx="240" cy="114" r="21" fill="none" stroke="#bc9e66" stroke-width="1.5"/>
      <use href="#star" x="216" y="90" width="48" height="48" color="#ffda8d"/>
      <path d="M218 162H262M224 169H256" stroke="#061822" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 7"/>
      <rect x="230" y="208" width="20" height="7" rx="3.5" fill="url(#brass)"/>
      <g fill="url(#rubber)" stroke="#081726" stroke-width="2"><rect x="124" y="96" width="14" height="26" rx="7"/><rect x="342" y="96" width="14" height="26" rx="7"/></g>
      ${stick(ps?175:97, ps?217:161, true)}${crossPad(ps?97:175,ps?161:217)}
      ${stick(305,217,false)}${face}
    </svg>`;
  }

  function keyboard() {
    const rows = [
      [['Esc',1], ...'1234567890-=', ['←',2]],
      [['Tab',1.5], ...'QWERTYUIOP[]', ['\\',1.5]],
      [['Caps',1.75], ..."ASDFGHJKL;'", ['Enter',2.25]],
      [['Shift',2.25], ...'ZXCVBNM,./', ['Shift',2.75]],
      [['Ctrl',1.25],['◆',1.25],['Alt',1.25],['Space',6.25],['Alt',1.25],['Fn',1.25],['Ctrl',1.25],['◆',1.25]]
    ];
    const keys = rows.map((row,r) => {
      let x = 16;
      return row.map((key,i) => {
        const [label,units] = Array.isArray(key)?key:[key,1];
        const width = units*40 - 5;
        const action = label === 'Shift' ? (i===0 ? 'class' : null)
          : 'WASD'.includes(label) ? 'move'
          : Object.keys(bindings).find(id => bindings[id].keys === label);
        const cap = `<g transform="translate(${x} ${17+r*43})" ${action ? 'data-lit="'+action+'"' : 'class="inert"'}>
          <rect width="${width}" y="3" height="37" rx="6" fill="#020d14"/>
          <rect width="${width}" height="35" rx="6" class="cap" fill="url(#hull)" stroke="#5d7b86" stroke-width="1.5"/>
          <text x="${width/2}" y="24" font-size="${label.length>1 ? 15:20}">${label}</text>
        </g>`;
        x+=units*40;
        return cap;
      }).join('');
    }).join('');
    return `<svg viewBox="0 0 627 247" class="keyboard-art">${finishes}
      <rect x="2" y="3" width="623" height="241" rx="15" fill="#081d29" stroke="url(#brass)" stroke-width="3"/>
      <rect x="8" y="9" width="611" height="229" rx="11" fill="#051720" stroke="#52707d"/>
      ${keys}</svg>`;
  }

  function light(action) {
    const info = bindings[action];
    for (const part of diagram.querySelectorAll('[data-lit]')) {
      part.classList.toggle('lit', part.dataset.lit === action);
    }
    for (const button of actions) {
      button.classList.toggle('active', button.dataset.action === action);
    }
    const text = device === 'keys' && info.keyTip ? info.keyTip : info.tip;
    if (tip.textContent !== text) tip.textContent = text;
  }
  function select(action) {
    selected = action;
    for (const button of actions) {
      button.setAttribute('aria-pressed', String(button.dataset.action === action));
    }
    light(action);
  }
  function draw(name) {
    device = name;
    devices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.device === device)));
    diagram.innerHTML = device === 'keys' ? keyboard() : controller();
    for (const button of actions) {
      const action = button.dataset.action;
      const key = bindings[action][device];
      button.dataset.label ??= button.textContent;
      let cue = '';
      if (action === 'lock') cue = 'Hold';
      if (action === 'dodge') cue = 'Hold to sprint';
      button.innerHTML = `<span class="binding-name">${button.dataset.label}${cue?`<small>${cue}</small>`:''}</span>
        <span class="binding-key" aria-hidden="true">${badge(key)}</span>`;
      button.setAttribute('aria-label', [button.dataset.label,key,cue].filter(Boolean).join(', '));
    }
    select(selected);
  }

  devices.forEach(button => button.onclick = () => draw(button.dataset.device));
  // The diagram and the labelled buttons both select the same action.
  diagram.onclick = event => {
    const part = event.target.closest('[data-lit]');
    if (part) select(part.dataset.lit);
  };
  diagram.onpointerover = event => {
    if (event.pointerType !== 'mouse') return;
    light(event.target.closest('[data-lit]')?.dataset.lit || selected);
  };
  diagram.onpointerleave = () => light(selected);
  actions.forEach(button => {
    button.onclick = () => select(button.dataset.action);
    button.onpointerenter = event => {
      if (event.pointerType === 'mouse') light(button.dataset.action);
    };
    button.onpointerleave = () => light(selected);
    button.onfocus = () => light(button.dataset.action);
    button.onblur = () => light(selected);
  });
  draw(device);
})();

// Match the game’s starting loadouts. A learned power can change either slot.
(() => {
  const heroes = [
    ['Ardan', 'Vanguard', 'Whirlwind', 'Guard and parry',
      'Stand between your crew and the pack. Block the first blow, then spin through the crowd.', 'a bronze shield and a red cape'],
    ['Iri', 'Assassin', 'Shadow ambush', 'Vanish',
      'Slip out of sight and strike from behind. Save a dodge for the way out.', 'a purple hood and curved blades'],
    ['Rook', 'Duelist', 'Saber rush', 'Feint',
      'Dash through a gap, then step back. Keep your opponent at the tip of your saber.', 'a spotted lynx face and a crescent saber'],
    ['Shen', 'Skirmisher', 'Skyfall', 'Stillness',
      'Leap into a pack to stun it. Root nearby enemies while your allies close in.', 'jade beads and saffron wraps'],
    ['Kest', 'Wind archer', 'Piercing volley', 'Sky arrow',
      'Mark a target from above. Line up the pack and send a volley straight through it.', 'white eagle feathers and a bow'],
    ['Vael', 'Burst mage', 'Starbeam', 'Gravity well',
      'Pull foes together with a falling meteor. Fire a beam through the group before they scatter.', 'a starry hood and violet robes'],
    ['Kira', 'Hunter', 'Trap', 'Pet lock',
      'Set a trap and send your hound after a target. Stand still for a single shot or move to fire a spread.', 'a scattergun and her hunting hound'],
    ['Ashka', 'Pirate', 'Pistol shot', 'Cannonball',
      'Chain cutlass strikes up close. Knock a pack back with a cannonball, then pick off a straggler.', 'a tricorn hat, a cutlass and a brass peg leg'],
    ['Solenne', 'Healer', 'Dawn Halo', 'Sanctuary',
      'Heal your crew on the move. Throw a halo through foes and catch allies on its return to shield them.', 'white braids and a sun staff'],
    ['Lio', 'Spirit guide', 'Swap spirits', 'Send spirit',
      'Send Jade to heal a friend or Ember to drain a foe. Keep the spirit in place while you aim your own attacks.', 'a fox’s tail and a glowing jade lantern'],
    ['Oru', 'Support shaman', 'Spirit drum', 'Wind rite',
      'Protect your crew with thorns. When a trap catches your allies, free them and give them a burst of speed.', 'a white mane, blue cheek ridges and a carved staff'],
    ['Neris', 'Tank', 'Dragnet', 'Shell guard and parry',
      'Snare enemies and draw them to your shell. Strike between casts to renew your ward.', 'a turtle shell and a reef trident'],
    ['Tor', 'Drain tank', 'Blood rush', 'War cry',
      'Draw enemies into reach of your axes. Drain their health to stay in the fight.', 'curled ram horns and twin axes'],
    ['Brann', 'Cover tank', 'Breakwater', 'Guard and parry',
      'Stand beside a teammate to cover them. Push attackers away with Breakwater and shield the crew.', 'ivory tusks and a ship’s wheel shield'],
    ['Fern', 'Hybrid', 'Form skill', 'Wildshape',
      'Heal as a stag, defend as a bear, pounce as a puma or take flight as an owl. Your skill changes with your shape.', 'branching antlers and a living staff']
  ];

  const section = document.getElementById('raiders');
  const roster = section.querySelector('.roster');
  const panel = section.querySelector('#hero-profile');
  const painting = panel.querySelector('img');
  const enlarge = panel.querySelector('.illustration');
  const looks = [...panel.querySelectorAll('[data-look]')];
  let selected = heroes.findIndex(([name]) => name === 'Lio');
  let look = panel.querySelector('[aria-pressed=true]').dataset.look;

  function showLook() {
    const [name, , , , , details] = heroes[selected];
    painting.alt = name + ' in the ' + look + ' outfit with ' + details;
    painting.src = 'media/heroes/' + name.toLowerCase() + '-' + look + '.webp';
    enlarge.setAttribute('aria-label', 'Enlarge ' + painting.alt);
    looks.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.look === look)));
  }

  function select(index, focus = false) {
    selected = (index + heroes.length) % heroes.length;
    const [name, role, skill, signature, description] = heroes[selected];
    tabs.forEach((button, i) => {
      button.tabIndex = i === selected ? 0 : -1;
      button.setAttribute('aria-selected', String(i === selected));
    });
    panel.setAttribute('aria-labelledby', tabs[selected].id);
    panel.querySelector('.profession').textContent = role;
    panel.querySelector('h3').textContent = name;
    panel.querySelector('p').textContent = description;
    panel.querySelector('.skill').textContent = skill;
    panel.querySelector('.signature').textContent = signature;
    showLook();
    if (focus) tabs[selected].focus();
  }

  const tabs = heroes.map(([name], i) => {
    const button = document.createElement('button');
    button.id = 'choose-' + name.toLowerCase();
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', panel.id);
    const avatar = new Image(144, 144);
    avatar.loading = 'lazy';
    avatar.alt = '';
    avatar.src = 'media/heroes/' + name.toLowerCase() + '.webp';
    button.append(avatar, name);
    button.onclick = () => select(i);
    roster.append(button);
    return button;
  });

  roster.addEventListener('keydown', event => {
    const columns = getComputedStyle(roster).gridTemplateColumns.split(' ').length;
    const jump = {
      ArrowLeft: selected - 1, ArrowRight: selected + 1,
      ArrowDown: selected + columns, ArrowUp: selected - columns,
      Home: 0, End: heroes.length - 1
    };
    if (!Object.hasOwn(jump, event.key)) return;
    event.preventDefault();
    select(jump[event.key], true);
  });
  enlarge.onclick = () => {
    const image = painting.cloneNode();
    image.loading = 'eager';
    openViewer('outfit', heroes[selected][0] + ' · ' + look[0].toUpperCase() + look.slice(1), image);
  };
  section.querySelector('.prev').onclick = () => select(selected - 1);
  section.querySelector('.next').onclick = () => select(selected + 1);
  looks.forEach(button => {
    button.onclick = () => {
      look = button.dataset.look;
      showLook();
    };
  });
  select(selected);
})();

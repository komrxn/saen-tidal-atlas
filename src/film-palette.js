const palettes = {
  home:      {horizon:'#0a171b', light:'#afcdd2', lamp:'#ffbd79', accent:'#efd2a4'},
  origins:   {horizon:'#142327', light:'#b4cfc8', lamp:'#eed7a4', accent:'#c8e0c7'},
  stone:     {horizon:'#202620', light:'#c8ccad', lamp:'#e8c187', accent:'#dddcb4'},
  bronze:    {horizon:'#2a1b15', light:'#f0c59b', lamp:'#ff9e5a', accent:'#f4c38d'},
  culture:   {horizon:'#20271b', light:'#d5dca6', lamp:'#f4bb72', accent:'#e9d5a2'},
  storm:     {horizon:'#111a2a', light:'#90abc9', lamp:'#c3c9eb', accent:'#c4d9f0'},
  science:   {horizon:'#102323', light:'#b5dad0', lamp:'#a6d9be', accent:'#c1e3cf'},
  threshold: {horizon:'#17252a', light:'#a1c5d3', lamp:'#f2ca90', accent:'#d0e0e3'},
  machine:   {horizon:'#261c17', light:'#dfc794', lamp:'#f6a269', accent:'#f1cc9b'},
  war:       {horizon:'#171e2a', light:'#a5adba', lamp:'#e39778', accent:'#efc8b4'},
  electric:  {horizon:'#101e2b', light:'#a4ccf1', lamp:'#cad8f9', accent:'#c3def3'},
  network:   {horizon:'#112329', light:'#a9dee4', lamp:'#9ddccd', accent:'#bee8dc'},
  today:     {horizon:'#19261e', light:'#d1dcba', lamp:'#f2d19a', accent:'#e9dfb2'},
};

export function createPaletteSampler(chapters) {
  const colors = chapters.map(id => palettes[id]);
  return position => {
    const index = Math.max(0, Math.min(Math.floor(position - .18), colors.length - 1));
    const t = Math.max(0, Math.min((position - index - .78) / .4, 1));
    return {
      from: colors[index],
      to: colors[Math.min(index + 1, colors.length - 1)],
      amount: t * t * (3 - 2 * t),
    };
  };
}

export function cssPaletteColor(from, to, amount) {
  return `color-mix(in srgb, ${from}, ${to} ${(amount * 100).toFixed(1)}%)`;
}

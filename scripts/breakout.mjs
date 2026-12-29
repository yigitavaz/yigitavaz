import { ArcadeRenderer } from 'pacman-contribution-graph';

// Library colors -> site palette.
const COLORS = {
  light: {
    '#ffffff': '#c9ebfa',
    '#ebedf0': '#acdcf0',
    '#9be9a8': '#8ecbe4',
    '#40c463': '#55b48d',
    '#30a14e': '#2f8f6b',
    '#216e39': '#15324a',
    '#57606a': '#15324a',
    '#000000': '#d8475d',
  },
  dark: {
    '#0d1117': '#16305e',
    '#161b22': '#1f4079',
    '#0e4429': '#2b5597',
    '#006d32': '#4796a3',
    '#26a641': '#86ccff',
    '#39d353': '#ffe28c',
    '#8b949e': '#eef6ff',
    '#ffffff': '#ffa66e',
  },
};

// The library only gets the calendar we already fetched: no token, no network.
export async function breakout(mode, login, calendar) {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json(calendar);
  try {
    const svg = await new Promise((resolve, reject) => {
      let result = '';
      new ArcadeRenderer({
        game: 'breakout',
        platform: 'github',
        username: login,
        gameTheme: mode === 'dark' ? 'github-dark' : 'github',
        githubSettings: { accessToken: 'unused' },
        svgCallback: (s) => (result = s),
        gameOverCallback: () => resolve(result),
        pointsIncreasedCallback: () => {},
      })
        .start()
        .catch(reject);
    });
    if (!svg.includes('<animate')) throw new Error('Breakout came out empty');
    return svg.replace(/#[0-9a-f]{6}\b/gi, (c) => COLORS[mode][c.toLowerCase()] ?? c);
  } finally {
    globalThis.fetch = realFetch;
  }
}

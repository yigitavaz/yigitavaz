import fs from 'node:fs';
import { banner, level } from './pixel.mjs';
import { breakout } from './breakout.mjs';

const login = 'yigitavaz';
const query = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        weeks { contributionDays { date contributionCount color contributionLevel } }
      }
    }
  }
}`;

const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ query, variables: { login } }),
});
const calendar = await response.json();
const weeks = calendar.data?.user?.contributionsCollection.contributionCalendar.weeks;
if (!weeks) throw new Error(`Could not read the contribution calendar (HTTP ${response.status})`);

for (const mode of ['light', 'dark']) {
  fs.writeFileSync(`assets/banner-${mode}.svg`, banner(mode));
  fs.writeFileSync(`assets/level-${mode}.svg`, level(mode, weeks));
  fs.writeFileSync(`assets/breakout-${mode}.svg`, await breakout(mode, login, calendar));
}

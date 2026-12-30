const MAJOR_DOMAINS = [
  'gmail.com',
  'outlook.com',
  'hotmail.com',
  'yahoo.com',
  'icloud.com',
  'live.com',
  'msn.com',
  'aol.com',
  'protonmail.com',
  'proton.me',
  'ymail.com',
  'zoho.com',
  'gmx.com',
  'me.com',
  'mail.com'
];

// Valid regional/alias domains that must NOT be flagged as typos
const VALID_REGIONAL_DOMAINS = new Set([
  ...MAJOR_DOMAINS,
  'googlemail.com',
  'yahoo.co.uk',
  'yahoo.ca',
  'yahoo.in',
  'yahoo.com.au',
  'hotmail.co.uk',
  'outlook.co.uk',
  'live.co.uk',
  'pm.me',
  'gmx.de',
  'gmx.net',
  'icloud.com.cn'
]);

const EXPLICIT_DOMAIN_TYPOS = {
  'gmial.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gmali.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gamil.con': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gmail.om': 'gmail.com',
  'gmail.comm': 'gmail.com',
  'gmail.cpm': 'gmail.com',
  'gmail.cim': 'gmail.com',
  'gmaik.com': 'gmail.com',
  'outlok.com': 'outlook.com',
  'outllok.com': 'outlook.com',
  'outloo.com': 'outlook.com',
  'outloook.com': 'outlook.com',
  'outlook.co': 'outlook.com',
  'outlook.con': 'outlook.com',
  'outlook.cm': 'outlook.com',
  'outlook.comm': 'outlook.com',
  'hotmai.com': 'hotmail.com',
  'hotmal.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'hotmaill.com': 'hotmail.com',
  'hotmil.com': 'hotmail.com',
  'hotmail.co': 'hotmail.com',
  'hotmail.con': 'hotmail.com',
  'hotmail.cm': 'hotmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yhoo.com': 'yahoo.com',
  'yaoo.com': 'yahoo.com',
  'yahho.com': 'yahoo.com',
  'yahoo.co': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'yahoo.cm': 'yahoo.com',
  'iclod.com': 'icloud.com',
  'icoud.com': 'icloud.com',
  'iclud.com': 'icloud.com',
  'icloud.co': 'icloud.com',
  'icloud.con': 'icloud.com',
  'icloud.cm': 'icloud.com',
  'protonmal.com': 'protonmail.com',
  'protonmial.com': 'protonmail.com',
  'protonmail.con': 'protonmail.com',
  'live.con': 'live.com',
  'live.co': 'live.com',
  'aol.con': 'aol.com',
  'ymail.con': 'ymail.com',
  'zoho.con': 'zoho.com'
};

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function validateEmailWithDomainCheck(rawEmail) {
  const email = (rawEmail || '').trim().toLowerCase();
  if (!email) {
    return { valid: false, message: 'Email address is required' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { valid: false, message: 'Please enter a valid email address' };
  }

  const [localPart, domain] = email.split('@');
  if (!domain || VALID_REGIONAL_DOMAINS.has(domain)) {
    return { valid: true };
  }

  if (EXPLICIT_DOMAIN_TYPOS[domain]) {
    const suggestedDomain = EXPLICIT_DOMAIN_TYPOS[domain];
    const suggestion = `${localPart}@${suggestedDomain}`;
    return {
      valid: false,
      suggestion,
      suggestedDomain,
      message: `Invalid email domain "@${domain}". Did you mean "${suggestion}"?`
    };
  }

  let bestDomain = null;
  let bestDist = Infinity;
  for (const major of MAJOR_DOMAINS) {
    const maxAllowed = major.length >= 9 ? 2 : 1;
    const dist = levenshtein(domain, major);
    if (dist > 0 && dist <= maxAllowed && dist < bestDist) {
      bestDist = dist;
      bestDomain = major;
    }
  }

  if (bestDomain) {
    const suggestion = `${localPart}@${bestDomain}`;
    return {
      valid: false,
      suggestion,
      suggestedDomain: bestDomain,
      message: `Invalid email domain "@${domain}". Did you mean "${suggestion}"?`
    };
  }

  return { valid: true };
}

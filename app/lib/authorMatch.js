// Decide whether an author on a paper is one of the JSEI faculty.
//
// A shared surname is not enough: "Katie Williams" is not David Williams, and
// "Deyu Sun" is not Hui Sun. An author counts as a faculty member only when
//   1. the publisher (CrossRef) lists the faculty member's own ORCID iD for that
//      author, or
//   2. the surname matches AND the given name is compatible with the faculty
//      member's first name: the same name, a listed nickname (Greg/Gregory), or,
//      when the paper gives only initials, the same first initial. An author
//      whose CrossRef record carries a different ORCID iD is never a match.
//
// Used by the Publications page to label which JSEI labs a paper belongs to.
// Offline tests: npm run test:authors

// Lower-case letters only, accents removed ("Clémence" -> "clemence",
// "Nouri-Mahdavi" -> "nourimahdavi", "Yi-Rong" -> "yirong").
export const norm = (s) =>
  (s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');

// Common English nicknames, each group treated as one first name.
const NICKNAMES = [
  ['greg', 'gregory'],
  ['ben', 'benjamin'],
  ['joe', 'joseph'],
  ['mike', 'michael'],
  ['tony', 'anthony'],
  ['gabe', 'gabriel'],
  ['dave', 'david'],
  ['ed', 'edmund', 'ted'],
  ['vicki', 'vicky', 'victoria'],
];
const nicknameGroup = (n) => NICKNAMES.find((g) => g.includes(n)) || [n];

const bareOrcid = (s) => (s || '').match(/\d{4}-\d{4}-\d{4}-\d{3}[\dX]/i)?.[0]?.toUpperCase() ?? '';

// What we need to recognize one faculty member on a paper.
export function facultyMatcher(f) {
  const surname = f.nihName?.lastName || f.name.split(' ').at(-1);
  const firsts = new Set();
  for (const n of [f.name.split(' ')[0], f.nihName?.firstName, ...(f.nihName?.altFirstNames || [])]) {
    if (!n) continue;
    for (const v of nicknameGroup(norm(n))) firsts.add(v);
  }
  const initials = new Set([...firsts].map((n) => n[0]));
  return { faculty: f, surnameKey: norm(surname), firsts, initials, orcid: bareOrcid(f.orcid) };
}

// True when the given name (as printed) fits the faculty member's first name.
// "D. S.", "DS", "D" -> initials; "David S." -> full first name "david".
function givenNameFits(given, m) {
  const tokens = (given || '').trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return false;
  const first = tokens[0];
  const letters = first.replace(/[^A-Za-z\u00C0-\u024F]/g, '');
  const key = norm(letters);
  if (!key) return false;
  if (key.length === 1) return m.initials.has(key); // "D" or "D."
  // Short capitals written as initials: "GD", "D.S.", "Y.-R.", "J-R".
  const initialsLike = /^[A-Z]{2,3}$/.test(letters) && (/^[A-Z]{2,3}$/.test(first) || /^([A-Z]\.?-?){2,3}$/.test(first));
  if (initialsLike) return m.firsts.has(key) || m.initials.has(key[0]);
  if (m.firsts.has(key)) return true;
  // Two-part first names printed with a space ("Yi Rong", "Xian Jie").
  return tokens.length > 1 && m.firsts.has(key + norm(tokens[1]));
}

// Split a printed author name into { given, family } when it ends with the
// faculty member's surname. Handles "Given Family", "Family, Given",
// "Family GI" (initials after the surname) and surnames printed with a space
// or hyphen ("Nouri Mahdavi"). Returns null when the surname is not there.
function splitOnSurname(name, surnameKey) {
  const s = (name || '').trim();
  if (!s) return null;
  if (s.includes(',')) {
    const [family, ...rest] = s.split(',');
    return norm(family) === surnameKey ? { given: rest.join(',').trim(), family } : null;
  }
  const tokens = s.split(/\s+/);
  // "Field GD": surname first, then initials (not used in all-capital names).
  const last = tokens.at(-1);
  if (tokens.length >= 2 && /^[A-Z]{1,3}$/.test(last) && s !== s.toUpperCase()) {
    const family = tokens.slice(0, -1).join(' ');
    if (norm(family) === surnameKey) return { given: last, family };
  }
  // "Given Middle Family" (surname may be 1 to 3 words).
  for (let k = 1; k <= Math.min(3, tokens.length - 1); k++) {
    if (norm(tokens.slice(-k).join(' ')) === surnameKey) {
      return { given: tokens.slice(0, -k).join(' '), family: tokens.slice(-k).join(' ') };
    }
  }
  return null;
}

// author: a CrossRef author object ({ given, family, ORCID }) or a printed
// name string from ORCID. Returns true when it is this faculty member.
export function isFacultyAuthor(author, m) {
  if (author && typeof author === 'object') {
    const authorOrcid = bareOrcid(author.ORCID || author.orcid);
    if (authorOrcid && m.orcid) return authorOrcid === m.orcid;
    if (author.family) {
      if (norm(author.family) !== m.surnameKey) return false;
      return givenNameFits(author.given, m);
    }
    return isFacultyAuthor(author.name || '', m);
  }
  const parts = splitOnSurname(author, m.surnameKey);
  return Boolean(parts) && givenNameFits(parts.given, m);
}

// Surname only (no given-name check): used to confirm that a paper on a
// faculty member's own ORCID record really has someone of that name on it.
export function hasSurname(authors, m) {
  return authors.some((a) =>
    typeof a === 'object'
      ? norm(a.family || a.name) === m.surnameKey || norm(a.given) === m.surnameKey // some records swap given/family
      : Boolean(splitOnSurname(a, m.surnameKey))
  );
}

// Surname checks for a faculty member's own ORCID works (lab pages,
// app/lib/orcidPublications.js). Exact matches only: "Ma" must not match
// "Sharma" or "Martin". A hyphenated surname also matches either part
// ("Nouri-Mahdavi" accepts "Mahdavi"), since publishers sometimes print one.
export function surnameKeys(surname) {
  const parts = (surname || '').split(/[\s\-\u2010\u2011]+/).map(norm).filter((x) => x.length >= 3);
  return new Set([norm(surname), ...(parts.length > 1 ? parts : [])].filter(Boolean));
}

// A printed "Given Family" name (or an organization or collective name)
// whose last one to three words are the surname.
export function nameEndsWithSurname(name, keys) {
  const tokens = (name || '').trim().split(/\s+/).filter(Boolean);
  for (let k = 1; k <= Math.min(3, tokens.length); k++) {
    if (keys.has(norm(tokens.slice(-k).join(' ')))) return true;
  }
  return false;
}

// CrossRef author objects: true when one of them has the surname.
export function crossrefHasSurname(authors, keys) {
  return (authors || []).some((a) => (a.family ? keys.has(norm(a.family)) : nameEndsWithSurname(a.name, keys)));
}

// All faculty (from matchers) who appear among the authors.
export function findFacultyAuthors(authors, matchers) {
  return matchers.filter((m) => authors.some((a) => isFacultyAuthor(a, m))).map((m) => m.faculty);
}

// Lab label for each faculty member: the surname, plus the first initial when
// two faculty share a surname ("E. Tsui", "I. Tsui").
export function labNames(facultyList) {
  const count = {};
  for (const f of facultyList) {
    const s = f.nihName?.lastName || f.name.split(' ').at(-1);
    count[s] = (count[s] || 0) + 1;
  }
  const out = new Map();
  for (const f of facultyList) {
    const s = f.nihName?.lastName || f.name.split(' ').at(-1);
    out.set(f.name, count[s] > 1 ? `${f.name[0]}. ${s}` : s);
  }
  return out;
}

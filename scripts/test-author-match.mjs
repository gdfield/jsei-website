// Offline checks that JSEI faculty are recognized on author lists by more than
// a shared surname (app/lib/authorMatch.js).
// Run: npm run test:authors
import { facultyData } from '../app/data/faculty.js';
import { facultyMatcher, isFacultyAuthor, findFacultyAuthors, hasSurname, labNames, surnameKeys, crossrefHasSurname, nameEndsWithSurname } from '../app/lib/authorMatch.js';

let failed = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'} ${msg}`); if (!c) failed++; };
const active = facultyData.filter((f) => !f.emeritus);
const matchers = active.map(facultyMatcher);
const M = (name) => matchers.find((m) => m.faculty.name === name);
const yes = (a, who) => ok(isFacultyAuthor(a, M(who)), `${JSON.stringify(a)} is ${who}`);
const no = (a, who) => ok(!isFacultyAuthor(a, M(who)), `${JSON.stringify(a)} is not ${who}`);

// Same surname, different person (all seen on the live Publications page, Dec 2026).
no('Katie Williams', 'David Williams');
no('Kevin J. Williams', 'David Williams');
no('Deyu Sun', 'Hui Sun');
no('Chi-Hong Tseng', 'Victoria Tseng');
no('Ying Zheng', 'Jie J. Zheng');
no({ given: 'Katie', family: 'Williams' }, 'David Williams');
no({ given: 'Deyu', family: 'Sun' }, 'Hui Sun');
// A first name equal to a faculty surname is not that faculty member.
no('Travis Smith', 'Gabriel Travis');
no('Yang Liu', 'Xian-Jie Yang');
no('Au Yeung', 'Adrian Au');
// Two faculty named Tsui are told apart.
no('Irena Tsui', 'Edmund Tsui');
yes('Irena Tsui', 'Irena Tsui');
// A CrossRef ORCID iD settles it either way.
no({ given: 'David', family: 'Williams', ORCID: 'https://orcid.org/0000-0001-2345-6789' }, 'David Williams');
yes({ given: 'D.', family: 'Williams', ORCID: 'http://orcid.org/0000-0002-7758-3932' }, 'David Williams');

// The real faculty, in the forms their names are printed in.
yes('David S. Williams', 'David Williams');
yes('Williams, David S.', 'David Williams');
yes('Williams DS', 'David Williams');
yes('D. S. Williams', 'David Williams');
yes({ given: 'David S.', family: 'Williams' }, 'David Williams');
yes('Greg D. Field', 'Greg D. Field');
yes('Gregory D. Field', 'Greg D. Field');
yes('Field GD', 'Greg D. Field');
yes('Michael J. Gilhooley', 'Michael J Gilhooley');
yes('Victoria L. Tseng', 'Victoria Tseng');
yes('Ben J. Glasgow', 'Ben Glasgow');
yes('Benjamin J Glasgow', 'Ben Glasgow');
yes('Kouros Nouri-Mahdavi', 'Kouros Nouri-Mahdavi');
yes('Kouros Nouri Mahdavi', 'Kouros Nouri-Mahdavi');
yes({ given: 'Kouros', family: 'Nouri‐Mahdavi' }, 'Kouros Nouri-Mahdavi');
yes('Yi-Rong Peng', 'Yi-Rong Peng');
yes('Yirong Peng', 'Yi-Rong Peng');
yes('Xian-Jie Yang', 'Xian-Jie Yang');
yes('Jie J. Zheng', 'Jie J. Zheng');
yes('ANNE L. COLEMAN', 'Anne Coleman');
yes('Clémence Bonnet', 'Clemence Bonnet');
yes('Sophie X. Deng', 'Sophie Deng');
yes('Alapakkam P Sampath', 'Alapakkam Sampath');
yes('Aya Barzelay-Wollman', 'Aya Barzelay-Wollman');
yes('Edmund Tsui', 'Edmund Tsui');

// Whole author lists.
const names = (list) => findFacultyAuthors(list, matchers).map((f) => f.name);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
ok(eq(names(['Michael J. Gilhooley', 'Omran Sarwani', 'Gillian Johnson', 'Indran Davagnanam', 'Aditi Das', 'Katie Williams']), ['Michael J Gilhooley']),
  'Gilhooley esotropia paper: Gilhooley only');
ok(eq(names(['Deyu Sun', 'Victoria L. Tseng', 'Fei Yu', 'Anne L. Coleman']).sort(), ['Anne Coleman', 'Victoria Tseng']),
  'Ophthalmology REPLY: Coleman and Tseng, not Sun');
ok(eq(names(['Clemence Bonnet', 'Qihua Le', 'Daniel Cordova', 'Sheyla Gonzalez', 'Chi-Hong Tseng', 'Sophie X. Deng']).sort(), ['Clemence Bonnet', 'Sophie Deng']),
  'LSCD demographics paper: Bonnet and Deng, not Tseng');
ok(eq(names(['Martin Ramirez', 'Ying Zheng', 'Victoria L. Tseng', 'Fei Yu', 'Joseph L. Demer', 'Anne L. Coleman']).sort(), ['Anne Coleman', 'Joseph Demer', 'Victoria Tseng']),
  'Strabismus/glaucoma paper: no Zheng');

// Own-ORCID papers are kept only if someone with that surname is an author.
ok(hasSurname([{ given: 'Gabriel H.', family: 'Travis' }], M('Gabriel Travis')), 'own paper kept');
ok(!hasSurname([{ given: 'Ana', family: 'Lopez' }], M('Gabriel Travis')), 'work claimed by mistake is not kept');

// Elise Ma: the shortest surname on the faculty list.
yes('Elise L. Ma', 'Elise Ma');
yes('Ma EL', 'Elise Ma');
yes({ given: 'Elise L', family: 'Ma' }, 'Elise Ma');
no('Eric Ma', 'Elise Ma');
no('Lin Ma', 'Elise Ma');
no({ given: 'Emily', family: 'Ma' }, 'Elise Ma');
no('Priya Sharma', 'Elise Ma');
no({ given: 'Ma', family: 'Li' }, 'Elise Ma');

// Lab pages: own ORCID works are kept only when the surname is on the paper,
// matched exactly ("Ma" is not "Sharma", "Verma", "Martin" or "Mahmoud").
const MA = surnameKeys('Ma');
ok(crossrefHasSurname([{ given: 'Elise L', family: 'Ma' }], MA), 'lab page: Ma paper kept');
ok(!crossrefHasSurname([{ given: 'Ankit', family: 'Sharma' }, { given: 'R', family: 'Verma' }, { given: 'Luis', family: 'Martin' }, { given: 'Omar', family: 'Mahmoud' }], MA),
  'lab page: Sharma, Verma, Martin, Mahmoud are not Ma');
const NM = surnameKeys('Nouri-Mahdavi');
ok(crossrefHasSurname([{ given: 'Kouros', family: 'Nouri-Mahdavi' }], NM), 'lab page: Nouri-Mahdavi kept');
ok(crossrefHasSurname([{ given: 'Kouros', family: 'Mahdavi' }], NM), 'lab page: hyphenated surname printed in part kept');
ok(crossrefHasSurname([{ given: 'Clémence', family: 'Bonnet' }], surnameKeys('Bonnet')), 'lab page: accented given name kept');
ok(crossrefHasSurname([{ name: 'Elise Ma' }], MA) && !crossrefHasSurname([{ name: 'Priya Sharma' }], MA), 'lab page: name-only CrossRef entries');
ok(nameEndsWithSurname('Kouros Nouri Mahdavi', NM) && !nameEndsWithSurname('Ankit Sharma', MA), 'author-list shortening keeps the right person');

// Labels.
const labels = labNames(active);
ok(labels.get('Edmund Tsui') === 'E. Tsui' && labels.get('Irena Tsui') === 'I. Tsui', 'the two Tsui labs get distinct labels');
ok(labels.get('David Williams') === 'Williams', 'unique surnames stay plain');

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);

import React from 'react';
import LabTrainees from '@/app/components/LabTrainees';
import LabProfile from '@/app/components/LabProfile';
import LabBanner from '@/app/components/LabBanner';
import { pageMeta } from '@/app/lib/seo';
import { fetchRecentPublications } from '@/app/lib/orcidPublications';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';

// Verified 2026-12-08: PubMed "0000-0003-4662-2262[auid]" returns 2 papers
// (PMIDs 33494263, 33552440), both by Elise L Ma.
const FACULTY_ORCID = '0000-0003-4662-2262';

// Re-evaluate daily so the Lab Members section follows trainee start/end dates.
export const revalidate = 86400;

export const metadata = pageMeta({
  path: '/laboratories/ma',
  title: "Elise Ma Laboratory",
  description: "Dr. Ma's Cornea Neuroscience Laboratory studies corneal nerve injury and regeneration to develop new treatments for neurotrophic keratopathy.",
  image: "/images/faculty/eMa.jpg",
  imageAlt: "Dr. Elise Ma",
});

// Shown only if the ORCID record returns nothing. Every entry checked against
// PubMed on 2026-12-08 (title, authors, journal, year, DOI).
const FALLBACK_PUBLICATIONS = [
  {
    // PMID 40920988
    title: "Predictors of Post-treatment Visual Improvement After Bacterial Keratitis Infection at a Referral Center in Southern California",
    authors: "Onyia O, Ma EL, Gupta K, Garner OB, Deng SX, Fung SSM",
    journal: "Cornea",
    year: "2026",
    doi: "https://doi.org/10.1097/ICO.0000000000003983",
  },
  {
    // PMID 37247230
    title: "Peripapillary Vitreous Traction Syndrome: Expanding the Spectrum of Anterior Optic Neuropathies",
    authors: "Chan JW, Liu H, Ma EL, Sadun AA, Sadda SR",
    journal: "J Neuroophthalmol",
    year: "2023",
    doi: "https://doi.org/10.1097/WNO.0000000000001874",
  },
  {
    // PMID 34403700
    title: "Soemmering Ring Eclipse",
    authors: "Asanad S, Ma EL, Alexander JL",
    journal: "Am J Ophthalmol",
    year: "2021",
    doi: "https://doi.org/10.1016/j.ajo.2021.08.001",
  },
  {
    // PMID 33494263
    title: "Corticotropin-Releasing Hormone Receptor Alters the Tumor Development and Growth in Apcmin/+ Mice and in a Chemically-Induced Model of Colon Cancer",
    authors: "Lee Y, Ma EL, Patel M, Kim G, Howe C, Pothoulakis C, Kim YS, Im E, Rhee SH",
    journal: "Int J Mol Sci",
    year: "2021",
    doi: "https://doi.org/10.3390/ijms22031043",
  },
  {
    // PMID 29421977
    title: "Chronic Alterations in Systemic Immune Function after Traumatic Brain Injury",
    authors: "Ritzel RM, Doran SJ, Barrett JP, Henry RJ, Ma EL, Faden AI, Loane DJ",
    journal: "J Neurotrauma",
    year: "2018",
    doi: "https://doi.org/10.1089/neu.2017.5399",
  },
  {
    // PMID 28676351
    title: "Bidirectional brain-gut interactions and chronic pathological changes after traumatic brain injury in mice",
    authors: "Ma EL, Smith AD, Desai N, Cheung L, Hanscom M, Stoica BA, Loane DJ, Shea-Donohue T, Faden AI",
    journal: "Brain Behav Immun",
    year: "2017",
    doi: "https://doi.org/10.1016/j.bbi.2017.06.018",
  },
];

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Elise Ma",
  "jobTitle": "Assistant Professor",
  "affiliation": {
    "@type": "ResearchOrganization",
    "name": "Jules Stein Eye Institute",
    "url": "https://julessteinlabs.org"
  },
  "url": "https://julessteinlabs.org/laboratories/ma",
  "sameAs": [`https://orcid.org/${FACULTY_ORCID}`],
  "description": "Dr. Ma's Cornea Neuroscience Laboratory conducts basic, translational, and clinical research on corneal nerve injury and regeneration, with an emphasis on new therapies for neurotrophic keratopathy.",
  "knowsAbout": [
    "Cornea",
    "Corneal Nerve Regeneration",
    "Neurotrophic Keratopathy",
    "Induced Pluripotent Stem Cells",
    "Corneal Imaging"
  ],
  "worksFor": {
    "@type": "CollegeOrUniversity",
    "name": "University of California, Los Angeles",
    "alternateName": "UCLA"
  }
};

export default async function MaPage() {
  const orcidPublications = await fetchRecentPublications(FACULTY_ORCID, 10, { surname: 'Ma' });

  const publications = orcidPublications.length > 0
    ? orcidPublications.map((p) => ({
        title: p.title,
        authors: p.authors.join(', '),
        journal: p.journal,
        year: p.year,
        doi: p.doi ? `https://doi.org/${p.doi}` : null,
      }))
    : FALLBACK_PUBLICATIONS;

  return (
    <div className="min-h-screen bg-paper">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      <Navbar />
      <main id="main-content">
      <LabBanner
        image="/images/laboratory-banners/williams.jpg"
        position="center 50%"
        title="Cornea Neuroscience Laboratory"
        subtitle="Corneal Nerve Injury and Regeneration"
        description="Restoring corneal innervation and ocular surface health"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LabProfile
          photo="/images/faculty/eMa.jpg"
          alt="Dr. Elise Ma"
          name="Elise Ma, M.D., Ph.D."
          titles={[
            "Assistant Professor",
            "Department of Ophthalmology",
            "Jules Stein Eye Institute",
          ]}
          links={[
            { kind: "email", href: "mailto:ELMa@mednet.ucla.edu", label: "ELMa@mednet.ucla.edu" },
            { kind: "pubs", href: `https://pubmed.ncbi.nlm.nih.gov/?term=Ma+Elise%5BAuthor%5D&sort=date`, label: "Publications" },
            { kind: "orcid", href: `https://orcid.org/${FACULTY_ORCID}`, label: "ORCID" },
          ]}
        >
          <p className="text-ink-soft">
            The Cornea Neuroscience Laboratory conducts basic, translational, and clinical research focused on corneal nerve injury and regeneration. The laboratory investigates the cellular and molecular mechanisms underlying corneal nerve degeneration and repair, with an emphasis on developing novel therapeutic strategies for neurotrophic keratopathy.
          </p>
          <p className="text-ink-soft">
            By integrating human induced pluripotent stem cell (iPSC)-derived sensory neurons, co-culture systems, experimental injury models, and molecular biology techniques, we aim to elucidate neuronal-epithelial interactions and regenerative pathways. Complementary clinical investigations examine corneal nerve regeneration following surgical neurotization through advanced corneal imaging, molecular biomarker profiling, and longitudinal assessment of patient outcomes.
          </p>
          <p className="text-ink-soft">
            The overarching goal is to bridge fundamental discoveries in corneal neuroscience with the development of innovative therapies that restore corneal innervation and ocular surface health.
          </p>
        </LabProfile>

        <LabTrainees lab="ma" />

        {publications.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-ink mb-4">
              {orcidPublications.length > 0 ? 'Recent Publications' : 'Selected Publications'}
            </h2>
            <div className="space-y-3">
              {publications.map((pub) => (
                <div key={pub.doi || pub.title} className="rounded-xl border border-mist bg-surface p-4 shadow-card transition-shadow hover:shadow-lift">
                  <h3 className="text-lg font-bold text-ink mb-2">{pub.title}</h3>
                  {pub.authors ? <p className="text-ink-soft mb-1">{pub.authors}</p> : null}
                  <p className="text-muted">
                    {pub.journal}{pub.journal && pub.year ? ` (${pub.year})` : pub.year}
                  </p>
                  {pub.doi ? (
                    <a
                      href={pub.doi}
                      className="text-sea hover:text-gold-deep text-sm"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View Publication<span className="sr-only">: {pub.title} (opens in a new tab)</span>
                    </a>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      </main>
      <Footer />
    </div>
  );
}

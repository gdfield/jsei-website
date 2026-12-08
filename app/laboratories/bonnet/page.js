import React from 'react';
import LabTrainees from '@/app/components/LabTrainees';
import LabProfile from '@/app/components/LabProfile';
import LabBanner from '@/app/components/LabBanner';
import { pageMeta } from '@/app/lib/seo';
import { fetchRecentPublications } from '@/app/lib/orcidPublications';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';

// Verified 2026-12-02: PubMed "0000-0003-1732-7643[auid]" returns 11 papers,
// all by Clemence Bonnet (Stein Eye Institute / Cochin Hospital, Paris).
const FACULTY_ORCID = '0000-0003-1732-7643';

// Re-evaluate daily so the Lab Members section follows trainee start/end dates.
export const revalidate = 86400;

export const metadata = pageMeta({
  path: '/laboratories/bonnet',
  title: "Clemence Bonnet Laboratory",
  description: "Dr. Bonnet studies limbal stem cells and corneal regeneration, tear fluid biomarkers, and quantitative anterior segment imaging for corneal disease.",
  image: "/images/faculty/Bonnet.jpg",
  imageAlt: "Dr. Clemence Bonnet",
});

// Shown only if the ORCID record returns nothing. Every entry checked against
// PubMed on 2026-12-02 (title, authors, journal, year, DOI).
const FALLBACK_PUBLICATIONS = [
  {
    // PMID 42832607
    title: "Automated quantification of central corneal epithelial thickness for the diagnosis of limbal stem cell deficiency",
    authors: "Vinet M, Siu N, Bonnet C, Choi C, Wu S, Nguyen C, Arnold C, Speier W, Deng SX",
    journal: "PLoS One",
    year: "2026",
    doi: "https://doi.org/10.1371/journal.pone.0358258",
  },
  {
    // PMID 41236413
    title: "Demographics, Prevalence, and Characteristics of Limbal Stem Cell Deficiency in Southern California",
    authors: "Bonnet C, Le Q, Cordova D, Gonzalez S, Tseng CH, Deng SX",
    journal: "Cornea",
    year: "2026",
    doi: "https://doi.org/10.1097/ICO.0000000000004019",
  },
  {
    // PMID 39154310
    title: "Positive cooperativity in synergistic activation of Wnt proteins",
    authors: "Bonnet C, Han CS, Deng SX, Zheng JJ",
    journal: "Mol Biol Rep",
    year: "2024",
    doi: "https://doi.org/10.1007/s11033-024-09831-9",
  },
  {
    // PMID 38923539
    title: "Three-Dimensional Reconstruction of Subbasal Nerve Density in Eyes With Limbal Stem Cell Deficiency: A Pilot Study",
    authors: "Stoddard-Bennett T, Bonnet C, Deng SX",
    journal: "Cornea",
    year: "2024",
    doi: "https://doi.org/10.1097/ICO.0000000000003571",
  },
  {
    // PMID 37715946
    title: "Ocular Surface Regeneration by Limbal Stem Cells Therapies: State of the Art, Challenges, and Perspectives",
    authors: "Bonnet C, González S, Deng SX",
    journal: "Stem Cells Transl Med",
    year: "2023",
    doi: "https://doi.org/10.1093/stcltm/szad058",
  },
  {
    // PMID 34935665
    title: "Cell Morphology as an In Vivo Parameter for the Diagnosis of Limbal Stem Cell Deficiency",
    authors: "Bonnet C, Chauhan T, Encampira Luna E, Le Q, Tseng CH, Deng SX",
    journal: "Cornea",
    year: "2022",
    doi: "https://doi.org/10.1097/ICO.0000000000002955",
  },
];

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Clemence Bonnet",
  "jobTitle": "Assistant Professor of Ophthalmology",
  "affiliation": {
    "@type": "ResearchOrganization",
    "name": "Jules Stein Eye Institute",
    "url": "https://julessteinlabs.org"
  },
  "url": "https://julessteinlabs.org/laboratories/bonnet",
  "sameAs": [`https://orcid.org/${FACULTY_ORCID}`],
  "description": "Dr. Bonnet is a cornea surgeon and clinician-scientist whose research focuses on limbal stem cell biology and corneal regeneration, tear fluid biomarkers, and quantitative anterior segment imaging.",
  "knowsAbout": [
    "Cornea",
    "Limbal Stem Cells",
    "Corneal Regeneration",
    "Tear Fluid Biomarkers",
    "Anterior Segment Imaging"
  ],
  "worksFor": {
    "@type": "CollegeOrUniversity",
    "name": "University of California, Los Angeles",
    "alternateName": "UCLA"
  }
};

export default async function BonnetPage() {
  const orcidPublications = await fetchRecentPublications(FACULTY_ORCID, 10, { surname: 'Bonnet' });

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
        image="/images/laboratory-banners/radu.jpg"
        position="center 50%"
        title="Clemence Bonnet Laboratory"
        subtitle="Cornea"
        description="Limbal stem cells, tear biomarkers, and quantitative imaging of the corneal surface"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LabProfile
          photo="/images/faculty/Bonnet.jpg"
          alt="Dr. Clemence Bonnet"
          name="Clemence Bonnet"
          titles={[
            "Assistant Professor",
            "Department of Ophthalmology",
            "Jules Stein Eye Institute",
          ]}
          links={[
            { kind: "pubs", href: `https://pubmed.ncbi.nlm.nih.gov/?term=${FACULTY_ORCID}%5Bauid%5D&sort=date`, label: "Publications" },
            { kind: "orcid", href: `https://orcid.org/${FACULTY_ORCID}`, label: "ORCID" },
          ]}
        >
          <p className="text-ink-soft">
            Dr. Bonnet is an Assistant Professor of Ophthalmology at the Stein Eye Institute, University of California, Los Angeles. She is a cornea surgeon and clinician-scientist who manages complex corneal conditions medically and surgically. Her clinical and translational research focuses on limbal stem cell biology and corneal regeneration, tear fluid biomarkers, and quantitative anterior segment imaging.
          </p>

          <h3 className="text-lg font-semibold text-ink">Limbal Stem Cell Niche and In Situ Regeneration</h3>
          <p className="text-ink-soft">
            Dr. Bonnet&rsquo;s research focuses on in situ regeneration of the corneal surface by stimulating the patient&rsquo;s own limbal stem cells. Her work examines how signals from the limbal niche sustain limbal stem cells and drive their proliferation, with a focus on developmental pathways including Wnt and Notch. The goal is to harness these pathways to stimulate limbal stem cell proliferation and regenerate the corneal epithelium. Multi-omics profiling and laboratory models of the limbal niche are used to identify these signals. Delivery strategies are being developed toward a non-surgical, regenerative treatment for limbal stem cell deficiency.
          </p>

          <h3 className="text-lg font-semibold text-ink">Tear Fluid Biomarkers and Multi-Omics</h3>
          <p className="text-ink-soft">
            Tear fluid is easy to collect, reflects the state of the ocular surface, and offers a non-invasive window into corneal disease. However, most corneal diseases still lack validated tear biomarkers. The lack of standardized collection and analysis methods also limits how well results can be compared across studies. This research uses multi-omics approaches to characterize the molecular composition of tears and to identify biomarkers of disease activity and stem cell status in limbal stem cell deficiency and other corneal diseases. It also refines tear collection methods to obtain reliable, high-quality samples for multi-omics analysis. This work also contributes to international recommendations for standardizing tear fluid collection, processing, and analysis. These efforts aim to establish tear biomarkers that are reproducible across centers and can serve as objective clinical endpoints.
          </p>

          <h3 className="text-lg font-semibold text-ink">Anterior Segment Imaging and Quantitative Diagnostics</h3>
          <p className="text-ink-soft">
            Corneal diseases are still diagnosed and graded mainly by clinical examination, which is subjective and varies between observers. Objective, quantitative measures to stage disease and track treatment response remain limited. This research develops imaging-based tools to address this gap. Corneal epithelial thickness mapping is used to identify patterns that distinguish corneal diseases. High-resolution imaging captures the corneal epithelium, the sub-basal nerves, and the structures of the limbal niche. Automated and artificial intelligence-based methods quantify these features. The goal is to establish objective imaging biomarkers that improve diagnosis, grade disease severity, and measure response to treatment and corneal regeneration across a range of corneal diseases.
          </p>
        </LabProfile>

        <LabTrainees lab="bonnet" />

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

# BS Community Development research-informed RIASEC profile

**Decision status:** APPROVED by the capstone adviser as a **PROPOSED** analytical classification  
**Implementation status:** IMPLEMENTED with focused automated validation; split-repository architecture and rendered-browser evidence remain pending  
**Date:** 2026-11-29  
**Profile:** `S-E-I`  
**Profile version:** `RESEARCH-INFORMED-BSCD-SEI-2026-11-29`

## Decision

BS Community Development may participate in new recommendation runs using the ordered `S-E-I` profile:

- **Social** is primary because the programme evidence emphasizes community practice, participation, empowerment, facilitation, and direct work with people.
- **Enterprising** is secondary because the programme and occupational evidence emphasizes community organising, advocacy, leadership, participatory planning, programme coordination, and resource mobilisation.
- **Investigative** is tertiary because the comparative curriculum emphasizes community research, needs assessment, evidence gathering, monitoring, and evaluation.

This profile is a researcher-proposed analytical classification reviewed and approved by the capstone adviser. It is not an official CHED-issued RIASEC code, a TCC-issued RIASEC code, a psychometrically validated classification, an admission decision, or a guarantee of programme success.

## Evidence hierarchy

### TCC programme confirmation

- Tagoloan Community College's official website lists Bachelor of Science in Community Development among its programme offerings: <https://tcc.edu.ph/>.
- ALCUCOA reports that TCC's BA Sociology and BS Community Development programmes were included in its September 2024 accreditation visit: <https://www.alcucoa.com/read-news.php?id=25>.

These sources confirm the programme's identity and operation. They do not publish the exact TCC BSCD curriculum or establish a RIASEC code.

### Philippine official programme recognition

- The Philippine Qualifications Register lists Bachelor of Science in Community Development as a Level VI qualification under CHED, while its PSG/CMO instrument field is blank: <https://pqf.gov.ph/PhQuaR/Qualifications?page=72>.
- CHED CMO No. 7, series of 2023 lists Community Development under the Social Sciences priority-programme cluster: <https://ched.gov.ph/wp-content/uploads/CMO-NO.-7-S.-2023.pdf>.
- A CHED FOI response to a request for a BSCD CMO points to CMO No. 39, series of 2017 for Social Work: <https://www.foi.gov.ph/requests/cmo-for-bachelor-of-science-in-community-development/>. Because Social Work is a different programme, this project does not treat that CMO as an exact BSCD curriculum standard.

### Comparative Philippine curriculum evidence

- The UP Diliman Department of Community Development describes BSCD as a four-year programme for community practice, social action, and extension services, organized around development perspectives, policies and programmes, organising methods and skills, and fieldwork: <https://cswcd.upd.edu.ph/department-of-community-development/>.
- UP Diliman's official BSCD curriculum revision identifies community organising, participatory planning and management, community development research, and field instruction as disciplinary clusters: <https://cswcd.upd.edu.ph/wp-content/uploads/2023/05/CSWCD_Bachelor-of-Science-in-Community-Development_148th-UPD-UC_2018May28_PA_2019Sept13.pdf>.

UP's curriculum is comparative evidence only. It must never be presented as the TCC curriculum.

### Occupational-interest evidence

- O*NET Social and Community Service Managers records `E-S-C` interests and programme-management, community-needs analysis, relationship-building, training, and public-speaking activities: <https://www.onetonline.org/link/details/11-9151.00>.
- O*NET Community Health Workers records Social as the strongest interest with Enterprising and Investigative tied behind it, together with advocacy, programme implementation, community-needs identification, and data collection: <https://www.onetonline.org/link/details/21-1094.00>.
- O*NET Urban and Regional Planners includes Community Development Planner among its reported titles and records Investigative and Enterprising as its leading interests: <https://www.onetonline.org/link/summary/19-3051.00>.

O*NET is used as transparent occupational-interest evidence, not as Philippine institutional policy.

## Implementation boundary

- Catalogue version 5 changes BS Community Development from an empty pending profile to `S-E-I` for new recommendation runs.
- The existing ordered 50% / 30% / 20% proposed matching formula applies without change.
- Existing recommendation snapshots remain immutable and retain their stored version 4 pending-programme evidence.
- The BS Community Development `content_status` remains `pending_exact_psg`. Its description, learning areas, career directions, and readiness content must not be labelled CMO-grounded until an exact TCC curriculum or exact BSCD PSG is reviewed.
- The other 12 programme-major entries retain their existing PSG-matrix profiles and profile version.

## Remaining evidence

Request the following directly from Tagoloan Community College:

- latest approved BSCD curriculum checklist or prospectus;
- programme educational objectives and outcomes;
- official course descriptions;
- Certificate of Program Compliance or governing Board resolution; and
- curriculum-related accreditation evidence.

Receipt of those documents may justify a later source-controlled content revision, but must not silently rewrite existing recommendation snapshots.

## Validation record

- Catalogue JSON parse passed and confirmed catalogue version 5, `S-E-I`, `research_informed_analytical_classification`, profile version `RESEARCH-INFORMED-BSCD-SEI-2026-11-29`, and eight recorded sources.
- Focused Laravel recommendation coverage passed: 12 tests and 151 assertions, including the stored `S-E-I` areas and the expected 95.71 weighted match for the test score vector.
- Focused Laravel catalogue-version/profile coverage passed: 1 test and 77 assertions.
- Focused frontend recommendation and programme-catalogue coverage passed: 28 tests.
- Laravel Pint passed for the changed PHP tests.
- Changed-file diff integrity checks passed.
- The complete catalogue unit class retains one unrelated split-repository path failure because it searches for reviewed CMO PDFs under `C:\MyProjects\docs\cmo` instead of the split frontend documentation directory.
- The frontend architecture command remains blocked by its stale monorepo path `C:\MyProjects\apps\frontend\src`.
- No UI component changed, but a live rendered recommendation run confirming BSCD's displayed rank, percentage, rationale, and source boundary remains pending.

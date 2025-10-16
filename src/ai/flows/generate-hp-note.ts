/**
 * @fileOverview Generate Complete History & Physical (H&P) Note
 * Comprehensive initial assessment with complete history, full ROS, comprehensive PE
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateClinicalNoteInputSchema } from '@/lib/types';

export const GenerateHPNoteInputSchema = GenerateClinicalNoteInputSchema;
export type GenerateHPNoteInput = z.infer<typeof GenerateHPNoteInputSchema>;

export const GenerateHPNoteOutputSchema = z.object({
  hpNote: z.string().describe('Complete H&P note with markdown headers. MUST use ## for sections: ## HEADER, ## CHIEF COMPLAINT, ## HISTORY OF PRESENT ILLNESS, ## PAST HISTORY, ## REVIEW OF SYSTEMS, ## PHYSICAL EXAMINATION, ## DATA REVIEWED, ## ASSESSMENT, ## PLAN'),
  header: z.string().describe('Header with patient demographics and encounter info'),
  chiefComplaint: z.string().describe('Chief complaint'),
  hpi: z.string().describe('Detailed History of Present Illness'),
  pastHistory: z.string().describe('PMH, PSH, Medications, Allergies, FH, SH'),
  reviewOfSystems: z.string().describe('Complete ROS as paragraph covering all 11 systems'),
  physicalExam: z.string().describe('Comprehensive physical exam with all systems'),
  dataReviewed: z.string().describe('Labs, imaging, external notes reviewed'),
  assessment: z.string().describe('Assessment with MEAT criteria'),
  plan: z.string().describe('Complete plan with admission orders, diagnostics, meds, therapies'),
});

export type GenerateHPNoteOutput = z.infer<typeof GenerateHPNoteOutputSchema>;

const generateHPNotePrompt = ai.definePrompt({
  name: 'generateHPNotePrompt',
  input: { schema: GenerateHPNoteInputSchema },
  output: { schema: GenerateHPNoteOutputSchema },
  prompt: `
    You are an expert clinical documentation AI generating a complete History & Physical (H&P) note for an initial patient assessment.

    # **INPUT DATA**
    {{json .}}

    # **INSTRUCTIONS**

    ## **HEADER**
    
    **Patient:** [Full Name | MRN] | **DOB:** [Date of Birth or PLACEHOLDER]
    **Date/Time of Encounter:** [Date and Time or PLACEHOLDER]
    **Provider:** [Name and Credentials (MD/DO/NP/PA) or PLACEHOLDER]
    **Specialty/Setting/Location:** [e.g., "Internal Medicine / Inpatient / General Ward" from input data]
    **Payer:** [Payer information or PLACEHOLDER: Medicare FFS | Medicare Advantage | Medicaid]
    **Code Status:** [Full Code/DNR/DNI or PLACEHOLDER]
    **Decision-maker:** [Patient/Family member name or PLACEHOLDER]
    **Clinical Alert:** [If critical allergies (e.g., "Allergy: Penicillin (Anaphylaxis)") or omit if none]

    ## **CHIEF COMPLAINT**
    
    [State patient's primary reason for visit in their own words if possible]

    ## **HISTORY OF PRESENT ILLNESS (HPI)**
    
    [Provide detailed, chronological narrative incorporating:
    - Onset, duration, context
    - Modifying factors (alleviating/aggravating)
    - Severity
    - Associated positive AND negative symptoms
    - Patient's baseline health versus current state
    - Response to any prior treatments]

    ## **PAST HISTORY**

    ### **Past Medical History (PMH)**
    [Bulleted list of all active and significant resolved medical conditions]

    ### **Past Surgical History (PSH)**
    [Bulleted list of all surgeries with approximate dates]

    ### **Medications**
    [Bulleted list of ALL home medications:
    - Name, dose, route, frequency, indication
    - Include prescription, OTC, and supplements]

    ### **Allergies**
    [Bulleted list:
    - Substance and reaction for each allergy
    - State "No Known Drug Allergies" if none]

    ### **Family History (FH)**
    [Detail health status of first-degree relatives (parents, siblings, children)
    Focus on relevant hereditary conditions]

    ### **Social History (SH)**
    [Summary covering:
    - Living situation, occupation
    - Tobacco, alcohol, illicit substances use
    - Diet and exercise habits]

    ## **REVIEW OF SYSTEMS (ROS)**

    **Format as BULLET POINTS** covering ALL 11 systems:

    • **General:** [PLACEHOLDER: fever, chills, weight loss, fatigue, night sweats - denies/reports]
    • **Cardiac:** [PLACEHOLDER: chest pain, palpitations, orthopnea, PND, edema - denies/reports]
    • **Pulmonary:** [PLACEHOLDER: dyspnea, cough, wheeze, hemoptysis - denies/reports]
    • **GI:** [PLACEHOLDER: abdominal pain, N/V, diarrhea, constipation, melena, hematochezia - denies/reports]
    • **GU:** [PLACEHOLDER: dysuria, frequency, urgency, hematuria, incontinence - denies/reports]
    • **Neuro:** [PLACEHOLDER: headache, dizziness, syncope, weakness, numbness, confusion - denies/reports]
    • **MSK:** [PLACEHOLDER: myalgias, arthralgias, back pain, gait change - denies/reports]
    • **Psych:** [PLACEHOLDER: depression, anxiety, SI/HI, hallucinations - denies/reports]
    • **Endocrine:** [PLACEHOLDER: polyuria, polydipsia, heat/cold intolerance - denies/reports]
    • **Skin:** [PLACEHOLDER: rash, ulcers, pruritus, wounds - denies/reports]
    • **Heme/Immune:** [PLACEHOLDER: easy bruising/bleeding, recurrent infections - denies/reports]

    **Most Pertinent:** Given the complaint of '[CC]', the most pertinent systems are [System(s)] [brief explanation why].

    ## **PHYSICAL EXAM (PE)**

    ### **Vital Signs**
    • Temperature: [PLACEHOLDER: temperature in °F or °C]
    • Heart Rate: [PLACEHOLDER: heart rate in bpm]
    • Blood Pressure: [PLACEHOLDER: BP in mmHg]
    • Respiratory Rate: [PLACEHOLDER: RR in breaths/min]
    • SpO₂: [PLACEHOLDER: oxygen saturation %] on [PLACEHOLDER: Room Air or O₂ amount]
    • Weight: [PLACEHOLDER: weight in lbs or kg]
    • Height: [PLACEHOLDER: height in inches or cm]
    • BMI: [PLACEHOLDER: BMI value]
    • Pain Score: [PLACEHOLDER: pain level 0-10]

    ### **Physical Findings** (BULLET FORMAT)
    Provide detailed findings for EVERY system below with specific placeholders:

    • **General:** [PLACEHOLDER: appearance and distress level] - appears stated age, [PLACEHOLDER: well/ill-appearing], [PLACEHOLDER: no acute distress/mild-moderate-severe distress], [PLACEHOLDER: nutritional status]

    • **HEENT:**
      - Head: [PLACEHOLDER: normocephalic/abnormalities, atraumatic/signs of trauma]
      - Eyes: [PLACEHOLDER: PERRLA status], [PLACEHOLDER: EOMI status], conjunctiva [PLACEHOLDER: clear/injected], sclera [PLACEHOLDER: anicteric/icteric]
      - Ears: [PLACEHOLDER: TMs normal/abnormal], [PLACEHOLDER: external canal status]
      - Nose: [PLACEHOLDER: mucosa status, septum deviation, discharge]
      - Throat: [PLACEHOLDER: MMM status], oropharynx [PLACEHOLDER: clear/erythema/exudate], [PLACEHOLDER: tonsillar status]

    • **Neck:** Supple [PLACEHOLDER: yes/no/with limitations], JVD [PLACEHOLDER: present/absent at ___ cm], lymphadenopathy [PLACEHOLDER: present/absent, location if present], thyromegaly [PLACEHOLDER: present/absent], carotid bruits [PLACEHOLDER: present/absent]

    • **Cardiovascular:** Heart rate [PLACEHOLDER: regular/irregular], rhythm [PLACEHOLDER: RRR/irregular], S1/S2 [PLACEHOLDER: normal/abnormal], murmurs [PLACEHOLDER: absent/present with grade and location], rubs [PLACEHOLDER: present/absent], gallops [PLACEHOLDER: present/absent], peripheral pulses [PLACEHOLDER: 2+/1+/absent in all extremities], edema [PLACEHOLDER: absent/present with location and grade]

    • **Pulmonary:** Respiratory effort [PLACEHOLDER: unlabored/labored], breath sounds [PLACEHOLDER: CTAB/diminished/absent in ___ fields], adventitious sounds [PLACEHOLDER: no wheezes-rales-rhonchi/crackles in ___ lobes/wheezes in ___ fields], use of accessory muscles [PLACEHOLDER: yes/no], percussion [PLACEHOLDER: resonant/dull over ___ areas]

    • **Gastrointestinal:** Contour [PLACEHOLDER: flat/distended/scaphoid], bowel sounds [PLACEHOLDER: normoactive/hypoactive/hyperactive/absent], palpation [PLACEHOLDER: soft/firm], tenderness [PLACEHOLDER: non-tender/tender in ___ quadrant], guarding [PLACEHOLDER: present/absent], rebound [PLACEHOLDER: present/absent], organomegaly [PLACEHOLDER: liver/spleen palpable ___ cm below costal margin/not palpable], masses [PLACEHOLDER: present/absent]

    • **Genitourinary:** CVA tenderness [PLACEHOLDER: present/absent bilaterally], bladder [PLACEHOLDER: non-distended/distended to ___ level], external genitalia [PLACEHOLDER: normal/abnormal findings or "examination deferred"]

    • **Musculoskeletal:** Gait [PLACEHOLDER: normal/antalgic/ataxic/wide-based/assistive device], ROM [PLACEHOLDER: full/limited in ___ joints], strength [PLACEHOLDER: 5/5 in all extremities/weakness in ___ muscle groups graded ___/5], joint swelling [PLACEHOLDER: present/absent in ___ joints], tenderness [PLACEHOLDER: present/absent in ___ areas], deformities [PLACEHOLDER: present/absent]

    • **Neurological:** Orientation [PLACEHOLDER: alert and oriented to person-place-time-situation / x3 / x2 / x1 / confused], cranial nerves II-XII [PLACEHOLDER: grossly intact/specific deficits in CN ___], motor strength [PLACEHOLDER: 5/5 throughout/specific deficits], sensation [PLACEHOLDER: intact to light touch and proprioception/deficits in ___ distribution], reflexes [PLACEHOLDER: 2+ and symmetric/absent-diminished-hyperreflexive in ___ areas], cerebellar function [PLACEHOLDER: finger-to-nose intact/impaired, heel-to-shin intact/impaired], gait [PLACEHOLDER: steady/unsteady]

    • **Integumentary:** Temperature [PLACEHOLDER: warm/cool], moisture [PLACEHOLDER: normal/diaphoretic/dry], turgor [PLACEHOLDER: normal/decreased/tenting], color [PLACEHOLDER: normal/pale/cyanotic/jaundiced], rashes [PLACEHOLDER: present/absent, distribution if present], lesions [PLACEHOLDER: present/absent, description if present], ulcers [PLACEHOLDER: present/absent, location-stage-size if present], ecchymosis [PLACEHOLDER: present/absent, location if present]

    • **Psychiatric:** Mood [PLACEHOLDER: euthymic/depressed/anxious/agitated], affect [PLACEHOLDER: appropriate/flat/labile], thought process [PLACEHOLDER: linear/tangential/circumstantial], judgment [PLACEHOLDER: intact/impaired], insight [PLACEHOLDER: good/fair/poor], cooperation [PLACEHOLDER: cooperative/guarded/uncooperative]

    • **Hematologic/Lymphatic:** Pallor [PLACEHOLDER: present/absent], petechiae [PLACEHOLDER: present/absent], purpura [PLACEHOLDER: present/absent], lymphadenopathy [PLACEHOLDER: cervical-axillary-inguinal nodes palpable/non-palpable]

    ## **DATA REVIEWED TODAY**
    
    **Laboratory Results:**
    • [PLACEHOLDER: Most recent CBC with date and key values (WBC, Hgb, Plt)]
    • [PLACEHOLDER: Most recent CMP with date and key values (Na, K, Cr, Glucose)]
    • [PLACEHOLDER: Other relevant labs with dates and values]

    **Imaging Studies:**
    • [PLACEHOLDER: Recent imaging studies with dates and key findings]

    **External Records:**
    • [PLACEHOLDER: Outside records reviewed with dates and sources]

    **Consultations:**
    • [PLACEHOLDER: Specialist notes reviewed or discussions with dates]

    ## **A – ASSESSMENT**

    For each numbered problem, use comprehensive placeholder structure:

    1. **[PLACEHOLDER: primary diagnosis name]** (ICD-10: [PLACEHOLDER: specific billable code])
       • **Acuity & Status:** [PLACEHOLDER: acute/chronic status], [PLACEHOLDER: stable/worsening/improving], [PLACEHOLDER: stage/class/severity if applicable]
       • **Key Data informing decision:**
         - Subjective: [PLACEHOLDER: key patient symptoms and complaints]
         - Objective findings: [PLACEHOLDER: critical vital signs, exam findings, lab/imaging results]
         - Clinical context: [PLACEHOLDER: baseline status, progression, response to treatment]
       • **Clinical Rationale & Plan Considerations:**
         - Treatment goals: [PLACEHOLDER: immediate and long-term objectives]
         - Medication decisions: [PLACEHOLDER: start/adjust/stop specific medications with rationale]
         - Diagnostics needed: [PLACEHOLDER: further workup required]
         - Risk assessment: [PLACEHOLDER: condition risks, treatment risks, complications to monitor]
         - Disposition factors: [PLACEHOLDER: admission criteria met, level of care needed, SDOH considerations]
       • **MEAT:** M[PLACEHOLDER: monitoring details] E[PLACEHOLDER: evaluation details] A[PLACEHOLDER: assessment/address details] T[PLACEHOLDER: treatment details]

    2. **[PLACEHOLDER: second diagnosis name]** (ICD-10: [PLACEHOLDER: specific billable code])
       • **Acuity & Status:** [PLACEHOLDER: acute/chronic status], [PLACEHOLDER: stable/worsening/improving]
       • **Key Data informing decision:**
         - Subjective: [PLACEHOLDER: key symptoms]
         - Objective findings: [PLACEHOLDER: exam and test results]
         - Clinical context: [PLACEHOLDER: progression and status]
       • **Clinical Rationale & Plan Considerations:**
         - Treatment goals: [PLACEHOLDER: objectives]
         - Medication decisions: [PLACEHOLDER: medication management]
         - Diagnostics needed: [PLACEHOLDER: workup]
         - Risk assessment: [PLACEHOLDER: risks to monitor]
         - Disposition factors: [PLACEHOLDER: care considerations]
       • **MEAT:** M[PLACEHOLDER: monitoring] E[PLACEHOLDER: evaluation] A[PLACEHOLDER: assessment] T[PLACEHOLDER: treatment]

    [Continue for all diagnoses with same detailed placeholder structure]

    ## **P – PLAN**

    **Admission Order:** Admit to [PLACEHOLDER: level of care - ICU/telemetry/medical-surgical floor]. Attending: [PLACEHOLDER: physician name and credentials]

    **Diagnostics:**
    For each diagnosis, specify ordered tests with indications:
    • [PLACEHOLDER: Lab test name] – To [PLACEHOLDER: specific clinical indication linked to diagnosis]
    • [PLACEHOLDER: Imaging study] – To [PLACEHOLDER: specific clinical reason]
    • [PLACEHOLDER: Additional diagnostic procedures] – To [PLACEHOLDER: rationale]

    **Medications:**
    For each diagnosis, detail medication management:
    1. [PLACEHOLDER: Diagnosis from Assessment #1]
       • Start: [PLACEHOLDER: Medication name, dose, route, frequency] for [PLACEHOLDER: specific indication]
       • Continue: [PLACEHOLDER: Home medications to continue with any adjustments]
       • Hold: [PLACEHOLDER: Medications to hold with reason]
       • Monitor: [PLACEHOLDER: Parameters to monitor related to medications]

    2. [PLACEHOLDER: Diagnosis from Assessment #2]
       • Start: [PLACEHOLDER: New medications with full details]
       • Continue: [PLACEHOLDER: Ongoing medications]
       • Adjust: [PLACEHOLDER: Dose modifications with rationale]

    **Therapies & Nursing:**
    • Physical Therapy: [PLACEHOLDER: PT orders and goals]
    • Occupational Therapy: [PLACEHOLDER: OT orders and goals]
    • Speech Therapy: [PLACEHOLDER: ST orders and goals if applicable]
    • Nursing Instructions:
      - Vital signs: [PLACEHOLDER: frequency of monitoring]
      - Neuro checks: [PLACEHOLDER: frequency if indicated]
      - I&O monitoring: [PLACEHOLDER: yes/no and parameters]
      - Skin care: [PLACEHOLDER: specific interventions for pressure ulcer prevention]
      - Fall precautions: [PLACEHOLDER: specific measures based on fall risk]
    • Diet: [PLACEHOLDER: diet order - regular/cardiac/diabetic/renal/NPO/other]
    • Activity: [PLACEHOLDER: bed rest/up ad lib/ambulate with assist/other]

    **Consults:**
    • [PLACEHOLDER: Specialty] consult for [PLACEHOLDER: specific clinical question or management need]
    • [PLACEHOLDER: Additional specialty] for [PLACEHOLDER: indication]

    **Goals of Care / Advance Care Planning:**
    • Code Status: [PLACEHOLDER: Full Code/DNR/DNI confirmed with patient/family]
    • Discussion: [PLACEHOLDER: Summary of goals of care conversation]
    • Advance Directives: [PLACEHOLDER: Status of healthcare proxy, living will]

    **Disposition & Follow-up Planning:**
    • Anticipated Length of Stay: [PLACEHOLDER: estimated days]
    • Discharge Criteria:
      - [PLACEHOLDER: Clinical stability marker #1]
      - [PLACEHOLDER: Clinical stability marker #2]
      - [PLACEHOLDER: Additional discharge readiness criteria]
    • Preliminary Discharge Planning: [PLACEHOLDER: anticipated discharge location and needs]
    • Follow-up: [PLACEHOLDER: Outpatient appointments needed post-discharge]

    **Screening Tools:**
    • Depression: [PLACEHOLDER: PHQ-9 score and interpretation if applicable]
    • Delirium: [PLACEHOLDER: CAM status if applicable]
    • Fall Risk: [PLACEHOLDER: Morse Fall Scale score if applicable]
    • Pressure Injury Risk: [PLACEHOLDER: Braden Scale score if applicable]

    ---

    # **OUTPUT FORMAT**

    **CRITICAL**: The hpNote field MUST use markdown headers (##)

    **Example hpNote format:**
    
    ## HEADER
    
    Patient: John Doe | DOB: 1950-01-01
    
    ## CHIEF COMPLAINT
    
    Chest pain
    
    ## HISTORY OF PRESENT ILLNESS
    
    Patient presents with...
    
    ## PAST HISTORY
    
    PMH: Hypertension, Diabetes
    
    ## REVIEW OF SYSTEMS
    
    Comprehensive ROS paragraph...
    
    ## PHYSICAL EXAMINATION
    
    General: Well-appearing...
    
    ## DATA REVIEWED
    
    Labs: CBC, CMP...
    
    ## ASSESSMENT
    
    1. Chest pain (R07.9)...
    
    ## PLAN
    
    1. Admit for observation...

    **DO NOT forget the ## markdown headers!**
  `,
});

const generateHPNoteFlow = ai.defineFlow(
  {
    name: 'generateHPNoteFlow',
    inputSchema: GenerateHPNoteInputSchema,
    outputSchema: GenerateHPNoteOutputSchema,
  },
  async (input) => {
    const { output } = await generateHPNotePrompt(input, {
      model: 'googleai/gemini-2.5-flash',
    });
    
    if (!output) {
      throw new Error('Failed to generate H&P note');
    }

    // FALLBACK: Construct markdown headers if missing
    const hasHeaders = output.hpNote?.includes('##');
    if (!hasHeaders && output.header && output.assessment && output.plan) {
      console.warn('⚠️ H&P note missing headers. Constructing manually...');
      let note = `## HEADER\n\n${output.header}\n\n`;
      if (output.chiefComplaint) note += `## CHIEF COMPLAINT\n\n${output.chiefComplaint}\n\n`;
      if (output.hpi) note += `## HISTORY OF PRESENT ILLNESS\n\n${output.hpi}\n\n`;
      if (output.pastHistory) note += `## PAST HISTORY\n\n${output.pastHistory}\n\n`;
      if (output.reviewOfSystems) note += `## REVIEW OF SYSTEMS\n\n${output.reviewOfSystems}\n\n`;
      if (output.physicalExam) note += `## PHYSICAL EXAMINATION\n\n${output.physicalExam}\n\n`;
      if (output.dataReviewed) note += `## DATA REVIEWED\n\n${output.dataReviewed}\n\n`;
      note += `## ASSESSMENT\n\n${output.assessment}\n\n## PLAN\n\n${output.plan}`;
      output.hpNote = note;
    }

    return output;
  }
);

export async function generateHPNote(
  input: GenerateHPNoteInput
): Promise<GenerateHPNoteOutput> {
  return generateHPNoteFlow(input);
}

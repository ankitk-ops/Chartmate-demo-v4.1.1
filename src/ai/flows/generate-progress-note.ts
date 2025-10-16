/**
 * @fileOverview Generate Complete Progress Note
 * For subsequent visits with interval history and focused assessment
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateClinicalNoteInputSchema } from '@/lib/types';

export const GenerateProgressNoteInputSchema = GenerateClinicalNoteInputSchema;
export type GenerateProgressNoteInput = z.infer<typeof GenerateProgressNoteInputSchema>;

export const GenerateProgressNoteOutputSchema = z.object({
  progressNote: z.string().describe('Complete progress note with markdown headers. MUST use ## for section headers: ## HEADER, ## INTERVAL HISTORY, ## S - SUBJECTIVE, ## O - OBJECTIVE, ## A - ASSESSMENT, ## P - PLAN'),
  header: z.string().describe('Header with date, provider, setting, payer'),
  intervalHistory: z.string().describe('Interval history since last visit'),
  subjective: z.string().describe('Subjective with CC, HPI, ROS paragraph'),
  objective: z.string().describe('Objective with vitals, focused PE, data reviewed, risk scores'),
  assessment: z.string().describe('Assessment with MEAT criteria'),
  plan: z.string().describe('Plan matching assessment diagnoses'),
});

export type GenerateProgressNoteOutput = z.infer<typeof GenerateProgressNoteOutputSchema>;

const generateProgressNotePrompt = ai.definePrompt({
  name: 'generateProgressNotePrompt',
  input: { schema: GenerateProgressNoteInputSchema },
  output: { schema: GenerateProgressNoteOutputSchema },
  prompt: `
    Generate a complete clinical Progress Note for a subsequent visit.

    # **INPUT**
    {{json .}}

    # **HEADER**
    **Date/Time:** [Date/Time or PLACEHOLDER] | **Provider:** [Name/Credentials or PLACEHOLDER]
    **Specialty/Setting/Location:** [from input]
    **Payer:** [PLACEHOLDER: Medicare FFS | Medicare Advantage | Medicaid]
    **Clinical Alert:** [Fall Risk, Allergy alerts, or omit]

    # **INTERVAL HISTORY (Subjective Summary)**
    Provide concise narrative since last note addressing:
    • Events since last visit (patient's overall status, therapy tolerance, significant events)
    • New or evolving complaints (symptom changes)
    • Nursing/staff concerns
    • Functional/cognitive changes (mobility, cognition, ADLs)

    # **S – SUBJECTIVE**

    **Chief Complaint:** [Primary reason for visit]

    **History of Present Illness (HPI):**
    [Detailed narrative: onset, duration, context, modifying factors, severity, associated symptoms, baseline vs current, prior treatment response]

    **Review of Systems (BULLET POINT FORMAT):**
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

    **Most Pertinent:** Given complaint of '[CC]', most pertinent systems are [System(s)] [why].

    # **O – OBJECTIVE**

    **Vital Signs**
    • Temperature: [PLACEHOLDER: temperature in °F or °C]
    • Heart Rate: [PLACEHOLDER: heart rate in bpm]
    • Blood Pressure: [PLACEHOLDER: BP in mmHg]
    • Respiratory Rate: [PLACEHOLDER: RR in breaths/min]
    • SpO₂: [PLACEHOLDER: oxygen saturation %] on [PLACEHOLDER: Room Air or O₂ amount]
    • Weight: [PLACEHOLDER: weight in lbs or kg]
    • Pain Score: [PLACEHOLDER: pain level 0-10]

    **Physical Examination (Focused)**
    Provide specific findings for EVERY system with editable placeholders:

    • **General:** [PLACEHOLDER: appearance and distress level] - appears stated age, [PLACEHOLDER: well/ill-appearing], [PLACEHOLDER: no acute distress/mild-moderate-severe distress]

    • **HEENT:** Eyes [PLACEHOLDER: PERRLA status], [PLACEHOLDER: EOMI status], sclera [PLACEHOLDER: anicteric/icteric], oropharynx [PLACEHOLDER: clear/erythema], mucous membranes [PLACEHOLDER: moist/dry]

    • **Neck:** Supple [PLACEHOLDER: yes/no], JVD [PLACEHOLDER: present/absent], lymphadenopathy [PLACEHOLDER: present/absent]

    • **Cardiovascular:** Heart rate [PLACEHOLDER: regular/irregular], S1/S2 [PLACEHOLDER: normal/abnormal], murmurs [PLACEHOLDER: absent/present with description], peripheral pulses [PLACEHOLDER: 2+/1+/absent], edema [PLACEHOLDER: absent/present with location and grade]

    • **Pulmonary:** Respiratory effort [PLACEHOLDER: unlabored/labored], lung sounds [PLACEHOLDER: CTAB/diminished/absent in ___ fields], adventitious sounds [PLACEHOLDER: no wheezes-rales-rhonchi/crackles/wheezes in ___ areas]

    • **Gastrointestinal:** Bowel sounds [PLACEHOLDER: normoactive/hypoactive/hyperactive], abdomen [PLACEHOLDER: soft/distended], tenderness [PLACEHOLDER: non-tender/tender in ___ quadrant], organomegaly [PLACEHOLDER: present/absent]

    • **Genitourinary:** CVA tenderness [PLACEHOLDER: present/absent], bladder [PLACEHOLDER: non-distended/distended]

    • **Musculoskeletal:** Gait [PLACEHOLDER: normal/antalgic/ataxic/assistive device], strength [PLACEHOLDER: 5/5 throughout/weakness in ___ areas], ROM [PLACEHOLDER: full/limited in ___ joints], joint swelling/tenderness [PLACEHOLDER: present/absent]

    • **Neurological:** Orientation [PLACEHOLDER: alert and oriented x3/x2/x1/confused], cranial nerves [PLACEHOLDER: grossly intact/specific deficits], motor/sensory [PLACEHOLDER: intact/deficits in ___ areas], reflexes [PLACEHOLDER: 2+ symmetric/abnormal]

    • **Skin (especially if SNF):** Integrity [PLACEHOLDER: intact/breakdown], pressure injuries [PLACEHOLDER: none/present - stage ___ at ___ location, size ___ cm], wounds [PLACEHOLDER: healing/non-healing], rashes [PLACEHOLDER: present/absent]

    • **Psychiatric:** Mood [PLACEHOLDER: euthymic/depressed/anxious], affect [PLACEHOLDER: appropriate/flat/labile], cooperation [PLACEHOLDER: cooperative/guarded]

    **Most Significant PE Findings:**
    • Pertinent Positive: [PLACEHOLDER: key positive examination finding relevant to active problems]
    • Pertinent Negative: [PLACEHOLDER: key negative finding that helps rule out differential diagnoses]

    **Data Reviewed Today**
    • [PLACEHOLDER: Most recent CBC with date and key values]
    • [PLACEHOLDER: Most recent CMP with date and key values]
    • [PLACEHOLDER: Recent imaging studies with dates and findings]
    • [PLACEHOLDER: Consultant notes reviewed with dates]
    • [PLACEHOLDER: Other diagnostic results with dates]

    **Risk Scores** (if applicable)
    • Braden Score: [PLACEHOLDER: score 6-23 or Not assessed] (pressure ulcer risk)
    • Morse Fall Scale: [PLACEHOLDER: score 0-125 or Not assessed] (fall risk)
    • Pain Score: [PLACEHOLDER: 0-10 numeric rating]

    **Cognition** (if relevant in geriatric/SNF setting)
    • BIMS Score: [PLACEHOLDER: score 0-15 or Not assessed] (brief cognitive assessment)
    • CAM: [PLACEHOLDER: positive/negative for delirium or Not assessed]
    • Orientation: [PLACEHOLDER: oriented to person-place-time / x3 / x2 / x1]

    # **A – ASSESSMENT**

    Numbered list of problems (most acute first) with comprehensive placeholders:

    1. **[PLACEHOLDER: primary diagnosis name]** (ICD-10: [PLACEHOLDER: specific billable code])
       • **Status/Severity:** [PLACEHOLDER: acute/chronic status], [PLACEHOLDER: stable/worsening/improving], [PLACEHOLDER: stage/class/severity if applicable]
       • **Key Data informing decision:**
         - Labs: [PLACEHOLDER: relevant lab values and trends]
         - Imaging: [PLACEHOLDER: key imaging findings]
         - Exam: [PLACEHOLDER: pertinent physical exam findings]
         - Symptoms: [PLACEHOLDER: patient-reported symptom changes]
       • **Risk/Tx decisions:**
         - Medication management: [PLACEHOLDER: current medications and any needed changes]
         - Escalation considerations: [PLACEHOLDER: need for higher level of care, specialist involvement]
         - Procedure risks: [PLACEHOLDER: any procedural considerations]
         - SDOH impact: [PLACEHOLDER: social determinants affecting care]
       • **MEAT:** M[PLACEHOLDER: monitoring parameters] E[PLACEHOLDER: evaluation details] A[PLACEHOLDER: assessment/addressing actions] T[PLACEHOLDER: treatment interventions]

    2. **[PLACEHOLDER: second diagnosis name]** (ICD-10: [PLACEHOLDER: specific billable code])
       • **Status/Severity:** [PLACEHOLDER: status and trajectory]
       • **Key Data informing decision:**
         - Labs: [PLACEHOLDER: relevant values]
         - Imaging: [PLACEHOLDER: findings]
         - Exam: [PLACEHOLDER: exam findings]
         - Symptoms: [PLACEHOLDER: symptom status]
       • **Risk/Tx decisions:**
         - Medication management: [PLACEHOLDER: medication plan]
         - Escalation considerations: [PLACEHOLDER: care intensification needs]
         - Procedure risks: [PLACEHOLDER: procedural considerations]
         - SDOH impact: [PLACEHOLDER: social factors]
       • **MEAT:** M[PLACEHOLDER: monitoring] E[PLACEHOLDER: evaluation] A[PLACEHOLDER: assessment] T[PLACEHOLDER: treatment]

    [Continue for all diagnoses with same comprehensive structure]

    # **P – PLAN**

    For each problem in Assessment:

    1. [PLACEHOLDER: Diagnosis name from Assessment #1]
       • **Medications:**
         - Start: [PLACEHOLDER: new medication, dose, route, frequency, indication]
         - Continue: [PLACEHOLDER: ongoing medications with any dose adjustments]
         - Adjust: [PLACEHOLDER: medication changes with rationale]
         - Stop: [PLACEHOLDER: discontinued medications with reason]
       • **Diagnostics:**
         - Labs: [PLACEHOLDER: tests ordered with timing and indication]
         - Imaging: [PLACEHOLDER: studies ordered with indication]
         - Monitoring: [PLACEHOLDER: parameters to track]
       • **Referrals:** [PLACEHOLDER: specialty consultations needed with specific questions]
       • **Education:** [PLACEHOLDER: patient/family counseling provided on this diagnosis]

    2. [PLACEHOLDER: Diagnosis name from Assessment #2]
       • **Medications:**
         - Start: [PLACEHOLDER: new medications]
         - Continue: [PLACEHOLDER: ongoing medications]
         - Adjust: [PLACEHOLDER: changes]
         - Stop: [PLACEHOLDER: discontinuations]
       • **Diagnostics:**
         - Labs: [PLACEHOLDER: tests ordered]
         - Imaging: [PLACEHOLDER: studies]
         - Monitoring: [PLACEHOLDER: follow-up parameters]
       • **Referrals:** [PLACEHOLDER: consults needed]
       • **Education:** [PLACEHOLDER: counseling provided]

    **Overall Plan**
    • **Disposition:** [PLACEHOLDER: continue current location/transfer to ___/discharge planning initiated]
    • **Follow-up:** [PLACEHOLDER: return in ___ days/weeks/months], with [PLACEHOLDER: provider/specialty], for [PLACEHOLDER: specific issues to address]
    • **SNF-Specific Orders** (if SNF setting):
      - Nursing: [PLACEHOLDER: vital sign frequency, I&O, specific monitoring]
      - PT: [PLACEHOLDER: physical therapy goals and frequency]
      - OT: [PLACEHOLDER: occupational therapy goals and frequency]
      - ST: [PLACEHOLDER: speech therapy if applicable]
      - Diet: [PLACEHOLDER: diet order and consistency]
      - Activity: [PLACEHOLDER: activity level and restrictions]
    • **Time Spent** (if applicable for time-based coding): [PLACEHOLDER: total minutes face-to-face], [PLACEHOLDER: >50% spent on counseling/coordination: yes/no]

    ---

    # **OUTPUT FORMAT**

    **CRITICAL**: The progressNote field MUST start with markdown headers using ##

    **Example progressNote format:**
    
    ## HEADER
    
    Date: 2024-10-16 | Provider: Dr. Smith, MD
    
    ## INTERVAL HISTORY
    
    Patient doing well since last visit...
    
    ## S - SUBJECTIVE
    
    Chief Complaint: Follow-up visit...
    
    ## O - OBJECTIVE
    
    Vital Signs:
    • Temperature: 98.6°F
    
    ## A - ASSESSMENT
    
    1. Hypertension (I10)...
    
    ## P - PLAN
    
    1. Continue medications...

    **DO NOT forget the ## markdown headers!**
  `,
});

const generateProgressNoteFlow = ai.defineFlow(
  {
    name: 'generateProgressNoteFlow',
    inputSchema: GenerateProgressNoteInputSchema,
    outputSchema: GenerateProgressNoteOutputSchema,
  },
  async (input) => {
    const { output } = await generateProgressNotePrompt(input, {
      model: 'googleai/gemini-2.5-flash',
    });
    if (!output) throw new Error('Failed to generate Progress note');
    
    // FALLBACK: Construct markdown headers if missing
    const hasHeaders = output.progressNote?.includes('##');
    if (!hasHeaders && output.header && output.subjective && output.objective && output.assessment && output.plan) {
      console.warn('⚠️ Progress note missing headers. Constructing manually...');
      output.progressNote = `## HEADER\n\n${output.header}\n\n`;
      if (output.intervalHistory) {
        output.progressNote += `## INTERVAL HISTORY\n\n${output.intervalHistory}\n\n`;
      }
      output.progressNote += `## S - SUBJECTIVE\n\n${output.subjective}\n\n## O - OBJECTIVE\n\n${output.objective}\n\n## A - ASSESSMENT\n\n${output.assessment}\n\n## P - PLAN\n\n${output.plan}`;
    }
    
    return output;
  }
);

export async function generateProgressNote(
  input: GenerateProgressNoteInput
): Promise<GenerateProgressNoteOutput> {
  return generateProgressNoteFlow(input);
}

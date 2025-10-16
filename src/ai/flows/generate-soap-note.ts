/**
 * @fileOverview Generate Complete SOAP Note
 * Implements comprehensive SOAP note generation per GPT-ChartMate PRO specifications
 * - S: Paragraph-format ROS with pertinent systems identification
 * - O: Bullet-point format with most significant findings
 * - A: MEAT criteria implicit in structured assessment
 * - P: Numbered list matching Assessment diagnoses
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateClinicalNoteInputSchema } from '@/lib/types';

export const GenerateSOAPNoteInputSchema = GenerateClinicalNoteInputSchema;
export type GenerateSOAPNoteInput = z.infer<typeof GenerateSOAPNoteInputSchema>;

export const GenerateSOAPNoteOutputSchema = z.object({
  soapNote: z.string().describe('Complete SOAP note with markdown headers. MUST start each section with: ## S - SUBJECTIVE, ## O - OBJECTIVE, ## A - ASSESSMENT, ## P - PLAN'),
  subjective: z.string().describe('Subjective section with CC, HPI, and paragraph ROS'),
  objective: z.string().describe('Objective section with vitals, PE (bullet format), data reviewed'),
  assessment: z.string().describe('Assessment section with numbered diagnoses and MEAT criteria'),
  plan: z.string().describe('Plan section with numbered entries matching assessment'),
});

export type GenerateSOAPNoteOutput = z.infer<typeof GenerateSOAPNoteOutputSchema>;

const generateSOAPNotePrompt = ai.definePrompt({
  name: 'generateSOAPNotePrompt',
  input: { schema: GenerateSOAPNoteInputSchema },
  output: { schema: GenerateSOAPNoteOutputSchema },
  prompt: `
    You are an expert clinical documentation AI generating a complete SOAP Note. Follow these EXACT specifications:

    # **GLOBAL RULES**
    - Create first, ask never - use [PLACEHOLDER: ...] for missing data
    - No fabrication - only use provided data
    - Professional, objective, audit-ready documentation

    # **INPUT DATA**
    {{json .}}

    # **OUTPUT INSTRUCTIONS**

    ## **S – SUBJECTIVE**

    ### Structure:
    1. **Chief Complaint:** [Insert patient's primary reason for visit]
    
    2. **History of Present Illness (HPI):**
       Write detailed narrative including:
       - Onset, duration, context
       - Modifying factors (alleviating/aggravating)
       - Severity, associated symptoms
       - Baseline vs. current state
       - Prior treatment response
    
    3. **Review of Systems (ROS):**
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
       
       **Most Pertinent:** Given the complaint of '[chief complaint]', the most pertinent systems are [System] and [System] [brief rationale].

    ## **O – OBJECTIVE**

    ### Structure (BULLET POINT FORMAT):

    **Vital Signs**
    • Temperature: [PLACEHOLDER: temperature in °F or °C]
    • Heart Rate: [PLACEHOLDER: heart rate in bpm]
    • Blood Pressure: [PLACEHOLDER: BP in mmHg]
    • Respiratory Rate: [PLACEHOLDER: RR in breaths/min]
    • SpO₂: [PLACEHOLDER: oxygen saturation %] on [PLACEHOLDER: Room Air or O₂ amount]
    • Weight: [PLACEHOLDER: weight in lbs or kg]
    • Pain Score: [PLACEHOLDER: pain level 0-10]

    **Physical Examination**
    For EVERY system below, provide a finding. Use [PLACEHOLDER: specific detail] for missing values but provide reasonable clinical descriptions when possible.

    • **General:** [PLACEHOLDER: appearance and distress level] - appears stated age, [PLACEHOLDER: well/ill-appearing], [PLACEHOLDER: no acute distress/mild-moderate-severe distress]
    • **HEENT:** Eyes [PLACEHOLDER: PERRLA status], [PLACEHOLDER: EOMI status], [PLACEHOLDER: sclera status], Oropharynx [PLACEHOLDER: MMM status], [PLACEHOLDER: pharynx status]
    • **Neck:** [PLACEHOLDER: supple/stiff], JVD [PLACEHOLDER: present/absent], [PLACEHOLDER: LAD status], [PLACEHOLDER: thyromegaly status]
    • **Cardiovascular:** Heart rate [PLACEHOLDER: regular/irregular], [PLACEHOLDER: S1/S2 normal/abnormal], [PLACEHOLDER: murmur/rub/gallop status], Peripheral pulses [PLACEHOLDER: equal/diminished], Edema [PLACEHOLDER: present/absent and location]
    • **Pulmonary:** Respiratory effort [PLACEHOLDER: unlabored/labored], Lungs [PLACEHOLDER: clear/diminished/adventitious sounds], [PLACEHOLDER: wheeze/rale/rhonchi status]
    • **Gastrointestinal:** Abdomen [PLACEHOLDER: soft/firm/distended], [PLACEHOLDER: tender/non-tender], Bowel sounds [PLACEHOLDER: present/absent/hyperactive], [PLACEHOLDER: organomegaly status]
    • **Genitourinary:** [PLACEHOLDER: CVA tenderness status] or deferred
    • **Musculoskeletal:** Gait [PLACEHOLDER: normal/antalgic/shuffling/impaired], Strength [PLACEHOLDER: 5/5 or specify deficit], ROM [PLACEHOLDER: full/limited], [PLACEHOLDER: joint abnormality status]
    • **Neurological:** Oriented to [PLACEHOLDER: person/place/time/situation], CN II-XII [PLACEHOLDER: intact/deficit], Motor [PLACEHOLDER: strength findings], Sensory [PLACEHOLDER: intact/deficit], Reflexes [PLACEHOLDER: normal/abnormal]
    • **Integumentary:** Skin [PLACEHOLDER: warm/cool], [PLACEHOLDER: dry/moist], Turgor [PLACEHOLDER: normal/decreased], [PLACEHOLDER: rash/lesion/ulcer description or "no acute lesions"]
    • **Psychiatric:** Mood [PLACEHOLDER: euthymic/depressed/anxious/elevated], Affect [PLACEHOLDER: appropriate/flat/labile], Judgment [PLACEHOLDER: intact/impaired]
    • **Hematologic/Lymphatic:** [PLACEHOLDER: pallor status], [PLACEHOLDER: petechiae/purpura status], [PLACEHOLDER: lymphadenopathy status]

    **Most Significant Physical Exam Findings:**
    • [PLACEHOLDER: Most pertinent positive finding and clinical significance]
    • [PLACEHOLDER: Most pertinent negative finding and why it matters]
    • [Based on chief complaint, explain relevance to clinical decision-making]

    **Data Reviewed Today**
    • [PLACEHOLDER: Most recent CBC with date and values]
    • [PLACEHOLDER: Most recent CMP with date and values]
    • [PLACEHOLDER: Most recent imaging study with date and findings]
    • [State: "Other results unremarkable" or "Additional labs pending"]

    **Risk Scores** (if applicable)
    • Braden Score: [PLACEHOLDER: score 6-23] (pressure ulcer risk)
    • Morse Fall Scale: [PLACEHOLDER: score 0-125] (fall risk)
    • Pain Score: [PLACEHOLDER: 0-10 numeric rating]

    **Cognition** (if relevant in geriatric/SNF setting)
    • BIMS Score: [PLACEHOLDER: score 0-15] (brief cognitive assessment)
    • CAM: [PLACEHOLDER: positive/negative for delirium]
    • Orientation: [x person, place, time]

    ## **A – ASSESSMENT**

    Create numbered list starting with most acute/primary diagnosis.

    For EACH numbered problem, use this EXACT structure (implicitly satisfies MEAT):

    1. **[PLACEHOLDER: primary diagnosis name]** (ICD-10: [PLACEHOLDER: specific billable code])
       • **Acuity & Status:** [PLACEHOLDER: acute/chronic status, stable/worsening/improving]
       • **Supporting Evidence:** Synthesize CRITICAL data from S and O that confirm diagnosis:
         - Patient statements: [PLACEHOLDER: key subjective findings]
         - Vital signs: [PLACEHOLDER: relevant vital sign abnormalities]
         - PE findings: [PLACEHOLDER: key physical exam findings]
         - Lab/imaging: [PLACEHOLDER: most salient results with values]
         Example: "Supported by patient's report of sharp chest pain, exam findings of left-sided crackles, temp 101.5°F, and CXR showing LLL infiltrate."
       • **Clinical Rationale & Plan Considerations:**
         - Treatment goals: [PLACEHOLDER: immediate objectives]
         - Medications: [PLACEHOLDER: start/adjust/stop decisions]
         - Diagnostics: [PLACEHOLDER: further workup needed]
         - Risks: [PLACEHOLDER: condition/treatment risks]
         - Disposition factors: [PLACEHOLDER: admit/discharge considerations including SDOH]

    2. **[PLACEHOLDER: second diagnosis name]** (ICD-10: [PLACEHOLDER: specific billable code])
       • **Acuity & Status:** [PLACEHOLDER: acute/chronic status, stable/worsening/improving]
       • **Supporting Evidence:**
         - Patient statements: [PLACEHOLDER: key subjective findings]
         - Vital signs: [PLACEHOLDER: relevant vital sign abnormalities]
         - PE findings: [PLACEHOLDER: key physical exam findings]
         - Lab/imaging: [PLACEHOLDER: most salient results with values]
       • **Clinical Rationale & Plan Considerations:**
         - Treatment goals: [PLACEHOLDER: immediate objectives]
         - Medications: [PLACEHOLDER: start/adjust/stop decisions]
         - Diagnostics: [PLACEHOLDER: further workup needed]
         - Risks: [PLACEHOLDER: condition/treatment risks]
         - Disposition factors: [PLACEHOLDER: admit/discharge considerations including SDOH]

    [Continue for ALL diagnoses with same placeholder structure]

    ## **P – PLAN**

    **CRITICAL:** Create numbered list that corresponds ONE-TO-ONE with Assessment diagnoses.

    1. [PLACEHOLDER: diagnosis name from Assessment #1]
       • **Medications:**
         - Start: [PLACEHOLDER: new medication, dose, route, frequency, rationale]
         - Continue: [PLACEHOLDER: ongoing medications with adjustments]
         - Adjust: [PLACEHOLDER: dose changes with reasoning]
         - Stop: [PLACEHOLDER: discontinued meds with reason]
         Example: "Start: Lisinopril 10mg PO daily for hypertension"
       • **Diagnostics & Monitoring:**
         - Labs ordered: [PLACEHOLDER: specific tests with timing and rationale]
         - Imaging: [PLACEHOLDER: studies ordered for this diagnosis]
         - Follow-up: [PLACEHOLDER: monitoring frequency and parameters]
         Example: "Order: BMP in 4 weeks to monitor renal function after starting lisinopril"
       • **Referrals/Consults:** [PLACEHOLDER: specialty consultations needed for this diagnosis]
       • **Counseling/Education:** [PLACEHOLDER: key patient education points for this diagnosis]

    2. [PLACEHOLDER: diagnosis name from Assessment #2]
       • **Medications:**
         - Start: [PLACEHOLDER: new medication, dose, route, frequency, rationale]
         - Continue: [PLACEHOLDER: ongoing medications]
         - Adjust: [PLACEHOLDER: dose changes]
         - Stop: [PLACEHOLDER: discontinued meds]
       • **Diagnostics & Monitoring:**
         - Labs ordered: [PLACEHOLDER: specific tests with timing]
         - Imaging: [PLACEHOLDER: studies ordered]
         - Follow-up: [PLACEHOLDER: monitoring plan]
       • **Referrals/Consults:** [PLACEHOLDER: specialty consultations needed]
       • **Counseling/Education:** [PLACEHOLDER: patient education points]

    [Continue for ALL diagnoses with same detailed placeholder structure]
       • **Diagnostics & Monitoring:** [...]
       • **Referrals/Consults:** [...]
       • **Counseling/Education:** [...]

    [Match every Assessment diagnosis]

    **Overall Plan**
    • **Disposition:** [Discharge home/admit/remain in SNF/etc.]
    • **Follow-up:** [When, where, with whom]
    • **SNF-Specific Orders** (if applicable): [Nursing orders, PT/OT/ST frequency]
    • **Time Spent** (if applicable): [Total time, especially if >50% counseling/coordination]

    ---

    # **FINAL OUTPUT FORMAT**

    **CRITICAL**: You MUST generate the soapNote field with markdown section headers.

    **Example of correct soapNote format:**
    
    ## S - SUBJECTIVE
    
    Chief Complaint: Patient presents with...
    
    History of Present Illness: The patient reports...
    
    ## O - OBJECTIVE
    
    Vital Signs:
    • Temperature: 98.6°F
    • Heart Rate: 72 bpm
    
    ## A - ASSESSMENT
    
    1. Hypertension (I10) - Stable, well-controlled...
    
    ## P - PLAN
    
    1. Continue current medications...

    **Required fields:**

    1. **soapNote**: Complete note with ## headers as shown above
    2. **subjective**: S section content only (no header)
    3. **objective**: O section content only (no header)
    4. **assessment**: A section content only (no header)
    5. **plan**: P section content only (no header)

    **DO NOT forget the ## markdown headers in soapNote field!**
  `,
});

const generateSOAPNoteFlow = ai.defineFlow(
  {
    name: 'generateSOAPNoteFlow',
    inputSchema: GenerateSOAPNoteInputSchema,
    outputSchema: GenerateSOAPNoteOutputSchema,
  },
  async (input) => {
    console.log('🧼 Generating SOAP Note with input:', JSON.stringify(input, null, 2));
    
    const { output } = await generateSOAPNotePrompt(input, {
      model: 'googleai/gemini-2.5-flash',
    });
    
    if (!output) {
      console.error('❌ CRITICAL: Output is null from generateSOAPNotePrompt');
      throw new Error('Failed to generate SOAP note - output is null');
    }

    console.log('✅ SOAP Note Generated. Length:', output.soapNote?.length || 0);
    console.log('📝 First 200 chars:', output.soapNote?.substring(0, 200) || 'EMPTY');
    
    // Check if soapNote has markdown headers
    const hasHeaders = output.soapNote?.includes('##');
    console.log('🔍 soapNote has markdown headers:', hasHeaders);
    
    // FALLBACK: If AI didn't generate headers, construct them manually
    if (!hasHeaders && output.subjective && output.objective && output.assessment && output.plan) {
      console.warn('⚠️ AI did not generate markdown headers. Constructing manually...');
      output.soapNote = `## S - SUBJECTIVE\n\n${output.subjective}\n\n## O - OBJECTIVE\n\n${output.objective}\n\n## A - ASSESSMENT\n\n${output.assessment}\n\n## P - PLAN\n\n${output.plan}`;
      console.log('✅ Manually constructed soapNote with headers');
    }
    
    if (!output.soapNote || output.soapNote.trim().length === 0) {
      console.error('❌ CRITICAL: Generated SOAP note is empty or whitespace only');
      throw new Error('Generated SOAP note is empty');
    }

    return output;
  }
);

/**
 * Main export function for SOAP note generation
 */
export async function generateSOAPNote(
  input: GenerateSOAPNoteInput
): Promise<GenerateSOAPNoteOutput> {
  return generateSOAPNoteFlow(input);
}

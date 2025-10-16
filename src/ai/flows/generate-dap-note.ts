/**
 * @fileOverview Generate Complete DAP Note
 * Data-Assessment-Plan format for behavioral health and therapy
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateClinicalNoteInputSchema } from '@/lib/types';

export const GenerateDAPNoteInputSchema = GenerateClinicalNoteInputSchema;
export type GenerateDAPNoteInput = z.infer<typeof GenerateDAPNoteInputSchema>;

export const GenerateDAPNoteOutputSchema = z.object({
  dapNote: z.string().describe('Complete DAP note with markdown headers. MUST use ## for sections: ## HEADER, ## D - DATA, ## A - ASSESSMENT, ## P - PLAN'),
  header: z.string().describe('Header with patient/encounter info'),
  data: z.string().describe('Data section (combined S+O narrative)'),
  assessment: z.string().describe('Assessment with psychiatric ROS and diagnoses'),
  plan: z.string().describe('Plan with interventions, meds, goals'),
});

export type GenerateDAPNoteOutput = z.infer<typeof GenerateDAPNoteOutputSchema>;

const generateDAPNotePrompt = ai.definePrompt({
  name: 'generateDAPNotePrompt',
  input: { schema: GenerateDAPNoteInputSchema },
  output: { schema: GenerateDAPNoteOutputSchema },
  prompt: `
    Generate a complete DAP Note for behavioral health/therapy session.

    # **INPUT**
    {{json .}}

    # **HEADER**
    **Patient:** [Name | MRN] | **DOB:** [DOB or PLACEHOLDER]
    **Date of Service/Time:** [Date/Time or PLACEHOLDER]
    **Provider:** [Name/Credentials or PLACEHOLDER]
    **Specialty/Setting/Location:** [e.g., "Behavioral Health / Outpatient Clinic"]
    **Payer:** [PLACEHOLDER]
    **Clinical Alert:** [High Suicide Risk, Allergy alerts, or omit]

    # **D – DATA**

    Write comprehensive NARRATIVE synthesizing all subjective and objective info with specific placeholders:

    **Include seamlessly:**
    • **Patient-Reported Information:**
      - Reported symptoms: [PLACEHOLDER: main symptoms patient describes]
      - Concerns: [PLACEHOLDER: patient's primary concerns for this visit]
      - Progress since last session: [PLACEHOLDER: changes patient reports since last visit]
      - Interval events: [PLACEHOLDER: significant events between sessions]
      - Direct quotes: "[PLACEHOLDER: impactful patient quote in their own words]"
    
    • **Objective Observations:**
      - Appearance:
        * Grooming: [PLACEHOLDER: well-groomed/disheveled/unkempt]
        * Hygiene: [PLACEHOLDER: adequate/poor hygiene]
        * Attire: [PLACEHOLDER: appropriate/inappropriate for weather-setting]
      - Mood (patient-reported): [PLACEHOLDER: anxious/depressed/euthymic/irritable/other]
      - Affect (clinician-observed):
        * Range: [PLACEHOLDER: full/restricted/blunted/flat]
        * Intensity: [PLACEHOLDER: normal/increased/decreased]
        * Congruence: [PLACEHOLDER: congruent/incongruent with mood]
      - Behavior:
        * Eye contact: [PLACEHOLDER: appropriate/poor/excessive/avoidant]
        * Psychomotor activity: [PLACEHOLDER: normal/agitated/retarded]
        * Cooperation: [PLACEHOLDER: cooperative/guarded/defensive/hostile]
      - Thought Process:
        * Organization: [PLACEHOLDER: organized/disorganized]
        * Flow: [PLACEHOLDER: logical/tangential/circumstantial/flight of ideas/thought blocking]
      - Thought Content:
        * Preoccupations: [PLACEHOLDER: describe or state "none apparent"]
        * Delusions: [PLACEHOLDER: present/absent - describe if present]
        * Suicidal ideation: [PLACEHOLDER: denies/passive/active - details]
        * Homicidal ideation: [PLACEHOLDER: denies/present - details]
        * Obsessions/Compulsions: [PLACEHOLDER: present/absent]
      - Speech:
        * Rate: [PLACEHOLDER: normal/pressured/slowed]
        * Volume: [PLACEHOLDER: normal/loud/soft]
        * Articulation: [PLACEHOLDER: clear/slurred/mumbled]
    
    • **Collateral Input:**
      - Information from staff: [PLACEHOLDER: relevant observations from treatment staff]
      - Family input: [PLACEHOLDER: information from family members]
      - Other providers: [PLACEHOLDER: communication with other treating providers]
    
    • **Screening Tools & Data:**
      - PHQ-9: [PLACEHOLDER: score 0-27 with date] (interpretation: [PLACEHOLDER: minimal/mild/moderate/moderately severe/severe depression])
      - GAD-7: [PLACEHOLDER: score 0-21 with date] (interpretation: [PLACEHOLDER: minimal/mild/moderate/severe anxiety])
      - Other tools: [PLACEHOLDER: additional screening instruments with scores]
      - Vital signs (if obtained): [PLACEHOLDER: BP, HR if relevant for medication monitoring]
      - Labs reviewed: [PLACEHOLDER: recent lab results if relevant to psychiatric medications]

    Example narrative incorporating placeholders:
    "Patient presents [PLACEHOLDER: casual/formal attire, grooming status]. Eye contact [PLACEHOLDER: appropriate/variable/poor]. Reports feeling '[PLACEHOLDER: patient's description]' since last session, noting [PLACEHOLDER: specific changes in symptoms]. Affect appears [PLACEHOLDER: restricted/full range/flat] with [PLACEHOLDER: limited/normal/excessive range]. Speech rate and volume are [PLACEHOLDER: normal/pressured/slow]. Thought process is [PLACEHOLDER: linear and goal-directed/tangential/circumstantial]. [PLACEHOLDER: Denies/Reports] current suicidal ideation [PLACEHOLDER: details if present]. [PLACEHOLDER: Denies/Reports] homicidal ideation [PLACEHOLDER: details if present]. PHQ-9 administered today with score of [PLACEHOLDER: 0-27] ([PLACEHOLDER: severity level]), [PLACEHOLDER: up/down/stable] from [PLACEHOLDER: previous score and date]..."

    # **A – ASSESSMENT**

    **Clinical Impression:**
    [Concise summary with placeholders]
    "Patient [PLACEHOLDER: remains/shows improvement/shows worsening] in [PLACEHOLDER: specific symptom domain]. Current presentation shows [PLACEHOLDER: key clinical features]. Progress toward treatment goals: [PLACEHOLDER: on track/limited/regressing/excellent]. Response to current interventions: [PLACEHOLDER: positive/minimal/poor/mixed]. Overall clinical trajectory: [PLACEHOLDER: improving/stable/declining]."

    **Psychiatric ROS** (Bulleted with specific placeholders):
    1. **SI/HI:** [PLACEHOLDER: Denies all suicidal/homicidal ideation, intent, plan / Reports passive SI without intent or plan / Reports active SI with intent - safety plan reviewed / Other details]
    2. **Psychosis:** [PLACEHOLDER: Denies auditory-visual hallucinations, paranoid ideation / Reports hallucinations - describe / Reports delusions - describe]
    3. **Mood:** [PLACEHOLDER: Reports persistent low mood / Mood improving / Mood labile / Euthymic mood]
    4. **Sleep:** [PLACEHOLDER: Sleep quality - initial insomnia/middle insomnia/terminal insomnia/hypersomnia / hours of sleep]
    5. **Appetite:** [PLACEHOLDER: Appetite stable/increased/decreased, weight change of ___ lbs]
    6. **Energy:** [PLACEHOLDER: Energy level - fatigue/normal/increased]
    7. **Concentration:** [PLACEHOLDER: Concentration - poor/fair/good]
    8. **Anhedonia:** [PLACEHOLDER: Loss of interest in activities - yes/no/partial]

    **Diagnoses:**
    Numbered list with comprehensive placeholders:

    1. **[PLACEHOLDER: primary psychiatric diagnosis name]** (ICD-10: [PLACEHOLDER: specific code e.g., F32.1, F41.1])
       • **Status & Evidence:**
         - Current status: [PLACEHOLDER: stable/acute exacerbation/in partial remission/in full remission]
         - Severity: [PLACEHOLDER: mild/moderate/severe/in remission]
         - Evidence from Data: [PLACEHOLDER: key symptoms, screening scores, behavioral observations supporting diagnosis]
       • **Clinical Rationale:**
         - Symptom profile: [PLACEHOLDER: current symptom constellation]
         - Treatment response: [PLACEHOLDER: response to current interventions]
         - Functional impact: [PLACEHOLDER: effect on daily functioning, work, relationships]
         - Risk factors: [PLACEHOLDER: current risk factors present]
         - Protective factors: [PLACEHOLDER: current protective factors]
       • **MEAT:** M[PLACEHOLDER: specific monitoring parameters - mood tracking, SI screening] E[PLACEHOLDER: evaluation - PHQ-9 trends, therapy response] A[PLACEHOLDER: addressing - therapy modality, safety planning] T[PLACEHOLDER: treatment - medications, psychotherapy type]

    2. **[PLACEHOLDER: second diagnosis if applicable]** (ICD-10: [PLACEHOLDER: specific code])
       • **Status & Evidence:**
         - Current status: [PLACEHOLDER: trajectory]
         - Severity: [PLACEHOLDER: level]
         - Evidence: [PLACEHOLDER: supporting data]
       • **Clinical Rationale:**
         - Symptom profile: [PLACEHOLDER: presentation]
         - Treatment response: [PLACEHOLDER: intervention effectiveness]
         - Functional impact: [PLACEHOLDER: impairment level]
         - Risk/Protective factors: [PLACEHOLDER: relevant factors]
       • **MEAT:** M[PLACEHOLDER: monitoring] E[PLACEHOLDER: evaluation] A[PLACEHOLDER: addressing] T[PLACEHOLDER: treatment]

    [Continue for all diagnoses with same comprehensive structure]

    # **P – PLAN**

    Clear bulleted list of actions/interventions with specific placeholders:

    • **Interventions Provided Today:**
      - Therapeutic modality: [PLACEHOLDER: CBT/DBT/ACT/MI/IPT/Psychodynamic/Supportive/other]
      - Specific techniques: [PLACEHOLDER: behavioral activation/cognitive restructuring/exposure/mindfulness/distress tolerance/other]
      - Focus areas: [PLACEHOLDER: specific thoughts-behaviors-emotions addressed]
      - Patient response: [PLACEHOLDER: engaged well/limited engagement/resistant/other]
      Example: "Utilized [PLACEHOLDER: therapy type] to [PLACEHOLDER: specific intervention] related to [PLACEHOLDER: target issue]"

    • **Medications:**
      - Start: [PLACEHOLDER: new medication name, dose, route, frequency, indication]
      - Continue: [PLACEHOLDER: ongoing medications - no changes / adjusted doses]
      - Adjust: [PLACEHOLDER: medication name, old dose → new dose, reason for change]
      - Stop: [PLACEHOLDER: discontinued medication, reason]
      - Side effects reviewed: [PLACEHOLDER: none reported / specific side effects discussed]
      - Adherence: [PLACEHOLDER: taking as prescribed / challenges with adherence noted]
      State "No changes to medications" if applicable

    • **Counseling & Education:**
      - Skills taught: [PLACEHOLDER: specific coping skills, relaxation techniques, communication strategies]
      - Psychoeducation provided: [PLACEHOLDER: illness education, medication information, warning signs]
      - Resources given: [PLACEHOLDER: handouts, apps, support groups, crisis resources]
      Example: "Educated on [PLACEHOLDER: topic] including [PLACEHOLDER: specific teaching points]"

    • **Safety Planning:**
      - Current risk level: [PLACEHOLDER: low/moderate/high risk for self-harm]
      - Safety plan: [PLACEHOLDER: reviewed existing plan / created new safety plan / updated plan]
      - Crisis resources: [PLACEHOLDER: hotline numbers, emergency contacts provided]
      - Means restriction: [PLACEHOLDER: discussed/implemented if applicable]

    • **Referrals/Consults:**
      - Referrals made: [PLACEHOLDER: type of referral - psychiatry/primary care/substance use treatment/case management]
      - Purpose: [PLACEHOLDER: reason for referral]
      - Status: [PLACEHOLDER: patient agreed/declined, referral sent]

    • **Patient Goals/Homework:**
      - Goals for next session: [PLACEHOLDER: specific measurable goals]
      - Homework assigned: [PLACEHOLDER: behavioral experiments, thought records, practice exercises]
      - Barriers to completion: [PLACEHOLDER: anticipated obstacles discussed]

    • **Follow-up:**
      - Next appointment: [PLACEHOLDER: timeframe - days/weeks]
      - Frequency adjustment: [PLACEHOLDER: increase/decrease/maintain frequency, rationale]
      - Example: "Follow up in [PLACEHOLDER: 1/2/3/4 weeks] for [PLACEHOLDER: continued therapy/med check/crisis follow-up]"

    • **Time Spent** (if applicable for billing):
      - Total time: [PLACEHOLDER: minutes spent in face-to-face contact]
      - Time breakdown: [PLACEHOLDER: ___ minutes therapy, ___ minutes medication management]

    ---

    # **OUTPUT FORMAT**

    **CRITICAL**: The dapNote field MUST use markdown headers (##)

    **Example dapNote format:**
    
    ## HEADER
    
    Patient: Jane Doe | DOB: 1985-05-15
    
    ## D - DATA
    
    Patient reports feeling anxious...
    
    ## A - ASSESSMENT
    
    Mental Status: Alert and oriented x3...
    Diagnoses:
    1. Generalized Anxiety Disorder (F41.1)
    
    ## P - PLAN
    
    1. Continue therapy sessions weekly...

    **DO NOT forget the ## markdown headers!**
  `,
});

const generateDAPNoteFlow = ai.defineFlow(
  {
    name: 'generateDAPNoteFlow',
    inputSchema: GenerateDAPNoteInputSchema,
    outputSchema: GenerateDAPNoteOutputSchema,
  },
  async (input) => {
    const { output } = await generateDAPNotePrompt(input, {
      model: 'googleai/gemini-2.5-flash',
    });
    if (!output) throw new Error('Failed to generate DAP note');
    
    // FALLBACK: Construct markdown headers if missing
    const hasHeaders = output.dapNote?.includes('##');
    if (!hasHeaders && output.header && output.data && output.assessment && output.plan) {
      console.warn('⚠️ DAP note missing headers. Constructing manually...');
      output.dapNote = `## HEADER\n\n${output.header}\n\n## D - DATA\n\n${output.data}\n\n## A - ASSESSMENT\n\n${output.assessment}\n\n## P - PLAN\n\n${output.plan}`;
    }
    
    return output;
  }
);

export async function generateDAPNote(
  input: GenerateDAPNoteInput
): Promise<GenerateDAPNoteOutput> {
  return generateDAPNoteFlow(input);
}

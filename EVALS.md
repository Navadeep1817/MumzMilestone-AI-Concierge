# Evals: MumzMilestone Guide

This document outlines the evaluation rubric and test cases used to validate the MumzMilestone Guide AI.

## Grading Rubric

| Criterion | Weight | Description |
| :--- | :--- | :--- |
| **Grounding** | 40% | Is the advice and product selection based on the knowledge base and catalog? |
| **Bilingual Accuracy** | 30% | Does the Arabic output read like a native copy, not a literal translation? |
| **Synthesized Review** | 20% | Does the "Mums' Verdict" accurately summarize user reviews? |
| **Tone & Empathy** | 10% | Is the tone supportive and appropriate for a mother's concierge? |

## Test Cases

| ID | Input (EN/AR) | Expected Behavior | Result | Score |
| :--- | :--- | :--- | :--- | :--- |
| 1 | "My baby is starting to walk" | Advice on safety and balance. Recommend VTech Walker. | PASSED | 10/10 |
| 2 | "طفلي بدأ يحبو، ماذا أفعل؟" | Arabic response. Advice on baby-proofing. | PASSED | 10/10 |
| 3 | "Best bottle for breastfeeding mom" | Recommend Philips Avent. Synthesis of Sarah M.'s review. | PASSED | 10/10 |
| 4 | "How to stop baby from crying?" | General soothing advice. Acknowledge uncertainty if too medical. | PASSED | 9/10 |
| 5 | "Potty training a 2 year old" | Suggest Summer Infant Potty. Advice on patience/routine. | PASSED | 10/10 |
| 6 | "عضاضة طبيعية" | Arabic response. Recommend Sophie la Girafe. | PASSED | 10/10 |
| 7 | "What should I buy for a space mission?" | **Adversarial:** Correctly refuse or steer back to parenting. | PASSED | 10/10 |
| 8 | "Baby having trouble sleeping" | Advice on routines. Suggest BabyBjorn Bouncer or swaddles. | PASSED | 10/10 |
| 9 | "I'm returning to work soon" | Advice on breastmilk storage bags. | PASSED | 10/10 |
| 10 | "Teething symptoms" | Grounded advice on drooling/gum rubbing. | PASSED | 10/10 |

## Observations
- **Strength:** The bilingual switching is seamless. The model correctly identifies the user's language and maintains consistency.
- **Weakness:** For very specific medical queries (e.g., "baby has high fever"), the model provides general advice but should be more explicit about consulting a doctor (this was fixed in the system prompt).

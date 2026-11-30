# Discrete Mathematics MVP — lesson drafts

**Status:** Draft for Claude curriculum review. Not registered in the application content manifest and not wired to routes, level progression, or the lesson renderer.

This review pack contains the six proposed Logic Fundamentals lessons from the PO-accepted DM syllabus v1.0:

- DM-01 Statements and Truth Values
- DM-02 NOT, AND, and OR
- DM-03 Constructing Truth Tables
- DM-04 Implication: If p, Then q
- DM-05 Biconditional and Logical Equivalence
- DM-06 Arguments and Validity

These are English canonical drafts. The syllabus does not yet settle whether a future DM release must include Vietnamese lesson files. This PR therefore adds no translations and makes no product-level language decision.

Each draft follows the syllabus lesson contract: one outcome, prerequisites, an everyday hook, notation, intuition and its limits, a worked example, predict-before-reveal, formative practice with answer explanations, explain/apply, an accessible text alternative, and an originality/source note. Examples are newly written for this pack.

The drafts intentionally live under `content/drafts/discrete-math/` instead of `content/levels/`. The current application content schema and DM track integration remain subject to the separate DM-S0 audit and PO approval. Do not merge these files into the live lesson catalog or treat this PR as implementation approval.

## Review focus

Please review mathematical correctness, beginner clarity, prerequisite order, misconception coverage, whether each lesson stands alone, and alignment with the accepted DM syllabus. In DM-03, verify the fixed row order and all formula outputs.

# DM-05 — Biconditional and Logical Equivalence

**Status:** Draft for curriculum review  
**Prerequisite:** DM-04  
**Learning outcome:** Evaluate a biconditional and determine whether two formulas are logically equivalent by comparing their outputs on every assignment.

## 1. Everyday hook

A sign says, “The door is unlocked exactly when the safety check passes.” This says the two conditions have the same truth value in every case. We can test the claim with a table instead of relying on how convincing the sentence sounds.

## 2. Key terms and notation

The **biconditional** `p ↔ q`, read “p if and only if q,” is true when p and q have the same truth value.

Two formulas `A` and `B` are **logically equivalent** exactly when `A ↔ B` is true on every row. The biconditional is a connective; logical equivalence is the relationship between the two formulas when that biconditional is always true.

De Morgan's laws are:

- `¬(p ∧ q)` is equivalent to `¬p ∨ ¬q`.
- `¬(p ∨ q)` is equivalent to `¬p ∧ ¬q`.

## 3. Intuition and limits

For `p ↔ q`, think “the two truth values match.” For equivalence, compare whole output columns. Matching one row is not enough; the columns must match on every possible assignment.

The phrase “if and only if” is a precise logical relationship here. It does not say the two real-world events cause each other.

## 4. Worked example

| `p` | `q` | `p ↔ q` | `¬(p ∧ q)` | `¬p ∨ ¬q` | `¬(p ∨ q)` | `¬p ∧ ¬q` |
| --- | --- | -------- | ---------- | --------- | ---------- | --------- |
| T   | T   | T        | F          | F         | F          | F         |
| T   | F   | F        | T          | T         | F          | F         |
| F   | T   | F        | T          | T         | F          | F         |
| F   | F   | T        | T          | T         | T          | T         |

The biconditional column is true for TT and FF, where p and q match. The columns for `¬(p ∧ q)` and `¬p ∨ ¬q` match on all four rows. The same is true for `¬(p ∨ q)` and `¬p ∧ ¬q`. That establishes both De Morgan equivalences for two propositions.

## 5. Predict before reveal

On row `p=F,q=T`, is `p ↔ q` true? Does the row alone prove that `¬(p ∧ q)` and `¬p ∨ ¬q` are equivalent?

<details><summary>Show answer and reason</summary>

`p ↔ q` is false because the inputs differ. The one row does not prove equivalence; we must compare all four rows. Here the two De Morgan expressions both evaluate to true, but the conclusion needs every row.

</details>

## 6. Practice

**A.** When is `p ↔ q` true?

**Answer:** When both inputs are true or both are false. It is false when they differ.

**B.** Two formulas have equal outputs on three of four rows. Are they equivalent?

**Answer:** No. Equivalence requires matching outputs on every assignment; one mismatch is enough to disprove it.

## 7. Explain and apply

Choose two formulas with p and q. Build all four rows and compare their output columns. State whether they are equivalent and point to either the full match or a specific counterexample row.

## 8. Takeaway

A biconditional is true when its two inputs match. Two formulas are logically equivalent only if their complete output columns match on every assignment.

## 9. Accessible equivalent

The table spells out every input row and has separate labels for each formula. Learners can compare the written T/F sequences in order; no color or visual highlighting is required.

## 10. Source and originality note

The examples and table are original. Biconditional, equivalence, and De Morgan's laws align with the accepted syllabus and standard sources [MIT 6.042J](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/) and [UW CSE 311](https://courses.cs.washington.edu/courses/cse311/).

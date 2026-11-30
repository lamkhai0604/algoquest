# DM-06 — Arguments and Validity

**Status:** Draft for curriculum review  
**Prerequisite:** DM-05  
**Learning outcome:** Test a finite propositional argument for validity by searching for a row where all premises are true and the conclusion is false.

## 1. Everyday hook

A policy explanation may give two reasons and a conclusion: “If the badge is active, the door opens. The badge is active. Therefore, the door opens.” To check the reasoning, we look for an input case where both reasons hold but the conclusion fails.

## 2. Key terms and notation

An **argument** has one or more **premises** (claims offered as support) and a **conclusion** (the claim being supported).

An argument is **valid** when there is no truth assignment that makes every premise true and the conclusion false. Such a row, if one exists, is a **counterexample** to validity.

Validity concerns the relationship between premises and conclusion. It does not say that the premises are actually true in the world.

## 3. Intuition and limits

Think of validity as a promise about all possible rows: whenever all premises are true, the conclusion must also be true. Search for a row that breaks that promise. If you find one, the argument is invalid. If you have checked every row and found none, it is valid.

A valid argument can start with false premises. Also, if its premises can never all be true together, there is no counterexample row; the argument is still valid. This is called **vacuous validity**. With zero premises, validity means the conclusion itself is true on every row (a tautology).

## 4. Worked example

Let `p` = “the badge is active” and `q` = “the door opens.”

**Modus ponens:**

- Premise 1: `p → q`
- Premise 2: `p`
- Conclusion: `q`

The only row where both premises are true has p=T and q=T, so the conclusion is true. There is no counterexample row; the argument is valid.

**Affirming the consequent:**

- Premise 1: `p → q`
- Premise 2: `q`
- Conclusion: `p`

On row p=F, q=T, both premises are true but the conclusion is false. This is a counterexample, so the argument is invalid. Observing that the door opened does not prove the badge was active; the door could have opened for another reason, and the table models exactly that case (`p = F, q = T`).

## 5. Predict before reveal

The premises are `p` and `¬p`, and the conclusion is `q`. Can any row make both premises true?

<details><summary>Show answer and reason</summary>

No. If p is true, ¬p is false; if p is false, ¬p is true. Since no row makes every premise true, there is no counterexample row, so the argument is vacuously valid under the truth-table definition.

</details>

## 6. Practice

**A.** An argument is invalid when:

- A. At least one premise is false.
- B. There is a row with all premises true and the conclusion false.
- C. The conclusion is false on at least one row.

**Answer:** B. Validity is about whether the premises can all hold while the conclusion fails.

**B.** “If p then q; q; therefore p.” Is this valid?

**Answer:** No. Set p=F and q=T. The conditional is true, q is true, and p is false. This is a counterexample.

## 7. Explain and apply

Invent a short argument with two propositions. Write its premises and conclusion, then either show a counterexample row or explain why none exists. Say whether you are judging validity or whether the claims are factually true.

## 8. Takeaway

An argument is valid when no row makes all its premises true and its conclusion false. One counterexample proves invalidity; checking all rows with no counterexample establishes validity.

## 9. Accessible equivalent

Read each row using named columns: “premise one, premise two, conclusion.” Mark a counterexample only when every premise says T and the conclusion says F. This verbal rule works without color or visual cues.

## 10. Source and originality note

The badge examples and argument wording are original. Validity, counterexamples, and vacuous validity follow the accepted syllabus and standard introductory discrete mathematics references [MIT 6.042J](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/) and [UW CSE 311](https://courses.cs.washington.edu/courses/cse311/).

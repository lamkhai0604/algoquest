# DM-04 — Implication: If p, Then q

**Status:** Draft for curriculum review  
**Prerequisite:** DM-03  
**Learning outcome:** Evaluate a material implication and identify its single false assignment.

## 1. Everyday hook

A course policy might state: “If a student submits the project, then the student receives a confirmation.” We can represent the claims as `p` = “the project is submitted” and `q` = “a confirmation is received.” Logic asks whether the conditional statement `p → q` is true for each truth assignment.

## 2. Key terms and notation

`p → q` is read “if p, then q.” It is **false only when p is true and q is false**.

| `p` | `q` | `p → q` |
| --- | --- | ------- |
| T   | T   | T       |
| T   | F   | F       |
| F   | T   | T       |
| F   | F   | T       |

The row `p=T,q=F` is the counterexample to the conditional: its stated condition happened, but its stated result did not.

## 3. Intuition and limits

Treat the conditional as a truth-functional rule: it rules out one combination, where p happens but q does not. If p is false, the conditional is true in propositional logic because this assignment does not violate the rule “whenever p, q.”

This formal meaning is narrower than everyday speech. In conversation, “if p then q” may suggest a promise, cause, time order, or a missing condition. The symbol `→` alone does not express those meanings. It also does not make the converse `q → p` true.

## 4. Worked example

Let `p` mean “the student submits the project” and `q` mean “the student gets a confirmation.”

- If the project is submitted and confirmation arrives, `T → T=T`.
- If it is submitted but no confirmation arrives, `T → F=F`.
- If it is not submitted, both `F → T` and `F → F` are true under the material-implication truth table. Neither assignment has p true and q false.

## 5. Predict before reveal

If `p=F` and `q=F`, what is `p → q`?

<details><summary>Show answer and reason</summary>

It is T. The only false row is `p=T,q=F`; here the condition p did not happen.

</details>

## 6. Practice

**A.** Which assignment makes `p → q` false?

- A. p=T, q=T
- B. p=T, q=F
- C. p=F, q=T

**Answer:** B. A true condition followed by a false result violates the conditional.

**B.** If `p → q` is true and `q` is true, must `p` be true?

**Answer:** No. For example, p may be false and q true. Assuming p from q is the converse error, which DM-06 will revisit.

## 7. Explain and apply

Write one example of a conditional rule. Name p and q, list its four truth assignments, and explain why exactly one assignment violates the formal rule. Then say whether your real-world sentence also suggests a promise or cause beyond the formal symbol.

## 8. Takeaway

Material implication is false only when the antecedent is true and the consequent is false. The symbol does not by itself express cause, a promise, or the converse.

## 9. Accessible equivalent

Read each row aloud: “If p is true and q is false, the conditional is false; for the other three input pairs, it is true.” The explanation names the exact input pair, not only a color.

## 10. Source and originality note

Examples are original. The truth condition and the distinction between implication and causal language align with [MIT 6.042J](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/) and [UW CSE 311](https://courses.cs.washington.edu/courses/cse311/).

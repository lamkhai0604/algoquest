# DM-02 — NOT, AND, and OR

**Status:** Draft for curriculum review  
**Prerequisite:** DM-01  
**Learning outcome:** Given truth values for propositions `p` and `q`, evaluate NOT, AND, and inclusive OR.

## 1. Everyday hook

A campus account may be active when a student is enrolled **and** has completed orientation. A study room may be available if it is empty **or** the reservation has ended. These words combine claims, so we need a consistent way to evaluate them.

## 2. Key terms and notation

- **NOT `p`**, written `¬p`, reverses the truth value of `p`.
- **`p` AND `q`**, written `p ∧ q`, is true only when both propositions are true.
- **`p` OR `q`**, written `p ∨ q`, is **inclusive OR**: it is true when at least one proposition is true, including when both are true.

When a formula combines these operators, apply `¬` first; use parentheses to make the grouping of `∧` and `∨` clear.

| `p` | `q` | `¬p` | `p ∧ q` | `p ∨ q` |
| --- | --- | ---- | ------- | ------- |
| T   | T   | F    | T       | T       |
| T   | F   | F    | F       | T       |
| F   | T   | T    | F       | T       |
| F   | F   | T    | F       | F       |

## 3. Intuition and limits

AND behaves like a checklist where every required item must be checked. Inclusive OR behaves like “one or more choices are allowed.” Everyday speakers sometimes use “or” to mean exactly one choice, but `∨` here includes the both-true case.

These symbols describe truth values. They do not explain causes, intentions, or what a policy ought to say. If a real rule means exactly one condition, the rule needs an extra explanation; do not silently change inclusive OR into exclusive OR.

## 4. Worked example

Let `p` mean “the student is enrolled” and `q` mean “orientation is complete.” The account rule is `p ∧ q`.

- If `p=T` and `q=T`, then `p ∧ q=T`: both requirements hold.
- If `p=T` and `q=F`, then `p ∧ q=F`: orientation is missing.
- If `p=F` and `q=T`, then `p ∧ q=F`: enrollment is missing.
- If `p=F` and `q=F`, then `p ∧ q=F`: both requirements are missing.

For an “empty OR reservation ended” rule, `p ∨ q` is true if the room is empty, if the reservation ended, or if both are true.

## 5. Predict before reveal

Suppose `p=F` and `q=T`. What are `¬p`, `p ∧ q`, and `p ∨ q`?

<details><summary>Show answer and reason</summary>

`¬p=T`, `p ∧ q=F`, and `p ∨ q=T`. NOT flips `p`; AND needs both inputs true; inclusive OR needs at least one input true.

</details>

## 6. Practice

**A.** If `p=T` and `q=T`, what is `p ∨ q`?

**Answer:** T. Inclusive OR remains true when both propositions are true.

**B.** A rule says `p ∧ q`. If only `p` is true, is the rule true?

**Answer:** No. AND requires both inputs to be true. A common mistake is to treat it as “at least one,” which describes OR.

## 7. Explain and apply

Write a two-condition rule for a library service. Translate it with `∧` or `∨`, then give one assignment that makes it true and one that makes it false. Say whether your OR means inclusive OR.

## 8. Takeaway

NOT flips a truth value. AND requires both propositions. Inclusive OR requires at least one and includes the case where both are true.

## 9. Accessible equivalent

Read the symbols aloud as “not p,” “p and q,” and “p or q, including both.” The table lists every input pair, so no color is needed to distinguish true and false.

## 10. Source and originality note

The policy examples and prose are original. Operator meanings follow the accepted DM syllabus and standard propositional logic references: [MIT 6.042J](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/) and [UW CSE 311](https://courses.cs.washington.edu/courses/cse311/).

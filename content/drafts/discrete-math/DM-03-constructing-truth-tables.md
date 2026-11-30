# DM-03 — Constructing Truth Tables

**Status:** Draft for curriculum review  
**Prerequisite:** DM-02  
**Learning outcome:** For one to three distinct proposition variables, list every truth assignment exactly once and evaluate a formula column by column.

## 1. Everyday hook

Before deciding whether an access rule works, we can inspect every possible combination of its inputs. With two yes/no conditions there are four combinations. With three there are eight. A truth table is a complete checklist of those combinations.

## 2. Key terms and notation

A **truth assignment** gives each proposition variable a truth value. A **truth table** lists every assignment and the result of a formula for each row.

For `n` distinct variables there are `2^n` assignments: each variable has two choices, T or F. Therefore one variable gives 2 rows, two variables give 4, and three variables give 8.

This course uses variable order `p, q, r` and row order descending binary order with T treated as 1:

- For `p,q`: TT, TF, FT, FF.
- For `p,q,r`: TTT, TTF, TFT, TFF, FTT, FTF, FFT, FFF.

Use the same order in the prompt, hint, table, and answer.

## 3. Intuition and limits

Imagine a small switch panel. Each switch is either on (T) or off (F). The table makes sure we inspect every combination exactly once. This guarantees completeness for the listed variables.

A truth table does not decide whether the variables accurately describe a real situation. It evaluates the formula under the assignments shown. It also is not a general theorem prover or a program execution environment.

## 4. Worked example

Evaluate `(p ∧ q) ∨ r` using the fixed order.

| `p` | `q` | `r` | `p ∧ q` | `(p ∧ q) ∨ r` |
| --- | --- | --- | ------- | ------------- |
| T   | T   | T   | T       | T             |
| T   | T   | F   | T       | T             |
| T   | F   | T   | F       | T             |
| T   | F   | F   | F       | F             |
| F   | T   | T   | F       | T             |
| F   | T   | F   | F       | F             |
| F   | F   | T   | F       | T             |
| F   | F   | F   | F       | F             |

Calculate in small steps: first find `p ∧ q`; then OR that result with `r`. For example, on row `T,F,T`, `p ∧ q=F`, and `F ∨ T=T`.

## 5. Predict before reveal

In the fixed two-variable row order, which assignment is the third row? How many rows must a complete table with three distinct variables have?

<details><summary>Show answer and reason</summary>

The third two-variable row is `F,T` (`p=F,q=T`). A three-variable table has `2^3=8` rows. Each variable doubles the number of combinations.

</details>

## 6. Practice

**A.** A table for `p,q` lists TT, TF, FF. What is missing?

**Answer:** FT. The list must contain all four assignments exactly once.

**B.** Evaluate `p ∧ q` on row `T,F`.

**Answer:** F. AND is true only if both inputs are true. The row order does not change the connective's rule.

## 7. Explain and apply

Create the four-row table for `¬p ∨ q`. Keep the required row order. Add a column for `¬p` before evaluating OR, then explain one row where the final result is false.

## 8. Takeaway

A complete table for `n` variables has `2^n` rows. Fix variable and row order first, then evaluate each formula using intermediate columns.

## 9. Accessible equivalent

The row order is written explicitly as text, and each column has a proposition label. A learner can read the table row by row without relying on color or visual position alone.

## 10. Source and originality note

The table and examples are original. The assignment-counting idea and truth-table method align with [MIT 6.042J](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/) and [UW CSE 311](https://courses.cs.washington.edu/courses/cse311/).

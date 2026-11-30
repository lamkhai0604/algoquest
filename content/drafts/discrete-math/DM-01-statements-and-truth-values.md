# DM-01 — Statements and Truth Values

**Status:** Draft for curriculum review  
**Prerequisite:** None  
**Learning outcome:** Given ordinary sentences and a stated interpretation, identify which are propositions and state the truth value of each proposition.

## 1. Everyday hook

A classroom access rule may say: “The lab is open today.” A student may ask, “Is the lab open today?” A staff member may say, “Please close the door.” These sentences do different jobs. Logic begins by sorting them before deciding whether a sentence is true or false.

## 2. Key terms and notation

A **proposition** is a declarative statement that has one definite truth value, true or false, under the interpretation being used. The value does not have to be known: “There are infinitely many twin primes” is a proposition even if nobody knows whether it is true, while “This sentence is false” has no definite truth value.

We use a lowercase letter such as `p` as a short name for a proposition. For example:

- `p`: “The lab is open today.”
- Truth value of `p`: true or false, once “today” and the lab schedule are known.

A question and a command are not propositions because they do not assert something that can be true or false.

## 3. Intuition and its limit

Think of a proposition as a claim that can receive a true/false answer. This is a useful first check, but the answer can depend on context. “It is raining” needs a place and time. A mathematical statement can also depend on an interpretation.

An **open sentence** such as `x > 5` has an unassigned variable. By itself, it does not tell us whether it is true or false. If we assign `x = 8`, it becomes true; if we assign `x = 3`, it becomes false. A later lesson on quantifiers can make statements about all or some values of `x`; we are not using quantifiers yet.

## 4. Worked example

Classify each sentence.

1. “12 is even.” It is a proposition. Its truth value is true.
2. “Close the window.” It is a command, so it is not a proposition.
3. “Is the window closed?” It is a question, so it is not a proposition.
4. “n is even.” With no value or interpretation for `n`, this is an open sentence, not a proposition yet.
5. “The bus arrives before 9:00 a.m.” It is a proposition if the date and bus schedule are specified; then it is true or false for that case.

## 5. Predict before reveal

**Question:** Is “The number in the box is greater than 10” a proposition before we know which number is in the box?

<details><summary>Show answer and reason</summary>

Not yet. The sentence is an open claim whose truth depends on the number in the box. If the number is 14, the claim is true; if it is 6, it is false.

</details>

## 6. Practice

**A.** Which is a proposition?

- A. “Please turn on the light.”
- B. “The light is on.”
- C. “Is the light on?”

**Answer:** B. It makes a claim that can be true or false. A is a command; C is a question.

**B.** “The door is locked” is false under the stated observation. Is it still a proposition?

**Answer:** Yes. A proposition can be false. Being a proposition means it has a truth value, not that the value is true.

## 7. Explain and apply

Choose a sentence about a familiar place. State the context needed to judge it, then explain whether it is a proposition. If it is one, give its truth value under that context.

## 8. Takeaway

A proposition is a claim with a definite truth value under a stated interpretation. Questions, commands, and unassigned open sentences are not propositions as written.

## 9. Accessible equivalent

In plain words: “Can I check this sentence as true or false once I know what it refers to?” A yes answer suggests it is a proposition. Context such as a date, place, or assigned variable may be needed.

## 10. Source and originality note

The examples and wording in this draft are original. Definitions and scope are aligned with the accepted DM syllabus and introductory propositional-logic treatment in [MIT 6.042J](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/) and [UW CSE 311](https://courses.cs.washington.edu/courses/cse311/).

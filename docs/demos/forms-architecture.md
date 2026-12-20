# Typed reactive forms architecture

## Overview

This demo uses Angular ReactiveFormsModule and FormBuilder.nonNullable to edit a small profile model with synchronous validators. It presents form state in the UI and exposes a typed getRawValue result as a submitted command-shaped object.

## Problem

Forms combine user-controlled strings, validation state, presentation messages, and application commands. If those concerns are mixed together, invalid data can cross the submit boundary and form control details can leak into domain code. The problem is especially visible as forms grow beyond a few fields.

Here the concrete problem is validating name and email, preserving a constrained seniority union, and refusing to publish a command until all controls are valid.

## Approach

[App](../../apps/forms-architecture-demo/src/app/app.ts) creates a non-nullable group with name, email, and seniority controls. Name has required and minLength(3) validators; email has required and email validators; seniority is a typed control constrained to mid, senior, or staff. The form starts with valid example data.

The [template](../../apps/forms-architecture-demo/src/app/app.html) binds the group with formGroup and the controls with formControlName. submit marks every control touched, returns early for invalid state, and stores form.getRawValue() as a ProfileCommand signal. errorFor centralizes the small set of messages and hides them until a control is touched. CommonModule supplies the json pipe for the submitted preview.

## Trade-offs

- Non-nullable typed controls reduce null checks and make getRawValue align with the command type, but they do not validate business rules or server constraints.
- Reactive forms provide explicit control state and are suitable for cross-field validation and dynamic forms, at the cost of more ceremony than a small template-driven form.
- The submit boundary is clear, but this demo maps getRawValue directly to ProfileCommand. A larger application may need an explicit mapper to trim, normalize, transform, or remove presentation-only fields.
- errorFor is local to the component and covers only the validators used here. A reusable validation-message service or field component would help at scale, but would add abstraction for a three-field example.
- There is no async validation, server error mapping, disabled-control example, or submit-in-flight state. Those are important edge cases for production forms.

## Key Takeaways

- Typed forms improve the shape of the UI-to-command boundary, not the completeness of validation.
- Marking controls touched on submit gives predictable feedback without showing initial errors.
- Keep domain mapping explicit when normalization or server contracts differ from form values.
- Choose reactive forms when control state and validation orchestration are part of the problem.

## Interview Discussion

1. **Why use nonNullable?**
   It keeps the controls and their raw values non-null by construction, matching the required ProfileCommand fields more closely.

2. **Why call markAllAsTouched before checking validity?**
   It exposes all relevant validation messages after an attempted submit instead of forcing the user to visit each field.

3. **Is getRawValue a complete domain mapping layer?**
   No. It is enough for this matching shape, but production code may need normalization, transformations, and server-error handling.

4. **How would you add a cross-field rule?**
   Put a group-level validator on the FormGroup, then expose a message at the appropriate field or form summary without duplicating the rule in the template.

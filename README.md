# servicenowsandbox

Consolidate multiple ServiceNow Business Rules into:

1. one Business Rule script entry point
2. one Script Include that contains all logic

## Added files

- `business-rules/unified_incident_business_rule.js`
- `script-includes/IncidentBusinessRuleService.js`

## How to use

1. Create a single Business Rule on your table (example: `incident`) and paste:

```javascript
(function executeRule(current, previous /* null when async */) {
    new IncidentBusinessRuleService(current, previous).process();
})(current, previous);
```

2. Create a Script Include named `IncidentBusinessRuleService` and paste code from:
   `script-includes/IncidentBusinessRuleService.js`

3. Move each old business rule's logic into a separate method in `IncidentBusinessRuleService`.
   - Example mapping:
     - BR 1: set defaults -> `setDefaultValues`
     - BR 2: priority calc -> `applyPriorityRules`
     - BR 3: assignment logic -> `syncAssignmentGroup`
     - BR 4: state validation -> `preventInvalidStateTransition`

4. Call each method from `process()` in the desired order.

## Notes

- Keep `current` updates inside Script Include methods.
- Use `setAbortAction(true)` plus `gs.addErrorMessage()` for validation failures.
- Replace placeholder values like assignment group sys_id with real values.
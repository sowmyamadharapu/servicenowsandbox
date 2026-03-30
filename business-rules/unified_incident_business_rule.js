(function executeRule(current, previous /* null when async */) {
    // Single entry point for all Incident business-rule logic.
    new IncidentBusinessRuleService(current, previous).process();
})(current, previous);

var IncidentBusinessRuleService = Class.create();
IncidentBusinessRuleService.prototype = {
    initialize: function (current, previous) {
        this.current = current;
        this.previous = previous;
    },

    process: function () {
        if (!this.current) {
            return;
        }

        // Consolidated place to call previously separate business-rule logic.
        this.setDefaultValues();
        this.applyPriorityRules();
        this.syncAssignmentGroup();
        this.preventInvalidStateTransition();
    },

    setDefaultValues: function () {
        // Example: set a short description when empty.
        if (this.current.short_description.nil()) {
            this.current.short_description = "Auto-generated incident";
        }
    },

    applyPriorityRules: function () {
        // Example: derive priority from impact and urgency.
        if (this.current.impact == "1" && this.current.urgency == "1") {
            this.current.priority = "1";
        } else if (this.current.impact == "1" || this.current.urgency == "1") {
            this.current.priority = "2";
        }
    },

    syncAssignmentGroup: function () {
        // Example: assign Network group for network category incidents.
        if (this.current.category == "network") {
            // Replace with your sys_id.
            this.current.assignment_group = "PUT_ASSIGNMENT_GROUP_SYS_ID_HERE";
        }
    },

    preventInvalidStateTransition: function () {
        // Example: block direct transition to Closed from New.
        if (this.previous && this.previous.state == "1" && this.current.state == "7") {
            gs.addErrorMessage("You cannot move directly from New to Closed.");
            this.current.setAbortAction(true);
        }
    },

    type: "IncidentBusinessRuleService"
};

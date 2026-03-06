runScript();

function runScript() {
    // --- 1. Get User Data from Request > Requested For ---
    var reqName = "";
    var reqEmail = "";
    var requestedFor = current.request && current.request.requested_for;

    if (requestedFor) {
        var userRecord = requestedFor.getRefRecord();

        // Check if we found a valid user to prevent errors
        if (userRecord.isValidRecord()) {
            reqName = userRecord.getValue("name");
            reqEmail = userRecord.getValue("email");
        } else {
            gs.warn('Workflow Script Warning: No valid "Requested For" user found for ' + current.number);
        }
    } else {
        gs.warn('Workflow Script Warning: Request/Requested For is missing for ' + current.number);
    }

    // --- 2. Dynamically Loop Through All Variables ---
    for (var key in current.variables) {
        // Convert the key to a standard JavaScript string to ensure string methods work
        var varName = String(key);

        // --- 3. Check Prefixes and Assign Values ---
        // indexOf('...') === 0 is broadly compatible in ServiceNow server-side scripts
        if (varName.indexOf("Service_Now_ticket_") === 0) {
            current.variables[varName] = current.number;
        } else if (varName.indexOf("requester_name_") === 0) {
            current.variables[varName] = reqName;
        } else if (varName.indexOf("User_EmailAddress_") === 0) {
            current.variables[varName] = reqEmail;
        }
    }

    // Log success
    gs.info("Workflow Script: Dynamically populated variables for " + current.number);
}

var notes = '';

try {
    var task = new GlideRecord('sc_task');
    if (!task.get(taskid)) {
        gs.error('Error triggering GitLab CI/CD pipeline: sc_task not found for sys_id ' + taskid);
        return notes;
    }

    var item = (task.getValue('cat_item') || '').trim();
    var number = (task.getValue('number') || '').replace(/(\r\n|\n|\r)/g, '').trim();

    if (!item || !number) {
        gs.error('Error triggering GitLab CI/CD pipeline: missing catalog item or task number for task ' + taskid);
        return notes;
    }

    var config = gitlabConfig[item];
    if (!config || !config.name || !config.endpoint || !config.phase) {
        gs.error('Error triggering GitLab CI/CD pipeline: missing config for catalog item ' + item);
        return notes;
    }

    var request = new sn_ws.RESTMessageV2('GitLab Execute', config.name);
    request.setStringParameterNoEscape('URL', config.endpoint);
    request.setHttpMethod('POST');
    request.setMIDServer(gs.getProperty('gitlab.api.call.midserver'));
    request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    request.setStringParameterNoEscape('TASK_NUMBER', number);
    request.setStringParameterNoEscape('PHASE', config.phase);

    var response = request.execute();
    var responseBody = response.getBody();
    var httpStatus = response.getStatusCode();

    if (httpStatus === 201) {
        var res = {};
        try {
            res = JSON.parse(responseBody);
        } catch (parseEx) {
            gs.error('Error parsing GitLab response for task ' + number + ': ' + parseEx.message);
        }

        if (res.web_url) {
            notes = "Link to the GitLab pipeline: [code]<a href='" + res.web_url + "' target='_blank'>" + res.web_url + "</a>[/code]\n" +
                JSON.stringify(res, null, '\t');
        } else {
            notes = 'GitLab pipeline request returned 201 but web_url was not present in the response body.';
        }

        task.work_notes = notes;
        task.update();
    } else {
        gs.error('Error triggering GitLab CI/CD pipeline. Status: ' + httpStatus + ', task: ' + number);

        var egrp = gs.getProperty('errorhandling.group.servicenow');
        var inc = new GlideRecord('incident');
        inc.initialize();
        inc.short_description = 'The integration has failed with status code ' + httpStatus;
        inc.description = 'The integration failed with status code ' + httpStatus + ' for task ' + number + '\n' + responseBody;
        inc.caller_id = '6816f79cc0a8016401c5a33be04be441'; // sys admin
        inc.assignment_group = egrp; // IT APP Servicenow

        var incSysId = inc.insert();
        if (incSysId) {
            var incident = new GlideRecord('incident');
            if (incident.get(incSysId)) {
                var baseUri = gs.getProperty('glide.servlet.uri') || '';
                if (baseUri && baseUri.charAt(baseUri.length - 1) !== '/') {
                    baseUri += '/';
                }
                var url = '[code]<a href="' + baseUri + 'incident.do?sys_id=' + incSysId + '" target="_blank">' + incident.number + '</a>[/code]';
                notes = 'The integration failed with status code ' + httpStatus + '. ' + url + ' has been created for further investigation.';
                task.work_notes = notes;
                task.update();
            }
        }
    }
} catch (ex) {
    gs.error('Error triggering GitLab CI/CD pipeline: ' + ex.message);
}

return notes;

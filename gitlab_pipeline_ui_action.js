(function executeRule(current, previous /* null when async */) {
    try {
        var endpoint = gs.getProperty('gitlab.api.call');
        var request = new sn_ws.RESTMessageV2('GitLab Execute', 'Trigger CI/CD Pipeline');

        request.setStringParameterNoEscape('URL', endpoint);
        request.setHttpMethod('POST');
        request.setMIDServer(gs.getProperty('gitlab.api.call.midserver'));
        request.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
        request.setStringParameterNoEscape('TASK_NUMBER', current.number);
        request.setStringParameterNoEscape('PHASE', 'ASSESS');

        var response = request.execute();
        var responseBody = response.getBody();
        var httpStatus = response.getStatusCode();

        if (httpStatus === 201) {
            var res = {};
            try {
                res = JSON.parse(responseBody);
            } catch (parseError) {
                gs.error('GitLab pipeline response JSON parsing failed: ' + parseError.message);
            }

            var formattedUrl = 'Pipeline URL was not returned by GitLab.';
            if (res.web_url) {
                formattedUrl = '[code]<a href="' + res.web_url + '" target="_blank">' + res.web_url + '</a>[/code]';
            }

            current.work_notes = 'Link to the GitLab pipeline: ' + formattedUrl + '\n' + JSON.stringify(res, null, '\t');
        } else {
            var inc = new GlideRecord('incident');
            inc.initialize();
            inc.short_description = 'The integration has failed with status code ' + httpStatus;
            inc.description = 'The integration failed with status code ' + httpStatus + ' for task ' + current.number + '\n' + responseBody;
            inc.caller = '6816f79cc0a8016401c5a33be04be441'; // sys admin
            inc.assignment_group = '82daf98a1b7abb4449e6feeccd4bcb22';

            var incSysId = inc.insert();

            var incident = new GlideRecord('incident');
            incident.get(incSysId);
            var url = '[code]<a href="' + gs.getProperty('glide.servlet.uri') + 'incident.do?sys_id=' + incSysId + '" target="_blank">' + incident.number + '</a>[/code]';
            current.work_notes = 'The integration has failed with status code ' + httpStatus + '. ' + url + ' is created to investigate further.';
        }

        current.update();
        action.setRedirectURL(current);
    } catch (ex) {
        gs.error('GitLab pipeline trigger failed: ' + ex.message);
        current.work_notes = 'GitLab pipeline trigger failed unexpectedly. Check system logs for details.';
        current.update();
    }
})(current, previous);

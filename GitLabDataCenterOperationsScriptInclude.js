var GitLabDataCenterOperations = Class.create();
GitLabDataCenterOperations.prototype = {
    initialize: function() {
        this._endpointProperty = "gitlab.api.call.dcoperations";
        this._midServerProperty = "gitlab.api.call.midserver";
        this._restMessageName = "GitLab Execute";
        this._restMessageMethod = "Data Center Infrastructure Operations";
        this._defaultCallerId = "6816f79cc0a8016401c5a33be04be441";
        this._assignmentGroupId = "82daf98a1b7abb4449e6feeccd4bcb22";
    },

    execute: function(current, action) {
        var result = {
            status: "unknown"
        };

        try {
            if (!current) {
                throw new Error("Current record is required.");
            }

            var operType = this._getOperType(current);
            var response = this._executeGitLabCall(current.number + "", operType);
            var responseBody = response.getBody() || "";
            var httpStatus = response.getStatusCode();

            if (httpStatus === 201) {
                result = this._handleSuccess(current, responseBody);
            } else {
                result = this._handleFailure(current, httpStatus, responseBody);
            }
        } catch (ex) {
            var message = "GitLab integration exception: " + ex.message;
            gs.error(message);
            current.work_notes = message;
            result = {
                status: "error",
                message: message
            };
        } finally {
            if (current) {
                current.update();
            }
            if (action && action.setRedirectURL) {
                action.setRedirectURL(current);
            }
        }

        return result;
    },

    _executeGitLabCall: function(taskNumber, operType) {
        var endpoint = gs.getProperty(this._endpointProperty);
        if (!endpoint) {
            throw new Error("Missing system property: " + this._endpointProperty);
        }

        var request = new sn_ws.RESTMessageV2(this._restMessageName, this._restMessageMethod);
        request.setStringParameterNoEscape("URL", endpoint);
        request.setHttpMethod("POST");

        var midServer = gs.getProperty(this._midServerProperty);
        if (midServer) {
            request.setMIDServer(midServer);
        }

        request.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
        request.setStringParameterNoEscape("TASK_NUMBER", taskNumber);
        request.setStringParameterNoEscape("PHASE", "DCOPS");
        request.setStringParameterNoEscape("OPER_TYPE", operType);

        return request.execute();
    },

    _handleSuccess: function(current, responseBody) {
        var responsePayload = this._safeParseJson(responseBody);
        var formattedUrl = "Pipeline URL not returned by API.";
        if (responsePayload.web_url) {
            formattedUrl = this._formatCodeLink(responsePayload.web_url, responsePayload.web_url);
        }

        current.work_notes = "Link to the GitLab pipeline: " + formattedUrl + "\n" + JSON.stringify(responsePayload, null, "\t");

        return {
            status: "success",
            response: responsePayload
        };
    },

    _handleFailure: function(current, httpStatus, responseBody) {
        var incidentData = this._createFailureIncident(current.number + "", httpStatus, responseBody);
        current.work_notes = "The integration has failed with status code " + httpStatus + ". " + incidentData.link + " is created to investigate further.";

        return {
            status: "failure",
            statusCode: httpStatus,
            incidentSysId: incidentData.sysId,
            incidentNumber: incidentData.number
        };
    },

    _createFailureIncident: function(taskNumber, httpStatus, responseBody) {
        var inc = new GlideRecord("incident");
        inc.initialize();
        inc.short_description = "The integration has failed with status code " + httpStatus;
        inc.description = "The integration failed with status code " + httpStatus + " for task " + taskNumber + "\n" + responseBody;
        inc.caller_id = this._defaultCallerId;
        inc.assignment_group = this._assignmentGroupId;

        var incSysId = inc.insert();
        var incident = new GlideRecord("incident");
        if (!incident.get(incSysId)) {
            return {
                sysId: incSysId,
                number: "",
                link: "Incident record could not be loaded"
            };
        }

        var baseUri = gs.getProperty("glide.servlet.uri") || "";
        if (baseUri && baseUri.charAt(baseUri.length - 1) !== "/") {
            baseUri += "/";
        }

        var incidentUrl = baseUri + "incident.do?sys_id=" + incSysId;
        var link = this._formatCodeLink(incidentUrl, incident.number + "");
        return {
            sysId: incSysId,
            number: incident.number + "",
            link: link
        };
    },

    _safeParseJson: function(payload) {
        if (!payload) {
            return {};
        }

        try {
            return JSON.parse(payload);
        } catch (ex) {
            gs.warn("Failed to parse GitLab response as JSON: " + ex.message);
            return {
                raw_response: payload
            };
        }
    },

    _getOperType: function(current) {
        if (current.variables && current.variables.oper_type) {
            return current.variables.oper_type + "";
        }
        return "";
    },

    _formatCodeLink: function(url, text) {
        return "[code]<a href=\"" + url + "\" target=\"_blank\">" + text + "</a>[/code]";
    },

    type: "GitLabDataCenterOperations"
};

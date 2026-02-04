(function executeRule(current, previous /* null when async */) {
    var userId = gs.getUserID();

    if (current.opened_by == userId ||
        current.u_requested_for_project_sponsor == userId) {
        return true;
    }

    var watchList = (current.watch_list || '') + '';
    if (watchList.split(',').indexOf(userId) !== -1) {
        return true;
    }

    var groupList = (gs.getProperty('demand.read_group') || '').trim();
    if (!groupList) {
        return false;
    }

    var groups = groupList.split(',');
    var user = gs.getUser();

    for (var i = 0; i < groups.length; i++) {
        var group = groups[i].trim();
        if (group && user.isMemberOf(group)) {
            return true;
        }
    }

    return false;
})(current, previous);

(function executeRule(current, previous /* null when async */) {
     var userId = gs.getUserID();
     var hasDemandReadRole = gs.hasRole('it_demand_user_read');
 
     if (hasDemandReadRole ||
         current.submitter == userId ||
         current.u_requested_for_project_sponsor == userId ||
         current.demand_manager == userId) {
         return true;
     }
 
     var keysupporters = (current.u_key_supporters || '') + '';
     if (keysupporters.split(',').indexOf(userId) !== -1) {
         return true;
     }
 
     var watchList = (current.watch_list || '') + '';
     if (watchList.split(',').indexOf(userId) !== -1) {
         return true;
     }
 
     return false;
})();

var userSysId = gs.getUserID();

// Check if the current user is in the Primary contact, Owner, or has CMDB read role
var labOwner = (current.u_lab_owner + '').split(',');
var primaryContact = (current.u_primary_contacts + '').split(',');
var hasCmdbReadRole = gs.hasRole('sam.cmdb_read');

if (hasCmdbReadRole || labOwner.indexOf(userSysId) != -1 || primaryContact.indexOf(userSysId) != -1) {
    answer = true;
} else {
    answer = false;
}

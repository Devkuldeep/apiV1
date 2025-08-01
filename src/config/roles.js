const allRoles = {
  user: ['getOwnUser'],
  admin: ['getUsers', 'manageUsers', 'getOwnUser', 'manageOwnUser'],
  manager: ['getUsers', 'manageUsers', 'getOwnUser', 'manageOwnUser'],
};

const roles = Object.keys(allRoles);
const roleRights = new Map(Object.entries(allRoles));

module.exports = {
  roles,
  roleRights,
};

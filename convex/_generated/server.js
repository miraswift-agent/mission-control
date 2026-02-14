/* eslint-disable */
const {
  queryGeneric,
  mutationGeneric,
  actionGeneric,
  internalQueryGeneric,
  internalMutationGeneric,
  internalActionGeneric,
} = require("convex/server");

module.exports = {
  query: queryGeneric,
  mutation: mutationGeneric,
  action: actionGeneric,
  internalQuery: internalQueryGeneric,
  internalMutation: internalMutationGeneric,
  internalAction: internalActionGeneric,
};

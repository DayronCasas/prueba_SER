/* db_alerts.audit_logs contract, v1. Dry-run by default; see docs/base-datos-alerts.md. */
(function () {
  "use strict";
  if (db.getName() !== "db_alerts") throw new Error("Expected db_alerts; no changes made");
  const apply = typeof APPLY_DB_ALERTS !== "undefined" && APPLY_DB_ALERTS === true;
  const schema = {
    bsonType: "object",
    title: "AuditLog",
    required: ["actor_id", "action", "result", "timestamp"],
    properties: {
      _id: {bsonType: ["objectId", "string"]},
      actor_id: {bsonType: "string", minLength: 1, maxLength: 150},
      organization_id: {bsonType: ["string", "null"], maxLength: 100},
      action: {bsonType: "string", minLength: 1, maxLength: 100},
      resource_id: {bsonType: ["string", "null"], maxLength: 150},
      result: {bsonType: "string", enum: ["SUCCESS", "FAILED", "FAILURE", "DENIED"]},
      details: {bsonType: ["string", "null"], maxLength: 2000},
      timestamp: {bsonType: "date"}
    }
  };
  const definitions = [
    {key: {organization_id: 1, action: 1, timestamp: -1}, name: "org_action_timestamp_idx"},
    {key: {actor_id: 1, action: 1, timestamp: -1}, name: "actor_action_timestamp_idx"},
    {key: {timestamp: -1}, name: "audit_timestamp_idx"}
  ];
  const collections = db.getCollectionNames();
  const exists = collections.includes("audit_logs");
  const col = db.getCollection("audit_logs");
  const invalid = exists ? col.countDocuments({$nor: [{$jsonSchema: schema}]}) : 0;
  const metadata = exists ? db.getCollectionInfos({name: "audit_logs"})[0] : null;
  const oldValidator = metadata && metadata.options && metadata.options.validator;
  const validatorConflict = oldValidator && Object.keys(oldValidator).length && JSON.stringify(oldValidator) !== JSON.stringify({$jsonSchema: schema});
  printjson({database: db.getName(), collection: "audit_logs", mode: apply ? "apply" : "dry-run", exists,
    documents: exists ? col.countDocuments({}) : 0, invalidDocuments: invalid, validatorConflict: !!validatorConflict});
  if (!apply) return;
  if (invalid || validatorConflict)
    throw new Error("Preflight failed: resolve reported issues before applying; no changes made");
  if (!exists) db.createCollection("audit_logs", {validator: {$jsonSchema: schema}, validationLevel: "strict", validationAction: "error"});
  else {
    const result = db.runCommand({collMod: "audit_logs", validator: {$jsonSchema: schema}, validationLevel: "strict", validationAction: "error"});
    if (!result.ok) throw new Error("Could not install audit_logs schema validator");
  }
  for (const def of definitions) {
    col.createIndex(def.key, {name: def.name});
  }
  print("Applied audit_logs schema v1.");
})();

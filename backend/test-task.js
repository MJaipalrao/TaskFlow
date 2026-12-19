const assert = require("assert");
const Task = require("./models/Task");

// Helper: run schema validation without needing a DB connection
const validate = (doc) => {
  const errors = doc.validateSync();
  return errors ? errors : null;
};

// 1. Valid task name -> should pass (no validation errors)
const validTask = new Task({
  name: "Buy milk",
  priority: "High",
});
assert.strictEqual(validate(validTask), null, "Valid task should pass validation");

// 2. Empty task name -> should fail (required)
const emptyNameTask = new Task({ name: "" });
const emptyNameErr = validate(emptyNameTask);
assert.ok(emptyNameErr, "Empty name should be rejected");
assert.ok(emptyNameErr.errors.name, "Error should be on 'name'");

// 3. Default completed value -> should be false
const defaultCompletedTask = new Task({ name: "Task" });
assert.strictEqual(defaultCompletedTask.completed, false, "completed should default to false");

// 4. Default priority value -> should be Medium
const defaultPriorityTask = new Task({ name: "Task" });
assert.strictEqual(defaultPriorityTask.priority, "Medium", "priority should default to Medium");

// 5. Invalid priority -> should fail (enum)
const badPriorityTask = new Task({ name: "Task", priority: "Urgent" });
const badPriorityErr = validate(badPriorityTask);
assert.ok(badPriorityErr, "Invalid priority should be rejected");
assert.ok(badPriorityErr.errors.priority, "Error should be on 'priority'");

// 6. Task name exceeding 200 characters -> should fail (maxlength)
const longName = "a".repeat(201);
const longNameTask = new Task({ name: longName });
const longNameErr = validate(longNameTask);
assert.ok(longNameErr, "Name over 200 chars should be rejected");
assert.ok(longNameErr.errors.name, "Error should be on 'name'");

// Extra checks: valid priority "Low" and "High" should pass
const lowTask = new Task({ name: "Low task", priority: "Low" });
assert.strictEqual(validate(lowTask), null, "Low priority should pass");
const highTask = new Task({ name: "High task", priority: "High" });
assert.strictEqual(validate(highTask), null, "High priority should pass");

console.log("All Task model validation tests passed!");
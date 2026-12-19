const Task = require("../models/Task");
const mongoose = require("mongoose");

// Validate that the id is a real MongoDB ObjectId
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Strictly validate a YYYY-MM-DD calendar date
const isValidDate = (value) => {
  if (typeof value !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(value + "T00:00:00.000Z");
  if (isNaN(date.getTime())) return false;

  // Round-trip check: parsed UTC midnight must match the original input exactly
  return date.toISOString().slice(0, 10) === value;
};

// Parse YYYY-MM-DD as UTC midnight without calendar date shifts
const parseDueDate = (value) => {
  if (value === null) return null;
  return new Date(value + "T00:00:00.000Z");
};

// Extract and clean allowed fields from a request body
const getAllowedFields = (body) => {
  const fields = {};
  if (body.name !== undefined) fields.name = body.name;
  if (body.completed !== undefined) fields.completed = body.completed;
  if (body.priority !== undefined) fields.priority = body.priority;
  if (body.dueDate !== undefined) fields.dueDate = body.dueDate;
  return fields;
};

// GET /api/tasks - authenticated user's tasks, newest first
const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ owner: req.auth.userId }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

// POST /api/tasks - create a task
const createTask = async (req, res, next) => {
  try {
    const fields = getAllowedFields(req.body);

    // Validate required name and allowed priority/completed
    if (fields.name === undefined || fields.name === null) {
      return res.status(400).json({ error: "name is required" });
    }
    if (typeof fields.name !== "string" || fields.name.trim() === "") {
      return res.status(400).json({ error: "name must be a non-empty string" });
    }
    if (fields.priority !== undefined && !["Low", "Medium", "High"].includes(fields.priority)) {
      return res.status(400).json({ error: "priority must be Low, Medium or High" });
    }
    if (fields.completed !== undefined && typeof fields.completed !== "boolean") {
      return res.status(400).json({ error: "completed must be a boolean" });
    }
    if (fields.dueDate !== undefined && fields.dueDate !== null) {
      if (!isValidDate(fields.dueDate)) {
        return res.status(400).json({ error: "dueDate must be a valid date in YYYY-MM-DD format" });
      }
      fields.dueDate = parseDueDate(fields.dueDate);
    } else if (fields.dueDate === null) {
      fields.dueDate = null;
    }

    const task = await Task.create({
      ...fields,
      owner: req.auth.userId,
    });
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

// PUT /api/tasks/:id - update name, completed or priority
const updateTask = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ error: "Invalid task id" });
    }
    const fields = getAllowedFields(req.body);
    if (fields.name !== undefined && (typeof fields.name !== "string" || fields.name.trim() === "")) {
      return res.status(400).json({ error: "name must be a non-empty string" });
    }
    if (fields.priority !== undefined && !["Low", "Medium", "High"].includes(fields.priority)) {
      return res.status(400).json({ error: "priority must be Low, Medium or High" });
    }
    if (fields.completed !== undefined && typeof fields.completed !== "boolean") {
      return res.status(400).json({ error: "completed must be a boolean" });
    }
    if (fields.dueDate !== undefined && fields.dueDate !== null) {
      if (!isValidDate(fields.dueDate)) {
        return res.status(400).json({ error: "dueDate must be a valid date in YYYY-MM-DD format" });
      }
      fields.dueDate = parseDueDate(fields.dueDate);
    } else if (fields.dueDate === null) {
      fields.dueDate = null;
    }

    // update with runValidators: true so Mongoose validates the new values
    const updated = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.auth.userId },
      fields,
      {
        new: true,
        runValidators: true,
      }
    );
    if (!updated) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id - delete a task
const deleteTask = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ error: "Invalid task id" });
    }
    const deleted = await Task.findOneAndDelete({
      _id: req.params.id,
      owner: req.auth.userId,
    });
    if (!deleted) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
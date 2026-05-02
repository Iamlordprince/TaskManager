/**
 * Simple validation helpers for request bodies.
 */

const emailRegex = /^\S+@\S+\.\S+$/;

function validateSignup(body) {
  const errors = [];
  if (!body.name || !body.name.trim()) errors.push('Name is required');
  if (!body.email || !emailRegex.test(body.email)) errors.push('Valid email is required');
  if (!body.password || body.password.length < 6) errors.push('Password must be at least 6 characters');
  return errors;
}

function validateLogin(body) {
  const errors = [];
  if (!body.email || !emailRegex.test(body.email)) errors.push('Valid email is required');
  if (!body.password) errors.push('Password is required');
  return errors;
}

function validateTask(body) {
  const errors = [];
  if (!body.title || !body.title.trim()) errors.push('Task title is required');
  if (!body.project) errors.push('Project is required');
  if (body.status && !['todo', 'in_progress', 'done'].includes(body.status)) {
    errors.push('Status must be todo, in_progress, or done');
  }
  return errors;
}

function validateProject(body) {
  const errors = [];
  if (!body.name || !body.name.trim()) errors.push('Project name is required');
  return errors;
}

module.exports = { validateSignup, validateLogin, validateTask, validateProject };

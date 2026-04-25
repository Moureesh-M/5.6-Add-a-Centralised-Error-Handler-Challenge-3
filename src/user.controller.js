// src/user.controller.js
//
// KNOWN BUGS — do not fix these until you have built the safety net:
//
// Bug 1 — Inconsistent error shapes across three endpoints.
// Bug 2 — Duplicate email triggers a raw Prisma P2002 error.
// Bug 3 — deleteUser has no try/catch at all (Prisma P2025 crashes the app).
// Bug 4 — crashTest throws a raw Error that sends an HTML stack trace.

const prisma = require('./lib/db');
const AppError = require('./utils/AppError');

// POST /users
async function createUser(req, res, next) {
  const { name, email } = req.body;

  if (!name || !email) {
    return next(new AppError('Name and email are required', 400));
  }

  try {
    const user = await prisma.user.create({ data: { name, email } });
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
}

// GET /users/:id
async function getUser(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      return next(new AppError('Not found', 404));
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
}

// DELETE /users/:id
async function deleteUser(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    await prisma.user.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// GET /users/crash/test
async function crashTest(req, res, next) {
  try {
    throw new Error('Simulated server crash!');
  } catch (err) {
    next(err);
  }
}

module.exports = { createUser, getUser, deleteUser, crashTest };
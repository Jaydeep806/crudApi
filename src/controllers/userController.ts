import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { IUserDocument, User } from '../models/User';

interface UserRequestBody {
  id?: unknown;
  email?: unknown;
  password?: unknown;
  number?: unknown;
}

function getString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

function parseNumberField(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value.trim());
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

function extractLookupCriteria(req: Request): { id?: string; email?: string } {
  const body = (req.body ?? {}) as UserRequestBody;
  const id = getString(req.params.id) ?? getString(req.query.id) ?? getString(body.id);
  const email =
    getString(req.query.email)?.toLowerCase() ??
    (id ? undefined : getString(body.email)?.toLowerCase());

  return { id, email };
}

async function findUserByCriteria(
  id?: string,
  email?: string
): Promise<{ user: IUserDocument | null; error?: { status: number; message: string } }> {
  if (id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return { user: null, error: { status: 400, message: 'Invalid user id format' } };
    }
    const user = await User.findById(id);
    return { user };
  }

  if (email) {
    const user = await User.findOne({ email });
    return { user };
  }

  return { user: null };
}

/**
 * GET /api/users (or /api/users/:id)
 * Fetches a single user when id or email is supplied, or all users otherwise.
 */
export async function getUsers(req: Request, res: Response): Promise<void> {
  const { id, email } = extractLookupCriteria(req);

  if (id || email) {
    const { user, error } = await findUserByCriteria(id, email);
    if (error) {
      res.status(error.status).json({ message: error.message });
      return;
    }
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.status(200).json({ data: user });
    return;
  }

  const users = await User.find().sort({ createdAt: -1 });
  res.status(200).json({ count: users.length, data: users });
}

/**
 * POST /api/users
 * Creates a new user record with email, password, and number.
 */
export async function createUser(req: Request, res: Response): Promise<void> {
  if (req.params.id) {
    res.status(400).json({ message: 'Do not include id in URL when creating a user' });
    return;
  }

  const body = (req.body ?? {}) as UserRequestBody;
  const email = getString(body.email);
  const password = typeof body.password === 'string' ? body.password : undefined;
  const number = parseNumberField(body.number);

  if (!email || !password || number === undefined) {
    res.status(400).json({
      message: 'Fields email, password, and a valid number are all required',
    });
    return;
  }

  const created = await User.create({ email, password, number });
  res.status(201).json({
    message: 'User created successfully',
    data: created,
  });
}

/**
 * PUT /api/users (or /api/users/:id)
 * Updates an existing user identified by id or email.
 */
export async function updateUser(req: Request, res: Response): Promise<void> {
  const { id, email: lookupEmail } = extractLookupCriteria(req);

  if (!id && !lookupEmail) {
    res.status(400).json({
      message: 'Provide id (param, query, or body) or email (query or body) to identify the user',
    });
    return;
  }

  const { user, error } = await findUserByCriteria(id, lookupEmail);
  if (error) {
    res.status(error.status).json({ message: error.message });
    return;
  }
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  const body = (req.body ?? {}) as UserRequestBody;
  const emailUsedAsLookupOnly = !id && !getString(req.query.email);
  let hasChanges = false;

  if (body.email !== undefined && !emailUsedAsLookupOnly) {
    const newEmail = getString(body.email);
    if (!newEmail) {
      res.status(400).json({ message: 'Email must be a non-empty string' });
      return;
    }
    user.email = newEmail;
    hasChanges = true;
  }

  if (body.password !== undefined) {
    if (typeof body.password !== 'string' || body.password.length === 0) {
      res.status(400).json({ message: 'Password must be a non-empty string' });
      return;
    }
    user.password = body.password;
    hasChanges = true;
  }

  if (body.number !== undefined) {
    const parsedNumber = parseNumberField(body.number);
    if (parsedNumber === undefined) {
      res.status(400).json({ message: 'Number must be a valid finite number' });
      return;
    }
    user.number = parsedNumber;
    hasChanges = true;
  }

  if (!hasChanges) {
    res.status(400).json({
      message: 'Provide at least one field to update: email, password, or number',
    });
    return;
  }

  const updated = await user.save();
  res.status(200).json({
    message: 'User updated successfully',
    data: updated,
  });
}

/**
 * DELETE /api/users (or /api/users/:id)
 * Deletes a user identified by id or email.
 */
export async function deleteUser(req: Request, res: Response): Promise<void> {
  const { id, email } = extractLookupCriteria(req);

  if (!id && !email) {
    res.status(400).json({
      message: 'Provide id (param, query, or body) or email (query or body) to delete the user',
    });
    return;
  }

  const { user, error } = await findUserByCriteria(id, email);
  if (error) {
    res.status(error.status).json({ message: error.message });
    return;
  }
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  await user.deleteOne();
  res.status(200).json({
    message: 'User deleted successfully',
    data: user,
  });
}

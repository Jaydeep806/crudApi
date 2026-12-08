import { Router } from 'express';
import { createUser, deleteUser, getUsers, updateUser } from '../controllers/userController';

const userRouter = Router();

// Single API endpoint supporting GET, POST, PUT, and DELETE (with optional :id)
userRouter
  .route('{/:id}')
  .get(getUsers)
  .post(createUser)
  .put(updateUser)
  .delete(deleteUser);

export default userRouter;

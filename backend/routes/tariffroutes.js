import express from 'express';
import { createTariff, listTariffs, deleteTariffs, updateTariffs  } from '../controllers/tariffcontroller.js';
import authuser from '../middlewares/authuser.js';
import authorize from '../middlewares/authorize.js';

const tariffRouter = express.Router();

tariffRouter.post('/', authuser, authorize('admin', 'petugas'), createTariff);
tariffRouter.get('/', authuser, listTariffs);
tariffRouter.delete('/:id', authuser, authorize('admin', 'petugas'), deleteTariffs);
tariffRouter.put('/:id', authuser, authorize('admin', 'petugas'), updateTariffs);

export default tariffRouter;
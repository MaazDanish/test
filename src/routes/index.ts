import { Router } from "express";

import {
  signIn,
  signUp
} from "../controllers/userController";


const router = Router();


//User management routes
router.post("/signUp", signUp);
router.post("/signIn", signIn);


export default router;

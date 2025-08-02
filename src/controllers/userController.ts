import CommonUtils from "../utils/common";
import { Request, Response } from "express";
import { eReturnCodes } from "../enums/commonEnums";
import UserManagement from "../services/userService";
import { validationResult } from "express-validator";


export const signIn = async (req: Request, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const data = CommonUtils.getDataResponse(eReturnCodes.R_NOT_FOUND);
      data.description = errors.array()[0].msg;
      res.status(400).json({ data });
      return;
    } else res.json(await UserManagement.signIN(req.body));
  } catch (err) {
    console.error((err as Error).message);
    res.status(500);
  }
};

export const signUp = async (req: Request, res: Response): Promise<void> => {
  try {
    res.json(await UserManagement.signUP(req.body));
  } catch (err) {
    console.error((err as Error).message);
    res.status(500);
  }
};

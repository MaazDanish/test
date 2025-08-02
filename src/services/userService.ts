import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import logger from "../logger";
import CommonUtils from "../utils/common";
import { eReturnCodes } from "../enums/commonEnums";
import { TAuthorizationModel } from "../types/common";
import RequestModel from "../models/common/requestModel";
import UserMaster, { UserMasterModelDTO } from "../models/userMaster";

dotenv.config();

class UserManagement {



	/**
	 * @description This method signs up a new user.
	 * @param req - The request object containing the user data.
	 * @returns A UserMasterModelDTO object containing the newly created user data and a response status code.
	 * @throws {Error} If a database error occurs, an error is thrown with a 500 status code.
	 */
	public async signUP(req: RequestModel): Promise<UserMasterModelDTO> {
		const userDTO: UserMasterModelDTO = new UserMasterModelDTO(
			CommonUtils.getDataResponse(eReturnCodes.R_SUCCESS)
		)

		const { ...data } = req?.data

		try {

			console.log(data);
			
			// Create a new user document
			const newUser = await UserMaster.create(data);

	

			// Send a sign up email to the user
			const emailPurpose: any = {
				receiverEmail: req.data.emailId,
				password: req.data.password,
				emailPurpose: "SignIn",
			};

			// Initialize the email
			CommonUtils.initializeEmail(emailPurpose);

			// Return the newly created user data

			userDTO.data = newUser;
			return userDTO;
		} catch (error: any) {
			console.log(error);
			
			logger.info(error.message);
			userDTO.data = [];
			userDTO.dataResponse = CommonUtils.getDataResponse(eReturnCodes.R_DB_ERROR);
			return userDTO;
		}
	}



	/**
	 * @description Authenticates a user and returns a JWT token if successful.
	 * @param req - The request object containing the user's email and password.
	 * @returns A UserMasterModelDTO object containing the user ID and JWT token, or an error response.
	 * @throws {Error} If a database error occurs, an error is thrown with a 500 status code.
	 */
	public async signIN(req: RequestModel): Promise<UserMasterModelDTO> {
		const userDTO: UserMasterModelDTO = new UserMasterModelDTO(
			CommonUtils.getDataResponse(eReturnCodes.R_SUCCESS)
		);


		try {

			const isUser = await UserMaster.findOne({
				emailId: req?.data?.emailId,
				password: req?.data?.password
			});

			// If user is not found, return an authentication failed response
			if (!isUser) {
				userDTO.data = [];
				userDTO.dataResponse = CommonUtils.getDataResponse(eReturnCodes.R_AUTHENTICATION_FAILED);
				return userDTO;
			}

			const data: TAuthorizationModel = {
				// Prepare the data for JWT token
				userId: isUser._id as number,
				emailId: isUser.emailId,
				mobileNumber: isUser.mobileNumber,
				isAdmin: isUser.isAdmin
			};

			const token = jwt.sign(data, process.env.JWT_SECRET_KEY!, { expiresIn: "5h", });

			// Return the user ID and JWT token
			userDTO.data = { id: isUser._id, isAdmin: isUser.isAdmin, token };
			return userDTO;
		} catch (error: any) {
			logger.info(error.message);
			// Log the error and return a database error response
			userDTO.data = [];
			userDTO.dataResponse = CommonUtils.getDataResponse(eReturnCodes.R_DB_ERROR);
			return userDTO;
		}
	}

}

export default new UserManagement();
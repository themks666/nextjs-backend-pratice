import connect from "@/lib/db";
import User from "@/lib/models/user";
import { Types } from "mongoose";
import {  NextResponse } from "next/server";

export const GET = async () => {
	try {
		await connect();
		const users = await User.find();
		return new NextResponse(JSON.stringify(users), { status: 200 });
	} catch (error: any) {
		console.log("error in fetching user ", error.message);
		return new NextResponse("error in fetching user " + error.message, {
			status: 500,
		});
	}
};

export const POST = async (request: Request) => {
	try {
		const body = await request.json();
		await connect();
		const user = new User(body);
		await user.save();
		return new NextResponse(
			JSON.stringify({
				message: "new user has been created in the database",
				user,
			}),
			{ status: 200 }
		);
	} catch (error: any) {
		return new NextResponse("error in fetching user " + error.message, {
			status: 500,
		});
	}
};

export const PATCH = async (request: Request) => {
	try {
		const body = await request.json();
		const { userId, newUsername } = body;

		if (!userId || !newUsername) {
			console.log(" please provide the required data fields ");
			return new NextResponse("  please provide the required data fields ", {
				status: 404,
			});
		}

		await connect();
		const user = await User.findById(userId);

		if (!user) {
			console.log("the user doesnt exist in the database ");
			return new NextResponse(" User not Found ", {
				status: 404,
			});
		}

		if (!Types.ObjectId.isValid(userId)) {
			console.log(" inValid credientials ");
			return new NextResponse("  inValid credientials ", {
				status: 404,
			});
		}
		const updateUser = await User.findOneAndUpdate(
			{ _id: new Types.ObjectId(userId) },
			{ userName: newUsername },
			{ new: true }
		);
		if (!updateUser) {
			return new NextResponse(
				JSON.stringify({ message: "couldn't updated user" }),
				{ status: 400 }
			);
		}
		return new NextResponse(
			JSON.stringify({ message: "updated user", updateUser }),
			{ status: 200 }
		);
	} catch (error: any) {
		return new NextResponse("error in fetching user " + error.message, {
			status: 500,
		});
	}
};

export const DELETE = async (request: Request) => {

	try {
		const { searchParams } = new URL(request.url);
		const userId = searchParams.get("userId");
		if (!userId) {
			console.log(" please provide the required data fields ");
			return new NextResponse("  please provide the required data fields ", {
				status: 404,
			});
		}
		if (!Types.ObjectId.isValid(userId)) {
			console.log(" inValid credientials ");
			return new NextResponse("  inValid credientials ", {
				status: 404,
			});
			
		}
		await connect();
		const deletedUser = await User.findByIdAndDelete(userId);

		if (!deletedUser) {
			return new NextResponse(
				JSON.stringify({ message: "user not found in the database" }),
				{ status: 404 }
			);
		}

		return new NextResponse(
			JSON.stringify({ message: "deleted user successfully" }),
			{ status: 200 }
		);
	} catch (error: any) {
		return new NextResponse(" internal sever error " + error.message, {
			status: 500,
		});
	}
};

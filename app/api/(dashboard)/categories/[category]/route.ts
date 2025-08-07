import connect from "@/lib/db";
import User from "@/lib/models/user";
import Category from "@/lib/models/category";
import { NextResponse } from "next/server";
import { Types } from "mongoose";

export const PATCH = async (request: Request, context: { params: any }) => {
	try {
		const categoryId = context.params.category;
		console.log("this is context \n", context.params.category);

		const { searchParams } = new URL(request.url);
		const userId = searchParams.get("userId");
		const body = await request.json();
		const { title } = body;
		if (!userId || !Types.ObjectId.isValid(userId)) {
			return new NextResponse("Invalid or missing user ID", { status: 400 });
		}

		if (!categoryId || !Types.ObjectId.isValid(categoryId)) {
			return new NextResponse(
				JSON.stringify({ message: "Invalid or missing category ID" }),
				{
					status: 400,
				}
			);
		}

		await connect();

		const user = await User.findById(userId);
		if (!user) {
			return new NextResponse(JSON.stringify({ message: "can't find user" }), {
				status: 404,
			});
		}

		const category = await Category.findOne({
			_id: categoryId,
			user: userId,
		});
		if (!category) {
			return new NextResponse(
				JSON.stringify({ message: "Category not found", category, user }),
				{
					status: 404,
				}
			);
		}

		const updatedCategory = await Category.findByIdAndUpdate(
			categoryId,
			{ title },
			{ new: true }
		);

		// const body = await request.json();
		// const { newTitle } = body;
		return new NextResponse(
			JSON.stringify({
				category: updatedCategory,
				message: " the category has been updated",
			}),
			{
				status: 200,
			}
		);
	} catch (error: any) {
		return new NextResponse("Error in updating category " + error.message, {
			status: 500,
		});
	}
};

export const DELETE = async (request: Request, context: { params: any }) => {
	const { searchParams } = new URL(request.url);
	const categoryId = context.params.category;

	const userId = searchParams.get("userId");

	if (!userId || !Types.ObjectId.isValid(userId)) {
		return new NextResponse("Invalid or missing user ID", { status: 400 });
	}
	if (!categoryId || !Types.ObjectId.isValid(categoryId)) {
		return new NextResponse("Invalid or missing user ID", { status: 400 });
  }
	try {
		   await connect();
					const user = await User.findById( userId );
					if (!user) {
						return new NextResponse(JSON.stringify({ message: "can't find user" }), {
							status: 404,
						});
					}
					const category = await Category.findOne({ _id: categoryId, user: userId });
					if (!category) {
						return new NextResponse(
							JSON.stringify({ message: "Category not found or doesnt belong to the user", category, user }),
							{
								status: 404,
							}
						);
					} 
						await Category.findByIdAndDelete(categoryId)
						return new NextResponse(JSON.stringify({message: "	Category deleted successfully"}), {status: 200});
	} catch (error:any) {
		return new NextResponse("Error in deleting category " + error, {
			status: 500,
		});
	}
 
};

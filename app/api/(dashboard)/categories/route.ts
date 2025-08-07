import connect from "@/lib/db";
import User from "@/lib/models/user";
import Category from "@/lib/models/category";
import { NextResponse } from "next/server";
import { Types } from "mongoose";

export const GET = async (request: Request) => {
	try {
		const { searchParams } = new URL(request.url);
		const userId = searchParams.get("userId");

		if (!userId || !Types.ObjectId.isValid(userId)) {
			return new NextResponse(JSON.stringify({ message: "Invalid userId", userId}), {
				status: 400,
			});
		}
		await connect();
		const user = await User.findById(userId);
		if (!user) {
			return new NextResponse(
				JSON.stringify({ message: "User not found in the database" }),
				{ status: 404 }
			);
		}

		const categories = await Category.find({ user: new Types.ObjectId(userId) });

		return new NextResponse(JSON.stringify({ categories }), { status: 200 });
	} catch (error: any) {
		return new NextResponse(
			JSON.stringify({ message: error || "Internal Server Error" }),
			{ status: 500 }
		);
	}
};


export const POST = async (request: Request) => {
	try {

		const {searchParams} = new URL(request.url)
		const userId = searchParams.get("userId");
		const {title} = await request.json();

		if (!userId || !Types.ObjectId.isValid(userId)) {
			return new NextResponse(JSON.stringify({ message: "Invalid userId" }), {
				status: 400,
			});
		}

		await connect();

		const user = await User.findById(userId);
		if (!user) {
			return new NextResponse(
				JSON.stringify({ message: "User not found in the database" }),
				{ status: 404 }
			);
		}

		const newCategory = new Category({
			user: new Types.ObjectId(userId),
			title,
		})
		await newCategory.save();

		return new NextResponse(
			JSON.stringify({ message: "Category created successfully", category: newCategory }),
			{ status: 201 }
		);
	} catch (error: any) {
		return new NextResponse(
			JSON.stringify({ message: error || "Internal Server Error" }),
			{ status: 500 }
		);
	}
}
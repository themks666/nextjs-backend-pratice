import connect from "@/lib/db";
import User from "@/lib/models/user";
import Category from "@/lib/models/category";
import Blog from "@/lib/models/blog";
import { NextResponse } from "next/server";
import { Types } from "mongoose";


export const GET = async (request: Request) => {
	try {
		const { searchParams } = new URL(request.url);
		const userId = searchParams.get("userId");
		const categoryId = searchParams.get("categoryId");
    const searchKeyword = searchParams.get("Keyword") as string
		if (!userId || !Types.ObjectId.isValid(userId)) {
			return new NextResponse(JSON.stringify({ message: "Invalid userId" }), {
				status: 400,
			});
		}
		if (!categoryId || !Types.ObjectId.isValid(categoryId)) {
			return new NextResponse(JSON.stringify({ message: "Invalid categoryId" }), {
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

		const category = await Category.findById(categoryId);
		if (!category) {
			return new NextResponse(
				JSON.stringify({
					message: "Category not found or doesn't belong to the user",
				}),
				{ status: 404 }
			);
		}

  

		const filter: any = {
			user: new Types.ObjectId(userId),
			category: new Types.ObjectId(categoryId),
		};
      if (searchKeyword) {
							filter.$or = [
                {title: { $regex: searchKeyword, $options: "i"}},
                {description: { $regex: searchKeyword, $options: "i"}}
              ];
						}

		const blogs = await Blog.find(filter);

		return new NextResponse(JSON.stringify({ blogs }), { status: 200 });
	} catch (error: any) {
		return new NextResponse(
			JSON.stringify({ message: error || "Internal Server Error" }),
			{ status: 500 }
		);
	}
};

export const POST = async (request: Request) => {
	const { searchParams } = new URL(request.url);
	const userId = searchParams.get("userId");
	const categoryId = searchParams.get("categoryId");
	const body = await request.json();
	const { title, description } = body;
	if (!userId || !Types.ObjectId.isValid(userId)) {
		return new NextResponse(JSON.stringify({ message: "Invalid userId" }), {
			status: 400,
		});
	}
	if (!categoryId || !Types.ObjectId.isValid(categoryId)) {
		return new NextResponse(JSON.stringify({ message: "Invalid categoryId" }), {
			status: 400,
		});
	}
	try {
		await connect();
		const user = await User.findById(userId);
		if (!user) {
			return new NextResponse(
				JSON.stringify({ message: "User not found in the database" }),
				{ status: 404 }
			);
		}

		const category = await Category.findById(categoryId);
		if (!category) {
			return new NextResponse(
				JSON.stringify({
					message: "Category not found or doesn't belong to the user",
				}),
				{ status: 404 }
			);
		}

		const newBlog = new Blog({
			title,
			description,
			user: new Types.ObjectId(userId),
			category: new Types.ObjectId(categoryId),
		});

		await newBlog.save();

		return new NextResponse(
			JSON.stringify({ message: "new blog  has been created", newBlog }),
			{ status: 200 }
		);
	} catch (error) {
		return new NextResponse(
			JSON.stringify({ message: error || "Internal Server Error" }),
			{ status: 500 }
		);
	}
};

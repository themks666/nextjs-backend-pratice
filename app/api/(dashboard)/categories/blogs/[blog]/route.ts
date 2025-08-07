import connect from "@/lib/db";
import User from "@/lib/models/user";
import Category from "@/lib/models/category";
import Blog from "@/lib/models/blog";
import { NextResponse } from "next/server";
import { Types } from "mongoose";

export const GET = async (request: Request, context: { params: any }) => {
	try {
		const blogId = context.params.blog;
		const { searchParams } = new URL(request.url);
		const userId = searchParams.get("userId");
		const categoryId = searchParams.get("categoryId");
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
		if (!blogId || !Types.ObjectId.isValid(blogId)) {
			return new NextResponse(JSON.stringify({ message: "Invalid blogId" }), {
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
		const blog = await Blog.findOne({
			_id: blogId,
			user: userId,
			category: categoryId,
		});
		if (!blog) {
			return new NextResponse(
				JSON.stringify({ message: "blog not found in the database" }),
				{ status: 404 }
			);
		}
		return new NextResponse(JSON.stringify({ message: "blog fuonded", blog }), {
			status: 200,
		});
	} catch (error) {
		return new NextResponse(
			JSON.stringify({ message: error || "Internal Server Error" }),
			{ status: 500 }
		);
	}
};

export const PATCH = async (request: Request, context: { params: any }) => {
	try {
		const blogId = context.params.blog;
		const body = await request.json();
		const { title, description } = body;
		const { searchParams } = new URL(request.url);
		const userId = searchParams.get("userId");

		if (!userId || !Types.ObjectId.isValid(userId)) {
			return new NextResponse(JSON.stringify({ message: "Invalid userId" }), {
				status: 400,
			});
		}

		if (!blogId || !Types.ObjectId.isValid(blogId)) {
			return new NextResponse(JSON.stringify({ message: "Invalid blogId" }), {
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

		const blog = await Blog.findOne({
			_id: blogId,
			user: userId,
		});

		if (!blog) {
			return new NextResponse(
				JSON.stringify({ message: "blog not found in the database" }),
				{ status: 404 }
			);
		}

		const updatedBlog = await Blog.findByIdAndUpdate(
			blogId,
			{ title, description },
			{ new: true }
		);
		return new NextResponse(
			JSON.stringify({ message: "blog has been updated", blog }),
			{
				status: 200,
			}
		);
	} catch (error) {
		return new NextResponse(
			JSON.stringify({ message: error || "Internal Server Error" }),
			{ status: 500 }
		);
	}
};

export const DELETE = async (request: Request, context: { params: any }) => {
	const blogId = context.params.blog;
	const { searchParams } = new URL(request.url);
	const userId = searchParams.get("userId");

	if (!userId || !Types.ObjectId.isValid(userId)) {
		return new NextResponse(JSON.stringify({ message: "Invalid userId" }), {
			status: 400,
		});
	}

	if (!blogId || !Types.ObjectId.isValid(blogId)) {
		return new NextResponse(JSON.stringify({ message: "Invalid blogId" }), {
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

		const blog = await Blog.findOne({
			_id: blogId,
			user: userId,
		});

		if (!blog) {
			return new NextResponse(
				JSON.stringify({ message: "blog not found in the database" }),
				{ status: 404 }
			);
		}

    await Blog.findByIdAndDelete(blogId)

    	return new NextResponse(
						JSON.stringify({ message: "blog has been deleted", blog }),
						{
							status: 200,
						}
					);

	} catch (error) {
    	return new NextResponse(
						JSON.stringify({ message: error || "Internal Server Error" }),
						{ status: 500 }
					);
  }
};

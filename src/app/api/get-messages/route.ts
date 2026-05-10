import dbConnect from '@/lib/dbConnect';
import UserModel from '@/model/User';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/options';
import { User } from 'next-auth';
import { mongo } from 'mongoose';
import mongoose from 'mongoose';

export async function GET(request: Request){
    await dbConnect()

    const session = await getServerSession(authOptions)
    const user: User = session?.user as User

    if(!session || !session.user){
        return Response.json(
            {
                success: false,
                message: "Not Authenticated",
            },
            { status: 401 },
        );
    }

    const userId = new mongoose.Types.ObjectId(user._id)

    try {
        const user = await UserModel.aggregate([
            { $match: { _id: userId } },
            { $unwind: "$messages" },
            { $sort: { 'messages.createdAt': -1 } },
            { $group: { _id: '$_id', messages: { $push: '$messages'} } }
        ])

        if(!user || user.length === 0){
            // Instead of 404, we check if the user actually exists to avoid false "User not found"
            // when they simply have 0 messages (since $unwind filters out empty arrays).
            const userExists = await UserModel.findById(userId);
            if (!userExists) {
                return Response.json(
                    { success: false, message: "User not found" },
                    { status: 404 }
                );
            }
            // User exists, but has 0 messages
            return Response.json(
                { success: true, messages: [] },
                { status: 200 }
            );
        }

        return Response.json(
            {
                success: true,
                messages: user[0].messages,
            },
            { status: 200 },
        );
    } catch (error) {
        console.log("Error getting the messages from user: ", error)
        return Response.json(
            {
                success: false,
                messages: "Error getting the messages from user",
            },
            { status: 500 },
        );
    }
}
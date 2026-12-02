import crypto from "crypto"
import { env } from "../config/env.js";
import fs from "node:fs/promises";
import { sendForgotPasswordEmail, sendVerificationEmail } from "../infrastructure/email/email.services.js";
import { deleteFromCloudinary, uploadOnCloudinary } from "../infrastructure/storage/cloudinary.storage.js";
import { ApiError } from "../utils/ApiError.js";
import { comparePassword, createSlug, extractText, generateExcerpt, getAccessAndRefreshToken, getErrorMessage, hashPassword, hashToken, isDuplicateError } from "../utils/helper.js";
import { getTemporaryToken } from "../utils/jwt.js";
import { ROLES, SELF_REGISTER_ROLES } from "../utils/contants.js";
import { clearForgotPasswordToken, createBlogs, createUser, deleteBlogPost, getAllCategories, getBlogById, getBlogs, getCategory, getRelatedPosts, getUserByEmailRepo, getUserById, getUserByResetPasswordToken, logoutUser, updateBlogById, updateForgotPasswordToken, updateUserPasswordById, updateVerificationEmailTokenRepo, verifyEmailRepo } from "./repository.js";
import { getPlainText, getReadTime, sanitizeContent } from "../utils/sanitizeContent.js";

const sendEmailService = async (user, req) => {
    const { unHashedToken, hashedToken, tokenExpiry } = getTemporaryToken()

    try {
        await updateVerificationEmailTokenRepo(user.id, hashedToken, tokenExpiry)
    } catch (error) {
        throw new ApiError(500, "Something went wrong.")
    }

    await sendVerificationEmail(user, req, unHashedToken)
}

const uploadImage = async (imageLocalPath) => {

    try {
        const buffer = await fs.readFile(imageLocalPath)
        return await uploadOnCloudinary(buffer)
    } catch (error) {
        console.error(error)
        throw new ApiError(500, `Something went wrong.`)
    }
}

export const userRegisterService = async ({
    name,
    email,
    password,
    bio,
    role = ROLES.READER,
    req,
    avatarLocalPath }) => {

    if (!SELF_REGISTER_ROLES.includes(role)) {
        throw new ApiError(400, "Role must be READER or PUBLISHER");
    }

    const existingUser = await getUserByEmailRepo(email)

    if (existingUser) {
        if (existingUser.is_verified) {
            throw new ApiError(409, "User already exist. Please login.")
        }

        if (!existingUser.is_verified) {
            await sendEmailService(existingUser, req);
            throw new ApiError(409, "User already exist but not verified. Please check your email for verification link.")
        }

    }

    let avatarImage = null;
    if (avatarLocalPath) {
        avatarImage = await uploadImage(avatarLocalPath)
    }

    const { unHashedToken, hashedToken, tokenExpiry } = getTemporaryToken()
    
    let result;
    try {
        const imageUrl = avatarImage?.url ?? null;
        const hashedPassword = await hashPassword(password)
        result = await createUser({ name, email, hashedPassword, bio, role, imageUrl, hashedToken, tokenExpiry })
    } catch (error) {
        if (avatarImage?.public_id) {
            await deleteFromCloudinary(avatarImage.public_id)
        }

        // duplicate email error check.
        if (isDuplicateError(error)) {
            throw new ApiError(409, "User already exist. Please login.");
        }

        throw new ApiError(500, `Failed to create the user.`)
    }

    const insertedUser = {
        id: result.id,
        name,
        email,
        role
    };

    // await sendVerificationEmail(insertedUser, req, unHashedToken);

    return insertedUser;
}

const VERIFY_FAILED_MESSAGE = "Invalid user or verification time is over. Please request a new verification email.";

export const verifyEmailService = async (unhashedToken) => {
    const token = unhashedToken?.trim();

    if (!token) {
        throw new ApiError(
            400,
            "Verification token is missing. Please request a new verification email."
        );
    }

    const hashedToken = hashToken(token);
    const user = await verifyEmailRepo(hashedToken);

    if (!user) {
        throw new ApiError(400, VERIFY_FAILED_MESSAGE);
    }

    return {
        id: user.id,
        name: user.name,
        email: user.email,
    };
}

export const resendVerificationEmailService = async (email, req) => {

    if (typeof email !== "string" || email.trim() === "") {
        throw new ApiError(400, "Please provide register email for resend verification email.")
    }

    let user;
    try {
        user = await getUserByEmailRepo(email.trim())
    } catch (error) {
        throw new ApiError(500, "Something went wrong.")
    }


    if (!user) {
        throw new ApiError(400, "Invalid email. Please register first.")
    }

    if (user.is_verified) {
        throw new ApiError(409, "User already verified. Please login.")
    }

    await sendEmailService(user, req)

    return null;
}

const passwordCheckService = async (password, user) => {

    const isPasswordMatch = await comparePassword(password, user.password)

    if (!isPasswordMatch) {
        throw new ApiError(401, `Invalid login credentials`)
    }
    return isPasswordMatch;

}

export const loginUserService = async (email, password, req) => {

    const user = await getUserByEmailRepo(email)

    if (!user) {
        throw new ApiError(400, "Invalid login credentials.")
    }

    // if (!user.is_active) {
    //     throw new ApiError(403, "Your account is blocked please contact support service.")
    // }
    const isPasswordMatch = await passwordCheckService(password, user)

    if (isPasswordMatch) {
        if (!user.is_verified) {
            await sendEmailService(user, req);
            throw new ApiError(409, "User already exist but not verified. Please check your email for verification link.")
        }

        const { accessToken, refreshToken } = await getAccessAndRefreshToken(user.id);

        const cookieOptions = {
            httpOnly: true,
            secure: env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        };

        const loggedInUser = {
            full_name: user.name,
            email: user.email,
            role: user.role,
            avatar_url:user.avatar_url
        };

        return { loggedInUser, cookieOptions, accessToken, refreshToken };
    }
}

export const logoutUserService = async (accessToken, refreshToken) => {
    if (typeof accessToken !== "string" || !accessToken || accessToken.trim() === '' || !refreshToken || refreshToken.trim() === '') {
        throw new ApiError(400, "No tokens found in cookies")
    }

    const hashedRefreshToken = hashToken(refreshToken)

    try {
        await logoutUser(hashedRefreshToken)
    } catch (error) {
        console.error(error)
        throw new ApiError(500, "Failed to logout.")
    }

}

export const forgotPasswordService = async (email, req) => {

    let user;
    try {
        user = await getUserByEmailRepo(email)
    } catch (error) {
        throw new ApiError(500, "Failed to fetch user info try again.")
    }

    if (!user) {
        throw new ApiError(401, "Invalid user.")
    }

    const { unHashedToken, hashedToken, tokenExpiry } = getTemporaryToken()

    try {
        await updateForgotPasswordToken(user?.id, hashedToken, tokenExpiry);
    } catch (error) {
        throw new ApiError(500, "Failed to generate the tokens try again")
    }

    try {
        await sendForgotPasswordEmail(user, req, unHashedToken);
    } catch (error) {
        // Remove the token that the user never received.
        try {
            await clearForgotPasswordToken(user.id);
        } catch (cleanupError) {
            console.error("Failed to clear password reset token:", cleanupError);
        }
        throw new ApiError(500, "Unable to send the password reset email. Please try again.");
    }

    return null;
}

export const resetPasswordService = async (unhashedToken, newPassword) => {
    const hashedToken = hashToken(unhashedToken)

    let user;
    try {
        user = await getUserByResetPasswordToken(hashedToken)
    } catch (error) {
        throw new ApiError(500, "Failed to found the user try again.")
    }

    if (!user || user.length === 0) {
        throw new ApiError(400, "Invalid user or reset time is over. Please request a new password reset link.")
    }

    if (!user[0]?.id) {
        throw new ApiError(400, "Invalid user or reset time is over. Please request a new password reset link.")
    }

    const hashedPassword = await hashPassword(newPassword)

    try {
        await updateUserPasswordById(user[0]?.id, hashedPassword)
    } catch (error) {
        throw new ApiError(500, "Failed to update the password try again.")
    }

    return;

}

// export const getAllUserService = async (req) => {
//     let users;
//     try {
//         users = await getAllUserRepo()
//     } catch (error) {
//         throw new ApiError(500, "Failed to fetch users try again.")
//     }

//     return users;
// }



//blogs posts

const POST_STATUSES = {
    draft: "draft",
    published: "published"
}

export const addBlogPostService = async (req) => {
    const { title, excerpt, content:rawContent, categoryId, status = "draft" } = req.body;
    const userId = req?.user.id;
    const fileLocalPath = req?.file?.path;

    const allowedStatus = Object.values(POST_STATUSES)
    const MAX_SLUG_ATTEMPTS = 5;

    if (!allowedStatus.includes(status)) throw new ApiError(400, `Unknown status:${status}`)
    let coverImage = null;
    try {

        const categoryRecord = await getCategory(categoryId);
        if (!categoryRecord) throw new ApiError(404, "Category not found.");

        if (fileLocalPath) {
            coverImage = await uploadImage(fileLocalPath)
        }

        const excerptContent = excerpt || generateExcerpt(extractText(rawContent));
        const baseSlug = createSlug(title) || "untitled";

        //get clean content
        const cleanContent = sanitizeContent(rawContent); // removes scripts and unsafe HTML
        if (!getPlainText(cleanContent)) throw new ApiError(400, "Content cannot be empty.");
        const content = cleanContent;
        const read_time = getReadTime(cleanContent);

        for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
            const slug = attempt === 0 ? baseSlug : `${baseSlug}-${crypto.randomBytes(3).toString("hex")}`;
            try {
                return await createBlogs({
                    userId,
                    title,
                    slug,
                    content,
                    excerpt: excerptContent,
                    read_time,
                    status,
                    categoryId: categoryRecord.id,
                    coverImage: coverImage?.url ?? null,
                    imagePublicId: coverImage?.public_id ?? null,
                });
            } catch (error) {
               
                if (error?.code !== "P2002") throw error; // only retry unique violations
            }
        }

        throw new ApiError(409, "Could not generate a unique slug. Please try again.");

    } catch (error) {

        if (coverImage?.public_id) {
            try {
                await deleteFromCloudinary(coverImage?.public_id);
            } catch (cleanupError) {
                console.error("Failed to clean up uploaded image:", cleanupError);
            }
        }

        console.error("addBlogPostService failed:", error);
        if (error instanceof ApiError) throw error
        throw new ApiError(500, `Something went wrong.`)
    }  finally {
       if (fileLocalPath) await fs.unlink(fileLocalPath).catch(() => {});
    }

}

export const updateBlogPostService = async ({ blogId: rawId, user, body, file }) => {

    try {
        let blogId = Number(rawId);
        if (!Number.isInteger(blogId) || blogId <= 0) {
            throw new ApiError(400, "Invalid blog id.");
        }

        let blog;
        try {
            blog = await getBlogById(blogId);
        } catch (error) {
            console.error("getBlogById failed:", error);
            throw new ApiError(500, "Blog not found.");
        }


        if (!blog) {
            throw new ApiError(404, "Blog not found.");
        }

        if (user.role !== ROLES.ADMIN && blog.author_id !== user.id) {
            throw new ApiError(403, "You can only edit your own posts.");
        }

        const { title, content, excerpt:rawExcerpt, categoryId, status } = body;
        const removeCover = body.removeCover === true || body.removeCover === "true";

        if(categoryId !== undefined) {
            const cId = Number(categoryId);
            try {
                const categoryRecord = await getCategory(cId);
                if (!categoryRecord) throw new ApiError(404, "Category not found.");
            } catch (error) {
                if (error instanceof ApiError) throw error
                console.error("getCategory failed:", error);    
                throw new ApiError(500, `Something went wrong.`);
            }
        }   

        let data = {};
        if (title !== undefined) data.title = title;
        if (rawExcerpt !== undefined) data.excerpt = rawExcerpt;
        if (content !== undefined) {
        const cleanContent = sanitizeContent(content); // removes scripts and unsafe HTML
        if (!getPlainText(cleanContent)) throw new ApiError(400, "Content cannot be empty.");
        data.content = cleanContent;
        data.readTime = getReadTime(cleanContent);
        }
        if (categoryId !== undefined) data.category_id = Number(categoryId);

        if(content && rawExcerpt === undefined) {
            data.excerpt = generateExcerpt(extractText(content || blog.content));
        }

        if (status !== undefined) {
            if (!Object.values(POST_STATUSES).includes(status)) {
                throw new ApiError(400, "Status must be DRAFT or PUBLISHED.");
            }
            data.status = status;
            if (status === "published" && !blog.published_at) data.published_at = new Date();
        }

        const oldPublicId = blog.public_id;
        let newImage = null;

        if (file) {
            try {
                newImage = await uploadImage(file);
            } catch (error) {
                console.error("Failed to upload cover image:", error);
                throw new ApiError(502, `Failed to upload cover image.`);
            }
            data.cover_url = newImage.secure_url ?? newImage.url;
            data.public_id = newImage.public_id;
        } else if (removeCover) {
            data.cover_url = null;
            data.public_id = null;
        }

        if (Object.keys(data).length === 0 && (!file && !newImage)) {
            throw new ApiError(400, "Nothing to update.");
        }

        let updatedBlog;
        try {
            updatedBlog = await updateBlogById({blogId, data}); 
        } catch (error) {
            console.error("updateBlogPost failed:", error);

            if (newImage?.public_id) {
                await deleteFromCloudinary(newImage.public_id).catch(() => {});
            }

            throw new ApiError(500, `Failed to update the blog post.`);
        }

        if (oldPublicId && (file || removeCover)) {
            try {
                await deleteFromCloudinary(oldPublicId);
            } catch (error) {
                console.error("Could not delete old cover image:", oldPublicId, error);
            }
        }

        return updatedBlog;
    } finally {
        if (file) {
            await fs.unlink(file).catch((error) => {
            console.error("Temporary file cleanup failed:", error);
            });
        }
    }
}

export const deleteBlogPostService = async (req) => {
    const { id } = req.params;
    const user = req.user;

    const blogId = Number(id);

    if (!/^\d+$/.test(id) || !Number.isSafeInteger(blogId) || blogId <= 0) {
        throw new ApiError(400, "Invalid blog id.");
    }

    if (!blogId || !Number.isInteger(blogId) || blogId <= 0) {
        throw new ApiError(400, "Invalid blog id.");
    }

    let blog;
    try {
        blog = await getBlogById(blogId)
    } catch (error) {
        console.error("getBlogById failed:", error);
        throw new ApiError(500, `Something went wrong.`);
    }

    if(!blog) throw new ApiError(404, "Blog not found");

    if(blog.author_id !== user.id && user.role !== ROLES.ADMIN){
        throw new ApiError(403, "You can only delete your own blogs.")
    }

    try{
        await deleteBlogPost(blogId);
    } catch (error) {
        if (error?.code === "P2025") throw new ApiError(404, "Blog not found.");
        console.error("deleteBlogPost failed:", error);
        throw new ApiError(500, `Something went wrong.`);
    }

    if(blog.public_id) {
        try {
            await deleteFromCloudinary(blog.public_id)
        } catch (error) {
            console.error("Failed to delete image from Cloudinary:", error);
        }
    }

    return blogId;

}


const toBlogCard = (row) =>({
  id: row.id,
  title: row.title,
  slug: row.slug,
  excerpt: row.excerpt ?? "",
  coverUrl: row.cover_url ?? null,
  readTime: row.read_time ?? null,
  status: row.status,
  publishedAt: row.published_at ?? null,
  createdAt: row.created_at ?? null,
  category: row.category.id != null ? { id: row.category.id, name: row.category.name } : null,
  author: { id: row.author.id, name: row.author.name },
});

const isPublished = (blog) => String(blog.status).toLowerCase() === "published";
const canSeeDraft = (blog, user) => Boolean(user) && (user.role === ROLES.ADMIN || blog.author_id === user.id)

const toBlogDetail = (blog) => ([{
  id: blog.id,
  title: blog.title,
  slug: blog.slug,
  excerpt: blog.excerpt ?? "",
  content: blog.content,
  coverUrl: blog.cover_url ?? null,
  readTime: blog.read_time ?? null,
  status: String(blog.status).toLowerCase(),
  publishedAt: blog.published_at ?? null,
  createdAt: blog.created_at ?? null,
  updatedAt: blog.updated_at ?? null,
  category: blog.category ? { id: blog.category.id, name: blog.category.name } : null,
  author: blog.author ? { id: blog.author.id, name: blog.author.name , bio:blog.author.bio } : null,
}]);

export const getBlogByIdService = async (req) => {
    const { id } = req.params;
    const user = req.user;
    const blogId = Number(id);

    if (!/^\d+$/.test(blogId) || !Number.isSafeInteger(blogId) || blogId <= 0) {
        throw new ApiError(400, "Invalid blog id.");
    }

    let blog;
    try {
        blog = await getBlogById(blogId);
    } catch (error) {
        console.error("getBlogByIdService failed:", error);
        throw new ApiError(500, `Something went wrong.`)
    }

    if (!blog || (!isPublished(blog) && !canSeeDraft(blog, user))) {
        throw new ApiError(404, "Blog not found.");
    }

    return toBlogDetail(blog);
}

const resolveFilterOptions = async ({query, user}) => {
    const { category, author, status, search, sort } = query;
    const base = { categoryId: category, search, sort };

    if (user?.role === ROLES.ADMIN) {
        return { ...base, authorId: author, status };
    }

    if (status !== "draft") {
        return { ...base, authorId: author, status: "published" };
    }

    if(!user) {
        throw new ApiError(401, "Unauthorized. Please login to view draft posts.");
    }

    if (user?.role !== ROLES.PUBLISHER) {
        throw new ApiError(403, "Forbidden. Only publishers can view draft posts.");
    }

    if (author !== undefined && author !== user.id) {
        throw new ApiError(403, "Forbidden. You can only view your own draft posts.");
    }

    return { ...base, authorId: user.id, status: "draft" };

}

export const getBlogsService = async ({query, user}) => {
    const { page = 1, limit = 10 } = query;
    const filter = await resolveFilterOptions({query, user});

    let result;
    try {
        result = await getBlogs({...filter, pageNumber: Number(page), limit: Number(limit), offset: (Number(page) -1) * Number(limit)});
    } catch (error) {
        console.error("getBlogsService failed:", error);
        throw new ApiError(500, `Something went wrong.`)
    }

    const rows = result?.rows ?? [];
    const totalCount = Number(result?.total??0)
    const totalPage = Math.ceil(totalCount / Number(limit));

    return {
        items: rows.map(toBlogCard),
        pagination: {
            totalCount,
            totalPage,
            currentPage: Number(page),
            limit: Number(limit),
            hasNext: page < totalPage,
            hasPrev: page > 1,
        }
    }
}

export const getRelatedPostService = async (req) => {
  const { id } = req.params;

  const postId = Number(id)
  if (!/^\d+$/.test(postId) || !Number.isSafeInteger(postId) || postId <= 0) {
    throw new ApiError(400, "Invalid blog id.");
  }

  let post;
  try {
    post = await getBlogById(postId)
  } catch (error) {
    throw new ApiError(404, "Blog not found.")
  }

  if (!post || post.status !== "published") {
    throw new ApiError(404, "Post not found");
  }

  const relatedPosts = await getRelatedPosts(postId,post?.category?.id) ?? [];

  return relatedPosts.map(toBlogCard);

};

export const getBlogCategoriesService = async () => {
    try {
        const categories = await getAllCategories();

        if(!categories) throw new ApiError(404, "No category found.")
        
        return categories;

    } catch (error) {
        console.error("getCategoriesService failed:", error);
        if(error instanceof ApiError)  throw error
        throw new ApiError(
            500,
            "Failed to fetch categories."
        );
    }
};

export const getUserService = async ({userId}) => {
    
  if ( !Number.isSafeInteger(userId) || userId <= 0) {
      throw new ApiError(400, "Invalid user id.");
  }

  const user = await getUserById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.")
  }

  const loggedInUser = {
            full_name: user.name,
            email: user.email,
            role: user.role,
            avatar_url:user.avatar_url
   };

  return loggedInUser;
};

export const getUserByEmailService = async (email) => {

  const user = await getUserByEmailRepo(email);

  if (!user) {
    throw new ApiError(404, "User not found.")
  }

  return user;
};
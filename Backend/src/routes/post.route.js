import { Router } from "express"
// import { addBlog, deleteBlog, getBlogs, getSingleBlog, loginUser, logoutUser, registerUser, updateBlog } from "../modules/index.controllers.js";
import { verifyJWT, verifyAdmin, authorizeRole, optionalAuth } from "../middleware/auth.middleware.js"
import upload from "../middleware/multer.middleware.js";
import { addBlogPostController, deleteBlogController, getBlogByIdController, getBlogCategoriesController, getBlogsController, getRelatedPostController, loginUserController, logoutUserController, registerUserController, resendVerificationEmailController, resetPasswordController, updateBlogPostController, verifyEmailController } from "../modules/controller.js";
import { validateSchema } from "../middleware/validate.middleware.js";
import { ROLES } from "../utils/contants.js";
import { createPostSchema, updatePostSchema } from "../validator/post.validations.js";

const router = Router();

//post routes
router.route("/create-post").post(
  verifyJWT,
  authorizeRole(ROLES.PUBLISHER, ROLES.ADMIN),
  upload.single("file"),
  validateSchema(createPostSchema),
  addBlogPostController
)

router.route("/update-post/:id").patch(
  verifyJWT,
  authorizeRole(ROLES.PUBLISHER, ROLES.ADMIN),
  upload.single("file"),
  validateSchema(updatePostSchema),
  updateBlogPostController
)

router.route("/delete-post/:id").delete(
  verifyJWT,
  authorizeRole(ROLES.PUBLISHER, ROLES.ADMIN),
  deleteBlogController
)

router.route("/get-post/:id").get(
  optionalAuth,
  getBlogByIdController
)

router.route("/get-posts").get(
  optionalAuth,
  getBlogsController
)

router.route("/get-posts/:id/related").get(
  optionalAuth,
  getRelatedPostController
)

//categories
router.route("/categories").get(
  optionalAuth,
  getBlogCategoriesController
);

export default router
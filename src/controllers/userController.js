const UserService = require("../services/userService");
const { success, paginated } = require("../utils/response");
const { validateUserCreate, validateUserUpdate } = require("../utils/validators");
const { PAGINATION } = require("../config/constants");

class UserController {
  /**
   * GET /api/users
   */
  static list(req, res, next) {
    try {
      const page = Math.max(1, parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE);
      const limit = Math.min(
        PAGINATION.MAX_LIMIT,
        Math.max(1, parseInt(req.query.limit) || PAGINATION.DEFAULT_LIMIT)
      );

      const { users, total } = UserService.list({ page, limit });
      return paginated(res, { data: users, page, limit, total });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/users/:id
   */
  static getById(req, res, next) {
    try {
      const user = UserService.findById(req.params.id);
      if (!user) {
        return res.status(404).json({ success: false, error: "User not found" });
      }
      return success(res, { user });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/users
   */
  static create(req, res, next) {
    try {
      validateUserCreate(req.body);
      const user = UserService.create(req.body);
      return success(res, { user }, 201);
    } catch (err) {
      next(err);
    }
  }

  /**
   * PUT /api/users/:id
   */
  static update(req, res, next) {
    try {
      validateUserUpdate(req.body);
      const user = UserService.update(req.params.id, req.body);
      return success(res, { user });
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/users/:id
   */
  static delete(req, res, next) {
    try {
      const user = UserService.delete(req.params.id);
      return success(res, { message: "User deleted", user });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = UserController;

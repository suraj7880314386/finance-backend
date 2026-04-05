const jwt = require("jsonwebtoken");
const { JWT_SECRET, JWT_EXPIRES_IN } = require("../config/constants");
const UserService = require("../services/userService");
const { success } = require("../utils/response");
const { validateLogin, validateUserCreate } = require("../utils/validators");

class AuthController {
  /**
   * POST /api/auth/register
   */
  static register(req, res, next) {
    try {
      validateUserCreate(req.body);
      const user = UserService.create(req.body);
      const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
      });
      return success(res, { user, token }, 201);
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/auth/login
   */
  static login(req, res, next) {
    try {
      validateLogin(req.body);
      const user = UserService.authenticate(req.body.email, req.body.password);
      const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
      });
      return success(res, { user, token });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/auth/me
   */
  static me(req, res, next) {
    try {
      const user = UserService.findById(req.user.id);
      return success(res, { user });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = AuthController;

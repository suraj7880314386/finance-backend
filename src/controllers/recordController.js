const RecordService = require("../services/recordService");
const { success, paginated } = require("../utils/response");
const { validateRecordCreate, validateRecordUpdate } = require("../utils/validators");
const { PAGINATION } = require("../config/constants");

class RecordController {
  /**
   * GET /api/records
   */
  static list(req, res, next) {
    try {
      const page = Math.max(1, parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE);
      const limit = Math.min(
        PAGINATION.MAX_LIMIT,
        Math.max(1, parseInt(req.query.limit) || PAGINATION.DEFAULT_LIMIT)
      );

      const filters = {
        page,
        limit,
        type: req.query.type || undefined,
        category: req.query.category || undefined,
        startDate: req.query.start_date || undefined,
        endDate: req.query.end_date || undefined,
        search: req.query.search || undefined,
      };

      // Viewers and analysts see all records; could be scoped to own records if needed
      const { records, total } = RecordService.list(filters);
      return paginated(res, { data: records, page, limit, total });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/records/:id
   */
  static getById(req, res, next) {
    try {
      const record = RecordService.findById(req.params.id);
      if (!record) {
        return res.status(404).json({ success: false, error: "Record not found" });
      }
      return success(res, { record });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/records
   */
  static create(req, res, next) {
    try {
      validateRecordCreate(req.body);
      const record = RecordService.create({
        ...req.body,
        user_id: req.user.id,
      });
      return success(res, { record }, 201);
    } catch (err) {
      next(err);
    }
  }

  /**
   * PUT /api/records/:id
   */
  static update(req, res, next) {
    try {
      validateRecordUpdate(req.body);
      const record = RecordService.update(req.params.id, req.body);
      return success(res, { record });
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/records/:id  (soft delete)
   */
  static delete(req, res, next) {
    try {
      const record = RecordService.softDelete(req.params.id);
      return success(res, { message: "Record deleted (soft)", record });
    } catch (err) {
      next(err);
    }
  }

  /**
   * DELETE /api/records/:id/permanent  (hard delete, admin only)
   */
  static hardDelete(req, res, next) {
    try {
      const record = RecordService.hardDelete(req.params.id);
      return success(res, { message: "Record permanently deleted", record });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = RecordController;

import createError from "http-errors";
export const allow =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) return next(createError(401));
    if (!roles.includes(req.user.role))
      return next(createError(403, "Forbidden"));
    next();
  };

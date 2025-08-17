import createError from "http-errors";
import { verifyToken } from "../utils/jwt.js";

export function auth(required = true) {
  return (req, res, next) => {
    const token =
      req.headers.authorization?.split(" ")[1] || req.cookies?.token;
    if (!token) {
      return required ? next(createError(401, "Unauthorized")) : next();
    }
    try {
      req.user = verifyToken(token);
      next();
    } catch (err) {
      next(createError(401, "Invalid token"));
    }
  };
}

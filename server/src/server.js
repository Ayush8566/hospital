import { connectDB } from "./config/db.js";
import { ENV } from "./config/env.js";
import app from "./app.js";
import "./seed/seed.js";

connectDB().then(() => {
  app.listen(ENV.PORT, () =>
    console.log(`API on http://localhost:${ENV.PORT}`)
  );
});

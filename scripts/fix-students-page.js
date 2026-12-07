const fs = require("fs"), path = require("path"); 
const out = path.join("src", "app", "(app)", "admin", "students", "page.tsx"); 
const sql = `SELECT u.id::text AS id, u.name, u.email, (SELECT COUNT(*)::int FROM "public"."student_attempts" sa WHERE sa.user_id = u.id) AS attempts_count, (SELECT COUNT(*)::int FROM "public"."student_progress" spr WHERE spr.user_id = u.id AND spr.completed = true) AS completed_chapters FROM "public"."users" u WHERE u.role::text = 'STUDENT' ORDER BY u.name ASC NULLS LAST, u.email ASC`; 
fs.writeFileSync(out, code); console.log("Updated /admin/students page.tsx"); 

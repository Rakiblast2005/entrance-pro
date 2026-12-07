const fs = require("fs"), path = require("path"); 
const out = path.join("src", "app", "(app)", "admin", "students", "page.tsx"); 
fs.mkdirSync(path.dirname(out), { recursive: true }); 
const q = String.fromCharCode(34), a = String.fromCharCode(39); 
const sql = `SELECT u.id::text AS id, u.name, u.email, sp.school, sp.city, sp.preparation_level::text AS prep, (SELECT COUNT(*)::int FROM ${q}public${q}.${q}student_attempts${q} sa WHERE sa.user_id = u.id) AS attempts_count, (SELECT COUNT(*)::int FROM ${q}public${q}.${q}student_progress${q} spr WHERE spr.user_id = u.id AND spr.completed = true) AS completed_chapters FROM ${q}public${q}.${q}users${q} u LEFT JOIN ${q}public${q}.${q}student_profiles${q} sp ON sp.user_id = u.id WHERE u.role::text = ${a}STUDENT${a} ORDER BY u.name ASC NULLS LAST, u.email ASC`; 
fs.writeFileSync(out, pageCode); console.log("Generated src/app/(app)/admin/students/page.tsx"); 

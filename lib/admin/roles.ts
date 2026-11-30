export const adminRoles = ['admin','attendee_staff','passport_staff'] as const;
export type AdminRole=typeof adminRoles[number];
export function adminHome(role:AdminRole){return role==='attendee_staff'?'/admin/attendees':role==='passport_staff'?'/admin/passport':'/admin';}
export function canAccessAdminPath(role:AdminRole,path:string){return role==='admin'||path===adminHome(role);}

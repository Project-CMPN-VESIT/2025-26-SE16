import { UserRole, RolePermissions, Category } from "@/types";

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  staff: "Staff (Ration)",
  caretaker: "Caretaker (Medicine)",
};

export const ROLE_COLORS: Record<UserRole, string> = {
  admin: "bg-purple-100 text-purple-700 border-purple-200",
  staff: "bg-green-100 text-green-700 border-green-200",
  caretaker: "bg-blue-100 text-blue-700 border-blue-200",
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  admin: "Full access — manage users, all inventory, reports",
  staff: "Manage ration stock — add, distribute, view ration items",
  caretaker: "Manage medicine stock — add, track expiry, distribute medicine",
};

export const PERMISSIONS: Record<UserRole, RolePermissions> = {
  admin: {
    canAddItem: true,
    canEditItem: true,
    canDeleteItem: true,
    canAddStock: true,
    canDistribute: true,
    canViewTransactions: true,
    canViewReports: true,
    canManageUsers: true,
    canExportCSV: true,
    allowedCategories: "all",
  },
  staff: {
    canAddItem: false,
    canEditItem: false,
    canDeleteItem: false,
    canAddStock: true,
    canDistribute: true,
    canViewTransactions: true,
    canViewReports: false,
    canManageUsers: false,
    canExportCSV: false,
    allowedCategories: ["Ration"],
  },
  caretaker: {
    canAddItem: false,
    canEditItem: false,
    canDeleteItem: false,
    canAddStock: true,
    canDistribute: true,
    canViewTransactions: true,
    canViewReports: false,
    canManageUsers: false,
    canExportCSV: false,
    allowedCategories: ["Medicine"],
  },
};

export function getPermissions(role: UserRole): RolePermissions {
  return PERMISSIONS[role];
}

export function canAccessCategory(role: UserRole, category: Category): boolean {
  const perms = PERMISSIONS[role];
  if (perms.allowedCategories === "all") return true;
  return (perms.allowedCategories as Category[]).includes(category);
}
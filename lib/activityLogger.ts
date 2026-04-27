import ActivityLog from "@/models/ActivityLog";
import { AuthSession } from "@/types";

export async function logActivity(
  session: AuthSession,
  action: string,
  entity: string,
  details: string,
  entityId?: string
) {
  try {
    await ActivityLog.create({
      user: session.userId,
      userName: session.name,
      userRole: session.role,
      action,
      entity,
      entityId,
      details,
    });
  } catch (err) {
    // Never let logging failure break the main operation
    console.error("Activity log error:", err);
  }
}
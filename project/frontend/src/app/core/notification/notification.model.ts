export interface NotificationModel {
    id: string;
    message: string;
    createdAt: string;
    isRead: boolean;
    eventId: string;
    eventTitle: string | null;
}

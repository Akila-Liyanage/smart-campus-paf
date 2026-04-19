package backend.Dto.Notification;

public class UnreadCountResponse {
    private long unread;

    public UnreadCountResponse() {
    }

    public UnreadCountResponse(long unread) {
        this.unread = unread;
    }

    public long getUnread() {
        return unread;
    }

    public void setUnread(long unread) {
        this.unread = unread;
    }
}

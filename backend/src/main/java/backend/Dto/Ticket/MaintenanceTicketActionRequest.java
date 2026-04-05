package backend.Dto.Ticket;

import backend.Model.MaintenanceTicketStatus;

public class MaintenanceTicketActionRequest {
    private MaintenanceTicketStatus status;
    private String adminReply;

    public MaintenanceTicketActionRequest() {
    }

    public MaintenanceTicketStatus getStatus() {
        return status;
    }

    public void setStatus(MaintenanceTicketStatus status) {
        this.status = status;
    }

    public String getAdminReply() {
        return adminReply;
    }

    public void setAdminReply(String adminReply) {
        this.adminReply = adminReply;
    }
}

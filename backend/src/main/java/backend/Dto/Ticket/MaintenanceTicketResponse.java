package backend.Dto.Ticket;

import backend.Model.MaintenanceCategory;
import backend.Model.MaintenancePriority;
import backend.Model.MaintenanceTicketStatus;

public class MaintenanceTicketResponse {
    private Long id;
    private Long userId;
    private String username;
    private String userEmail;

    private MaintenanceCategory category;
    private MaintenancePriority priority;
    private MaintenanceTicketStatus status;

    private String resourceLocation;
    private String contactNumber;
    private String description;

    private String adminReply;

    private Long assignedTechnicianId;
    private String assignedTechnicianName;
    private String assignedTechnicianEmail;

    private String resolutionNotes;

    private boolean hasPhoto;
    private String photoOriginalName;

    private String createdAt;
    private String updatedAt;

    public MaintenanceTicketResponse() {
    }

    public MaintenanceTicketResponse(Long id, Long userId, String username, String userEmail,
                                     MaintenanceCategory category, MaintenancePriority priority, MaintenanceTicketStatus status,
                                     String resourceLocation, String contactNumber, String description,
                                     String adminReply,
                                     Long assignedTechnicianId, String assignedTechnicianName, String assignedTechnicianEmail,
                                     String resolutionNotes,
                                     boolean hasPhoto, String photoOriginalName,
                                     String createdAt, String updatedAt) {
        this.id = id;
        this.userId = userId;
        this.username = username;
        this.userEmail = userEmail;
        this.category = category;
        this.priority = priority;
        this.status = status;
        this.resourceLocation = resourceLocation;
        this.contactNumber = contactNumber;
        this.description = description;
        this.adminReply = adminReply;
        this.assignedTechnicianId = assignedTechnicianId;
        this.assignedTechnicianName = assignedTechnicianName;
        this.assignedTechnicianEmail = assignedTechnicianEmail;
        this.resolutionNotes = resolutionNotes;
        this.hasPhoto = hasPhoto;
        this.photoOriginalName = photoOriginalName;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public MaintenanceCategory getCategory() {
        return category;
    }

    public void setCategory(MaintenanceCategory category) {
        this.category = category;
    }

    public MaintenancePriority getPriority() {
        return priority;
    }

    public void setPriority(MaintenancePriority priority) {
        this.priority = priority;
    }

    public MaintenanceTicketStatus getStatus() {
        return status;
    }

    public void setStatus(MaintenanceTicketStatus status) {
        this.status = status;
    }

    public String getResourceLocation() {
        return resourceLocation;
    }

    public void setResourceLocation(String resourceLocation) {
        this.resourceLocation = resourceLocation;
    }

    public String getContactNumber() {
        return contactNumber;
    }

    public void setContactNumber(String contactNumber) {
        this.contactNumber = contactNumber;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getAdminReply() {
        return adminReply;
    }

    public void setAdminReply(String adminReply) {
        this.adminReply = adminReply;
    }

    public Long getAssignedTechnicianId() {
        return assignedTechnicianId;
    }

    public void setAssignedTechnicianId(Long assignedTechnicianId) {
        this.assignedTechnicianId = assignedTechnicianId;
    }

    public String getAssignedTechnicianName() {
        return assignedTechnicianName;
    }

    public void setAssignedTechnicianName(String assignedTechnicianName) {
        this.assignedTechnicianName = assignedTechnicianName;
    }

    public String getAssignedTechnicianEmail() {
        return assignedTechnicianEmail;
    }

    public void setAssignedTechnicianEmail(String assignedTechnicianEmail) {
        this.assignedTechnicianEmail = assignedTechnicianEmail;
    }

    public String getResolutionNotes() {
        return resolutionNotes;
    }

    public void setResolutionNotes(String resolutionNotes) {
        this.resolutionNotes = resolutionNotes;
    }

    public boolean isHasPhoto() {
        return hasPhoto;
    }

    public void setHasPhoto(boolean hasPhoto) {
        this.hasPhoto = hasPhoto;
    }

    public String getPhotoOriginalName() {
        return photoOriginalName;
    }

    public void setPhotoOriginalName(String photoOriginalName) {
        this.photoOriginalName = photoOriginalName;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }

    public String getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(String updatedAt) {
        this.updatedAt = updatedAt;
    }
}

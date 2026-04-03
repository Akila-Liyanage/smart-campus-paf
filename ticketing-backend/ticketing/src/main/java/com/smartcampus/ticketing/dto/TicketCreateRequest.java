package com.smartcampus.ticketing.dto;

import com.smartcampus.ticketing.enums.TicketPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class TicketCreateRequest {

    @NotNull(message = "Resource ID is required")
    private Long resourceId;

    @NotBlank(message = "Category is required")
    private String category;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Priority is required")
    private TicketPriority priority;

    private String contactDetails;

    @NotNull(message = "User ID is required")
    private Long userId;

    public TicketCreateRequest() {
    }

    public TicketCreateRequest(Long resourceId, String category, String description, TicketPriority priority, String contactDetails, Long userId) {
        this.resourceId = resourceId;
        this.category = category;
        this.description = description;
        this.priority = priority;
        this.contactDetails = contactDetails;
        this.userId = userId;
    }

    public Long getResourceId() { return resourceId; }
    public void setResourceId(Long resourceId) { this.resourceId = resourceId; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public TicketPriority getPriority() { return priority; }
    public void setPriority(TicketPriority priority) { this.priority = priority; }

    public String getContactDetails() { return contactDetails; }
    public void setContactDetails(String contactDetails) { this.contactDetails = contactDetails; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
}

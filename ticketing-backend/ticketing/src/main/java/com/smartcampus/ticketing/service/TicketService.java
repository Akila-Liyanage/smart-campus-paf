package com.smartcampus.ticketing.service;

import com.smartcampus.ticketing.dto.CommentResponse;
import com.smartcampus.ticketing.dto.TicketCreateRequest;
import com.smartcampus.ticketing.dto.TicketHistoryResponse;
import com.smartcampus.ticketing.dto.TicketResponse;
import com.smartcampus.ticketing.dto.TicketStatusUpdateRequest;
import com.smartcampus.ticketing.entity.Ticket;
import com.smartcampus.ticketing.entity.TicketHistory;
import com.smartcampus.ticketing.entity.TicketImage;
import com.smartcampus.ticketing.enums.TicketStatus;
import com.smartcampus.ticketing.exception.MaxUploadLimitExceededException;
import com.smartcampus.ticketing.exception.ResourceNotFoundException;
import com.smartcampus.ticketing.repository.TicketHistoryRepository;
import com.smartcampus.ticketing.repository.TicketImageRepository;
import com.smartcampus.ticketing.repository.TicketRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final TicketImageRepository ticketImageRepository;
    private final TicketHistoryRepository ticketHistoryRepository;
    private final FileStorageService fileStorageService;

    public TicketService(TicketRepository ticketRepository, TicketImageRepository ticketImageRepository, 
                         TicketHistoryRepository ticketHistoryRepository, FileStorageService fileStorageService) {
        this.ticketRepository = ticketRepository;
        this.ticketImageRepository = ticketImageRepository;
        this.ticketHistoryRepository = ticketHistoryRepository;
        this.fileStorageService = fileStorageService;
    }

    public TicketResponse createTicket(TicketCreateRequest request, List<MultipartFile> images) {
        if (images != null && images.size() > 3) {
            throw new MaxUploadLimitExceededException("Maximum 3 images are allowed per ticket");
        }

        Ticket ticket = Ticket.builder()
                .resourceId(request.getResourceId())
                .category(request.getCategory())
                .description(request.getDescription())
                .priority(request.getPriority())
                .status(TicketStatus.OPEN)
                .contactDetails(request.getContactDetails())
                .build();

        Ticket saved = ticketRepository.save(ticket);

        if (images != null && !images.isEmpty()) {
            for (MultipartFile file : images) {
                String url = fileStorageService.storeFile(file);
                TicketImage image = TicketImage.builder()
                        .ticket(saved)
                        .imageUrl(url)
                        .build();
                ticketImageRepository.save(image);
            }
        }

        return mapToResponse(ticketRepository.findById(saved.getId()).orElseThrow());
    }

    public List<TicketResponse> getAllTickets() {
        return ticketRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public TicketResponse getTicketById(Long id) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + id));
        return mapToResponse(ticket);
    }

    public TicketResponse updateTicketStatus(Long id, TicketStatusUpdateRequest request) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + id));

        TicketHistory history = TicketHistory.builder()
                .ticket(ticket)
                .oldStatus(ticket.getStatus())
                .newStatus(request.getNewStatus())
                .changedBy(request.getChangedByUserId())
                .build();
        ticketHistoryRepository.save(history);

        ticket.setStatus(request.getNewStatus());
        return mapToResponse(ticketRepository.save(ticket));
    }

    private TicketResponse mapToResponse(Ticket ticket) {
        List<String> imageUrls = ticket.getImages().stream()
                .map(TicketImage::getImageUrl)
                .collect(Collectors.toList());

        List<CommentResponse> comments = ticket.getComments().stream()
                .map(c -> CommentResponse.builder()
                        .id(c.getId())
                        .userId(c.getUserId())
                        .content(c.getContent())
                        .createdAt(c.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        List<TicketHistoryResponse> history = ticket.getHistory().stream()
                .map(h -> TicketHistoryResponse.builder()
                        .oldStatus(h.getOldStatus())
                        .newStatus(h.getNewStatus())
                        .changedBy(h.getChangedBy())
                        .changedAt(h.getChangedAt())
                        .build())
                .collect(Collectors.toList());

        return TicketResponse.builder()
                .id(ticket.getId())
                .resourceId(ticket.getResourceId())
                .category(ticket.getCategory())
                .description(ticket.getDescription())
                .priority(ticket.getPriority())
                .status(ticket.getStatus())
                .assignedTo(ticket.getAssignedTo())
                .contactDetails(ticket.getContactDetails())
                .createdAt(ticket.getCreatedAt())
                .updatedAt(ticket.getUpdatedAt())
                .imageUrls(imageUrls)
                .comments(comments)
                .history(history)
                .build();
    }
}

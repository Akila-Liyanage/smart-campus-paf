package com.smartcampus.ticketing.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartcampus.ticketing.dto.CommentRequest;
import com.smartcampus.ticketing.dto.CommentResponse;
import com.smartcampus.ticketing.dto.TicketCreateRequest;
import com.smartcampus.ticketing.dto.TicketResponse;
import com.smartcampus.ticketing.dto.TicketStatusUpdateRequest;
import com.smartcampus.ticketing.service.CommentService;
import com.smartcampus.ticketing.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService ticketService;
    private final CommentService commentService;
    private final ObjectMapper objectMapper;

    public TicketController(TicketService ticketService, CommentService commentService, ObjectMapper objectMapper) {
        this.ticketService = ticketService;
        this.commentService = commentService;
        this.objectMapper = objectMapper;
    }

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<TicketResponse> createTicket(
            @RequestPart("ticket") String ticketJson,
            @RequestPart(value = "images", required = false) List<MultipartFile> images) throws Exception {
        TicketCreateRequest request = objectMapper.readValue(ticketJson, TicketCreateRequest.class);
        return ResponseEntity.ok(ticketService.createTicket(request, images));
    }

    @GetMapping
    public ResponseEntity<List<TicketResponse>> getAllTickets() {
        return ResponseEntity.ok(ticketService.getAllTickets());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TicketResponse> getTicketById(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.getTicketById(id));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<TicketResponse> updateTicketStatus(
            @PathVariable Long id,
            @Valid @RequestBody TicketStatusUpdateRequest request) {
        return ResponseEntity.ok(ticketService.updateTicketStatus(id, request));
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<CommentResponse> addComment(
            @PathVariable Long id,
            @Valid @RequestBody CommentRequest request) {
        return ResponseEntity.ok(commentService.addComment(id, request));
    }

    @PutMapping("/{id}/comments/{commentId}")
    public ResponseEntity<CommentResponse> updateComment(
            @PathVariable Long id,
            @PathVariable Long commentId,
            @Valid @RequestBody CommentRequest request) {
        return ResponseEntity.ok(commentService.updateComment(id, commentId, request));
    }

    @DeleteMapping("/{id}/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(
            @PathVariable Long id,
            @PathVariable Long commentId) {
        commentService.deleteComment(id, commentId);
        return ResponseEntity.noContent().build();
    }
}

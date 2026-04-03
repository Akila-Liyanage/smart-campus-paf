package com.smartcampus.ticketing.service;

import com.smartcampus.ticketing.dto.CommentRequest;
import com.smartcampus.ticketing.dto.CommentResponse;
import com.smartcampus.ticketing.entity.Comment;
import com.smartcampus.ticketing.entity.Ticket;
import com.smartcampus.ticketing.exception.ResourceNotFoundException;
import com.smartcampus.ticketing.repository.CommentRepository;
import com.smartcampus.ticketing.repository.TicketRepository;
import org.springframework.stereotype.Service;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final TicketRepository ticketRepository;

    public CommentService(CommentRepository commentRepository, TicketRepository ticketRepository) {
        this.commentRepository = commentRepository;
        this.ticketRepository = ticketRepository;
    }

    public CommentResponse addComment(Long ticketId, CommentRequest request) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + ticketId));

        Comment comment = Comment.builder()
                .ticket(ticket)
                .userId(request.getUserId())
                .content(request.getContent())
                .build();

        return mapToResponse(commentRepository.save(comment));
    }

    public CommentResponse updateComment(Long ticketId, Long commentId, CommentRequest request) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found with id: " + commentId));

        if (!comment.getTicket().getId().equals(ticketId)) {
            throw new ResourceNotFoundException("Comment does not belong to ticket with id: " + ticketId);
        }

        comment.setContent(request.getContent());
        return mapToResponse(commentRepository.save(comment));
    }

    public void deleteComment(Long ticketId, Long commentId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found with id: " + commentId));

        if (!comment.getTicket().getId().equals(ticketId)) {
            throw new ResourceNotFoundException("Comment does not belong to ticket with id: " + ticketId);
        }

        commentRepository.delete(comment);
    }

    private CommentResponse mapToResponse(Comment comment) {
        return CommentResponse.builder()
                .id(comment.getId())
                .userId(comment.getUserId())
                .content(comment.getContent())
                .createdAt(comment.getCreatedAt())
                .build();
    }
}

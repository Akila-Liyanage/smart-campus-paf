package com.smartcampus.ticketing.exception;

public class MaxUploadLimitExceededException extends RuntimeException {
    public MaxUploadLimitExceededException(String message) {
        super(message);
    }
}

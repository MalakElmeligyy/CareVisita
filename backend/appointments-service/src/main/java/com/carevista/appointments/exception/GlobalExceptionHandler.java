package com.carevista.appointments.exception;
import com.carevista.appointments.dto.ErrorResponse;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClientResponseException;
import java.util.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
@RestControllerAdvice
public class GlobalExceptionHandler {
    private static final Logger log =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);
    @ExceptionHandler(BusinessException.class)
    ResponseEntity<ErrorResponse> business(BusinessException e){return ResponseEntity.status(e.getStatus()).body(new ErrorResponse(e.getStatus().value(),e.getMessage(),null));}
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ErrorResponse> validation(MethodArgumentNotValidException e){
        Map<String,String> errors=new LinkedHashMap<>();
        e.getBindingResult().getFieldErrors().forEach(x->errors.put(x.getField(),x.getDefaultMessage()));
        return ResponseEntity.badRequest().body(new ErrorResponse(400,"Validation failed",errors));
    }
    @ExceptionHandler(RestClientResponseException.class)
    ResponseEntity<ErrorResponse> downstream(RestClientResponseException e){
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(new ErrorResponse(502,"A dependent service request failed",null));
    }
    @ExceptionHandler(org.springframework.web.client.ResourceAccessException.class)
    ResponseEntity<ErrorResponse> serviceUnavailable(
            org.springframework.web.client.ResourceAccessException e) {

        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(new ErrorResponse(
                        503,
                        "A dependent service is currently unavailable",
                        null
                ));
    }
    @ExceptionHandler(Exception.class)
    ResponseEntity<ErrorResponse> other(Exception e) {
        log.error("Unexpected application error:", e);
        return ResponseEntity.status(500)
                .body(new ErrorResponse(500, "An unexpected error occurred", null));
    }
}

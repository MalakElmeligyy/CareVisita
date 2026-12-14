package com.carevista.appointments.client;
import com.carevista.appointments.dto.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
@Component
public class BillingClient {
    private final RestClient client; private final String internalKey;
    public BillingClient(@Value("${app.services.billing-url}") String url,@Value("${app.internal.service-key}") String internalKey) { client=RestClient.builder().baseUrl(url).defaultHeader("X-Internal-Service-Key",internalKey).build(); this.internalKey=internalKey; }
    public PaymentResponse initiate(PaymentRequest request) { return client.post().uri("/api/payments").body(request).retrieve().body(PaymentResponse.class); }
    public void refund(Long paymentId) { client.post().uri("/api/payments/{id}/refund",paymentId).body(java.util.Map.of()).retrieve().toBodilessEntity(); }
}

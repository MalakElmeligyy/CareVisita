package com.carevista.appointments.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.security.Key;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final Key key; private final String userClaim, roleClaim, doctorClaim;
    public JwtAuthenticationFilter(@Value("${app.jwt.secret}") String secret,
                                   @Value("${app.jwt.user-id-claim}") String userClaim,
                                   @Value("${app.jwt.role-claim}") String roleClaim,
                                   @Value("${app.jwt.doctor-id-claim}") String doctorClaim) {
        this.key=Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        this.userClaim=userClaim; this.roleClaim=roleClaim; this.doctorClaim=doctorClaim;
    }
    @Override protected void doFilterInternal(HttpServletRequest request,HttpServletResponse response,FilterChain chain)
            throws ServletException,IOException {
        String header=request.getHeader("Authorization");
        if(header!=null && header.startsWith("Bearer ")) {
            try {
                Claims c=Jwts.parser().verifyWith((javax.crypto.SecretKey)key).build()
                        .parseSignedClaims(header.substring(7)).getPayload();
                Long id=Long.valueOf(String.valueOf(c.get(userClaim)));
                String role=String.valueOf(c.get(roleClaim)).replace("ROLE_","");
                Object rawDoctor=c.get(doctorClaim);
                Long doctorId=rawDoctor==null?null:Long.valueOf(String.valueOf(rawDoctor));
                CurrentUser principal=new CurrentUser(id,role,doctorId);
                var auth=new UsernamePasswordAuthenticationToken(principal,null,
                        List.of(new SimpleGrantedAuthority("ROLE_"+role)));
                SecurityContextHolder.getContext().setAuthentication(auth);
            } catch(Exception ex) {
                SecurityContextHolder.clearContext();
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.setContentType("application/json");
                response.getWriter().write("{\"status\":401,\"message\":\"Authentication required\"}");
                return;
            }
        }
        chain.doFilter(request,response);
    }
}

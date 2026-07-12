package com.rivulis.costoptimizer;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;

public class DbReset {
    @Test
    public void resetPassword() {
        String url = "jdbc:postgresql://localhost:5432/agriecoste_db";
        String user = "postgres";
        String password = "postgres";
        
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String knownHash = encoder.encode("admin123");

        try (Connection conn = DriverManager.getConnection(url, user, password)) {
            String sql = "UPDATE users SET password = ? WHERE email = 'aymanmerouania5@gmail.com'";
            try (PreparedStatement pstmt = conn.prepareStatement(sql)) {
                pstmt.setString(1, knownHash);
                int rows = pstmt.executeUpdate();
                System.out.println("Rows updated: " + rows);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
